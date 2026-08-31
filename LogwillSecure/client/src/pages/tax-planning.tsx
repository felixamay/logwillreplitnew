import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Calculator, TrendingDown, Info, FileText, DollarSign, TrendingUp, Trash2, Eye } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

const taxScenarioSchema = z.object({
  scenarioName: z.string().min(1, "Scenario name is required"),
  taxYear: z.string().default(new Date().getFullYear().toString()),
  filingStatus: z.enum(["single", "married_filing_jointly", "married_filing_separately", "head_of_household", "qualifying_widow"]).default("single"),
  stateOfResidence: z.enum(["federal_only", "california", "new_york", "washington", "massachusetts", "connecticut", "illinois", "maryland", "minnesota", "oregon", "rhode_island", "vermont", "hawaii", "maine"]).default("federal_only"),
  estateValue: z.string().min(1, "Estate value is required"),
  charitableDeductions: z.string().optional(),
  otherDeductions: z.string().optional(),
  notes: z.string().optional(),
});

interface TaxPlanningScenario {
  id: number;
  scenarioName: string;
  taxYear: string;
  filingStatus: string;
  stateOfResidence?: string;
  estateValue: string;
  charitableDeductions: string;
  otherDeductions: string;
  estimatedTax: string;
  effectiveRate: string;
  notes?: string;
  createdAt: string;
}

interface TaxEstimate {
  estateValue: number;
  totalDeductions: number;
  taxableEstate: number;
  federal: {
    exemption: number;
    tax: number;
    rate: number;
  };
  state: {
    exemption: number;
    tax: number;
    jurisdiction: string;
  };
  totalTax: number;
  effectiveRate: number;
  netEstate: number;
  optimizationStrategies: Array<{
    strategy: string;
    description: string;
    potentialSavings: number;
    implementation: string;
  }>;
  projections: Array<{
    year: number;
    estateValue: number;
    federalExemption: number;
    estimatedTax: number;
    netEstate: number;
  }>;
}

export default function TaxPlanning() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: scenarios = [], isLoading } = useQuery<TaxPlanningScenario[]>({
    queryKey: ['/api/tax-scenarios'],
  });

  const { data: portfolioSummary } = useQuery<{ totalValue?: number }>({
    queryKey: ['/api/portfolio/summary'],
    staleTime: 30000,
  });

  const { data: taxOptimization } = useQuery<TaxEstimate>({
    queryKey: ['/api/tax-optimization'],
    staleTime: 60000,
    enabled: !!portfolioSummary?.totalValue && portfolioSummary.totalValue > 0, // Only run if portfolio data exists
    retry: 1,
  });

  const [selectedScenario, setSelectedScenario] = useState<TaxPlanningScenario | null>(null);
  const [scenarioEstimate, setScenarioEstimate] = useState<TaxEstimate | null>(null);

  const form = useForm<z.infer<typeof taxScenarioSchema>>({
    resolver: zodResolver(taxScenarioSchema),
    defaultValues: {
      scenarioName: "",
      taxYear: new Date().getFullYear().toString(),
      filingStatus: "single",
      stateOfResidence: "federal_only",
      estateValue: portfolioSummary?.totalValue?.toString() || "",
      charitableDeductions: "",
      otherDeductions: "",
      notes: "",
    },
  });

  // Real-time calculation mutation
  const calculateScenarioMutation = useMutation({
    mutationFn: async (scenarioData: z.infer<typeof taxScenarioSchema>) => {
      console.log('Calculating tax for:', scenarioData);
      const response = await apiRequest('/api/tax-estimate', 'POST', { 
        estateValue: parseFloat(scenarioData.estateValue) 
      });
      const result = await response.json();
      console.log('Tax calculation result:', result);
      return result;
    },
    onSuccess: (estimate: any) => {
      console.log('Setting scenario estimate:', estimate);
      setScenarioEstimate(estimate);
      toast({ title: "Calculation Complete", description: "Tax estimate has been calculated successfully." });
    },
    onError: (error) => {
      console.error('Tax calculation error:', error);
      toast({ title: "Calculation Error", description: "Unable to calculate tax estimate. Please try again.", variant: "destructive" });
    },
  });

  const createScenarioMutation = useMutation({
    mutationFn: async (data: z.infer<typeof taxScenarioSchema>) => {
      const response = await apiRequest('/api/tax-scenarios', 'POST', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tax-scenarios'] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Tax scenario created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create tax scenario",
        variant: "destructive",
      });
    },
  });

  const deleteScenarioMutation = useMutation({
    mutationFn: async (scenarioId: number) => {
      return await apiRequest(`/api/tax-scenarios/${scenarioId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tax-scenarios'] });
      toast({
        title: "Success",
        description: "Tax scenario deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete tax scenario",
        variant: "destructive",
      });
    },
  });

  const formatCurrency = (amount: string) => {
    const value = parseFloat(amount || "0");
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (percent: string) => {
    const value = parseFloat(percent || "0");
    return `${value.toFixed(2)}%`;
  };

  const getFilingStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      single: "Single",
      married_filing_jointly: "Married Filing Jointly",
      married_filing_separately: "Married Filing Separately",
      head_of_household: "Head of Household",
      qualifying_widow: "Qualifying Widow(er)",
    };
    return labels[status] || status;
  };

  const calculateEstateExemption = (year: string, filingStatus: string) => {
    // 2024 federal estate tax exemption
    const baseExemption = 13610000; // $13.61 million for 2024
    if (filingStatus === "married_filing_jointly") {
      return baseExemption * 2; // Double for married couples
    }
    return baseExemption;
  };

  const onSubmit = (data: z.infer<typeof taxScenarioSchema>) => {
    createScenarioMutation.mutate(data);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading tax scenarios...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Estate Tax Planning</h1>
          <p className="text-muted-foreground">
            Create scenarios to optimize your estate tax strategy
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Scenario
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create Tax Planning Scenario</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="scenarioName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Scenario Name</FormLabel>
                      <FormControl>
                        <Input placeholder="2024 Estate Tax Plan" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="taxYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tax Year</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="2024" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="filingStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Filing Status</FormLabel>
                        <FormControl>
                          <select 
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            {...field}
                          >
                            <option value="single">Single</option>
                            <option value="married_filing_jointly">Married Filing Jointly</option>
                            <option value="married_filing_separately">Married Filing Separately</option>
                            <option value="head_of_household">Head of Household</option>
                            <option value="qualifying_widow">Qualifying Widow(er)</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="stateOfResidence"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State of Residence</FormLabel>
                      <FormControl>
                        <select 
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          {...field}
                        >
                          <option value="federal_only">Federal Only (No State Tax)</option>
                          <option value="california">California</option>
                          <option value="connecticut">Connecticut</option>
                          <option value="hawaii">Hawaii</option>
                          <option value="illinois">Illinois</option>
                          <option value="maine">Maine</option>
                          <option value="maryland">Maryland</option>
                          <option value="massachusetts">Massachusetts</option>
                          <option value="minnesota">Minnesota</option>
                          <option value="new_york">New York</option>
                          <option value="oregon">Oregon</option>
                          <option value="rhode_island">Rhode Island</option>
                          <option value="vermont">Vermont</option>
                          <option value="washington">Washington</option>
                        </select>
                      </FormControl>
                      <FormDescription>
                        Select your state to include state estate tax calculations
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="estateValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Estate Value</FormLabel>
                      <FormControl>
                        <Input type="number" step="1000" placeholder="5000000" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormDescription>
                        Current portfolio value: {portfolioSummary?.totalValue ? formatCurrency(portfolioSummary.totalValue.toString()) : 'N/A'}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="charitableDeductions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Charitable Deductions</FormLabel>
                      <FormControl>
                        <Input type="number" step="1000" placeholder="0" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormDescription>
                        Amount planned for charitable giving
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="otherDeductions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Other Deductions</FormLabel>
                      <FormControl>
                        <Input type="number" step="1000" placeholder="0" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormDescription>
                        Additional deductions and credits
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Additional planning considerations..."
                          className="min-h-[80px]"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-2">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => {
                      const formData = form.getValues();
                      calculateScenarioMutation.mutate(formData);
                    }}
                    disabled={calculateScenarioMutation.isPending}
                  >
                    <Calculator className="h-4 w-4 mr-2" />
                    {calculateScenarioMutation.isPending ? "Calculating..." : "Calculate"}
                  </Button>
                  <Button type="submit" className="flex-1" disabled={createScenarioMutation.isPending}>
                    {createScenarioMutation.isPending ? "Creating..." : "Create Scenario"}
                  </Button>
                </div>
                {/* Real-time calculation preview */}
                {scenarioEstimate && (
                  <Card className="mt-4 bg-blue-50 border-blue-200">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">Tax Calculation Preview</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Estate Value</p>
                          <p className="font-bold">{formatCurrency(scenarioEstimate.estateValue?.toString() || '0')}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Federal Exemption</p>
                          <p className="font-bold text-green-600">{formatCurrency(scenarioEstimate.federal?.exemption?.toString() || '0')}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Federal Tax</p>
                          <p className="font-bold text-red-600">{formatCurrency(scenarioEstimate.federal?.tax?.toString() || '0')}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Effective Rate</p>
                          <p className="font-bold">{scenarioEstimate.effectiveRate?.toFixed(2) || '0'}%</p>
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">Total Estate Tax:</span>
                          <span className="text-lg font-bold text-red-600">{formatCurrency(scenarioEstimate.totalTax?.toString() || '0')}</span>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="font-medium">Net to Beneficiaries:</span>
                          <span className="text-lg font-bold text-green-600">{formatCurrency(scenarioEstimate.netEstate?.toString() || '0')}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tax Optimization Dashboard */}
      {taxOptimization && (
        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-green-600" />
                Current Estate Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{formatCurrency(taxOptimization.estateValue.toString())}</p>
              <p className="text-sm text-muted-foreground">Based on your portfolio</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-red-600" />
                Estimated Estate Tax
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(taxOptimization.totalTax.toString())}</p>
              <p className="text-sm text-muted-foreground">{taxOptimization.effectiveRate.toFixed(2)}% effective rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calculator className="h-5 w-5 text-blue-600" />
                Net to Beneficiaries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(taxOptimization.netEstate.toString())}</p>
              <p className="text-sm text-muted-foreground">After estate taxes</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Optimization Strategies */}
      {taxOptimization?.optimizationStrategies && taxOptimization.optimizationStrategies.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Tax Optimization Strategies
            </CardTitle>
            <p className="text-muted-foreground">Potential ways to reduce your estate tax burden</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {taxOptimization.optimizationStrategies.map((strategy, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold">{strategy.strategy}</h4>
                    <Badge variant="outline" className="text-green-600 border-green-200">
                      Save {formatCurrency(strategy.potentialSavings.toString())}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{strategy.description}</p>
                  <p className="text-xs text-gray-500">{strategy.implementation}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tax Projections Chart */}
      {taxOptimization?.projections && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-600" />
              10-Year Estate Tax Projections
            </CardTitle>
            <p className="text-muted-foreground">Projected estate value and tax burden with 5% annual growth</p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Year</th>
                    <th className="text-left p-2">Estate Value</th>
                    <th className="text-left p-2">Federal Exemption</th>
                    <th className="text-left p-2">Estimated Tax</th>
                    <th className="text-left p-2">Net Estate</th>
                  </tr>
                </thead>
                <tbody>
                  {taxOptimization.projections.slice(0, 6).map((projection) => (
                    <tr key={projection.year} className="border-b hover:bg-muted/50">
                      <td className="p-2 font-medium">{projection.year}</td>
                      <td className="p-2">{formatCurrency(projection.estateValue.toString())}</td>
                      <td className="p-2 text-green-600">{formatCurrency(projection.federalExemption.toString())}</td>
                      <td className="p-2 text-red-600">{formatCurrency(projection.estimatedTax.toString())}</td>
                      <td className="p-2 font-medium">{formatCurrency(projection.netEstate.toString())}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Info Alert */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>2024 Federal Estate Tax Exemption:</strong> $13.61 million per individual, $27.22 million for married couples.
          Estate tax rate is 40% on amounts exceeding the exemption. State taxes may apply depending on your residence.
        </AlertDescription>
      </Alert>

      {/* Scenarios Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {scenarios.map((scenario) => {
          const exemption = calculateEstateExemption(scenario.taxYear, scenario.filingStatus);
          const taxableEstate = Math.max(0, 
            parseFloat(scenario.estateValue) - 
            parseFloat(scenario.charitableDeductions || "0") - 
            parseFloat(scenario.otherDeductions || "0") - 
            exemption
          );
          const estimatedTax = taxableEstate * 0.40; // 40% estate tax rate
          
          return (
            <Card key={scenario.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{scenario.scenarioName}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {scenario.taxYear} • {getFilingStatusLabel(scenario.filingStatus)}
                      {scenario.stateOfResidence && scenario.stateOfResidence !== 'federal_only' && (
                        <span> • {scenario.stateOfResidence.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                      )}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteScenarioMutation.mutate(scenario.id)}
                  >
                    <FileText className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Estate Value</p>
                    <p className="font-medium">{formatCurrency(scenario.estateValue)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Federal Exemption</p>
                    <p className="font-medium">{formatCurrency(exemption.toString())}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Charitable Deductions</p>
                    <p className="font-medium">{formatCurrency(scenario.charitableDeductions || "0")}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Other Deductions</p>
                    <p className="font-medium">{formatCurrency(scenario.otherDeductions || "0")}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-muted-foreground">Taxable Estate</span>
                    <span className="font-medium">{formatCurrency(taxableEstate.toString())}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Estimated Estate Tax</span>
                    <span className="text-lg font-bold text-red-600">
                      {formatCurrency(estimatedTax.toString())}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-muted-foreground">Effective Rate</span>
                    <span className="text-sm">
                      {formatPercent((estimatedTax / parseFloat(scenario.estateValue) * 100).toString())}
                    </span>
                  </div>
                </div>
                
                {scenario.notes && (
                  <div className="pt-4 border-t">
                    <p className="text-sm text-muted-foreground">Notes</p>
                    <p className="text-sm mt-1">{scenario.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {scenarios.length === 0 && (
        <Card className="p-12 text-center">
          <Calculator className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">No tax scenarios created</h3>
          <p className="text-muted-foreground mb-4">
            Create tax planning scenarios to optimize your estate strategy
          </p>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Scenario
          </Button>
        </Card>
      )}
    </div>
  );
}