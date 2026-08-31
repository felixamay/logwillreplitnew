import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { 
  Heart,
  Pill,
  Stethoscope,
  FileHeart,
  AlertTriangle,
  Plus,
  X,
  Shield,
  Phone,
  Building2,
  CreditCard,
  UserCheck,
  Save,
  Eye,
  EyeOff
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { insertMedicalInformationSchema, type MedicalInformation as SchemaMedicalInformation, type InsertMedicalInformation } from "@shared/schema";

// Using schema types instead of local interface

// Move ArrayInput component outside to prevent re-creation on every render
const ArrayInput = ({ 
  items, 
  setItems, 
  newItem, 
  setNewItem, 
  placeholder, 
  icon: Icon 
}: {
  items: string[];
  setItems: (items: string[]) => void;
  newItem: string;
  setNewItem: (item: string) => void;
  placeholder: string;
  icon: any;
}) => {
  const addToArray = (array: string[], setArray: (arr: string[]) => void, value: string, setValue: (val: string) => void) => {
    if (value.trim() && !array.includes(value.trim())) {
      setArray([...array, value.trim()]);
      setValue("");
    }
  };

  const removeFromArray = (array: string[], setArray: (arr: string[]) => void, index: number) => {
    setArray(array.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          data-testid={`input-${placeholder.split(' ')[1] || 'item'}`}
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addToArray(items, setItems, newItem, setNewItem);
            }
          }}
        />
        <Button
          data-testid={`button-add-${placeholder.split(' ')[1] || 'item'}`}
          type="button"
          onClick={() => addToArray(items, setItems, newItem, setNewItem)}
          size="sm"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <Badge key={index} variant="secondary" className="flex items-center gap-1">
            <Icon className="h-3 w-3" />
            {item}
            <button
              type="button"
              onClick={() => removeFromArray(items, setItems, index)}
              className="ml-1 hover:text-destructive"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
    </div>
  );
};

export default function MedicalVault() {
  const [isVisible, setIsVisible] = useState(false);
  const [newAllergy, setNewAllergy] = useState("");
  const [newMedication, setNewMedication] = useState("");
  const [newCondition, setNewCondition] = useState("");
  const [newSurgery, setNewSurgery] = useState("");
  const [newEmergencyContact, setNewEmergencyContact] = useState("");
  
  // Form state
  const [bloodType, setBloodType] = useState("");
  const [allergies, setAllergies] = useState<string[]>([]);
  const [currentMedications, setCurrentMedications] = useState<string[]>([]);
  const [chronicConditions, setChronicConditions] = useState<string[]>([]);
  const [previousSurgeries, setPreviousSurgeries] = useState<string[]>([]);
  const [familyMedicalHistory, setFamilyMedicalHistory] = useState("");
  const [primaryPhysician, setPrimaryPhysician] = useState("");
  const [pharmacyInfo, setPharmacyInfo] = useState("");
  const [insuranceProvider, setInsuranceProvider] = useState("");
  const [policyNumber, setPolicyNumber] = useState("");
  const [emergencyMedicalContacts, setEmergencyMedicalContacts] = useState<string[]>([]);
  const [medicalDirectives, setMedicalDirectives] = useState("");
  const [dnrStatus, setDnrStatus] = useState(false);
  const [organDonorStatus, setOrganDonorStatus] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: medicalInfo, isLoading } = useQuery<SchemaMedicalInformation>({
    queryKey: ['/api/medical-information'],
  });

  // Track if data has been loaded to prevent re-renders
  const [dataLoaded, setDataLoaded] = useState(false);

  // Update form state when data is loaded (only once)
  useEffect(() => {
    if (medicalInfo && !dataLoaded) {
      setBloodType(medicalInfo.bloodType || "");
      setAllergies(medicalInfo.allergies || []);
      setCurrentMedications(medicalInfo.currentMedications || []);
      setChronicConditions(medicalInfo.chronicConditions || []);
      setPreviousSurgeries(medicalInfo.previousSurgeries || []);
      setFamilyMedicalHistory(medicalInfo.familyMedicalHistory || "");
      setPrimaryPhysician(medicalInfo.primaryPhysician || "");
      setPharmacyInfo(medicalInfo.pharmacyInfo || "");
      setInsuranceProvider(medicalInfo.insuranceProvider || "");
      setPolicyNumber(medicalInfo.policyNumber || "");
      setEmergencyMedicalContacts(medicalInfo.emergencyMedicalContacts || []);
      setMedicalDirectives(medicalInfo.medicalDirectives || "");
      setDnrStatus(medicalInfo.dnrStatus || false);
      setOrganDonorStatus(medicalInfo.organDonorStatus || false);
      setDataLoaded(true);
    }
  }, [medicalInfo, dataLoaded]);

  const saveMedicalInfoMutation = useMutation({
    mutationFn: async (data: any) => {
      const method = medicalInfo?.id ? 'PUT' : 'POST';
      const url = medicalInfo?.id ? `/api/medical-information/${medicalInfo.id}` : '/api/medical-information';
      
      return await apiRequest(url, method, data);
    },
    onSuccess: (updatedData) => {
      // Update the cache directly instead of invalidating to prevent re-render
      queryClient.setQueryData(['/api/medical-information'], updatedData);
      toast({
        title: "Success",
        description: "Medical information saved successfully!",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to save medical information",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    const data = {
      bloodType: bloodType || null,
      allergies,
      currentMedications,
      chronicConditions,
      previousSurgeries,
      familyMedicalHistory: familyMedicalHistory || null,
      primaryPhysician: primaryPhysician || null,
      pharmacyInfo: pharmacyInfo || null,
      insuranceProvider: insuranceProvider || null,
      policyNumber: policyNumber || null,
      emergencyMedicalContacts,
      medicalDirectives: medicalDirectives || null,
      dnrStatus,
      organDonorStatus,
    };

    saveMedicalInfoMutation.mutate(data);
  };

  const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:justify-between sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Medical Information Vault</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Securely store your medical history and current health information
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-4">
          <Button
            data-testid="button-toggle-visibility"
            variant="outline"
            onClick={() => setIsVisible(!isVisible)}
            className="flex items-center gap-2"
          >
            {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {isVisible ? "Hide Information" : "Show Information"}
          </Button>
          <Button
            data-testid="button-save-medical-info"
            onClick={handleSave}
            disabled={saveMedicalInfoMutation.isPending}
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" />
            {saveMedicalInfoMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          <strong>Privacy Notice:</strong> Your medical information is encrypted and securely stored. 
          This data is only visible to you and can be shared with designated emergency contacts or healthcare providers.
        </AlertDescription>
      </Alert>

      {!isVisible && (
        <Card>
          <CardContent className="p-8 text-center">
            <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              Medical information is hidden for privacy. Click "Show Information" to view and edit.
            </p>
          </CardContent>
        </Card>
      )}

      {isVisible && (
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1">
            <TabsTrigger value="basic" className="text-xs sm:text-sm">Basic Info</TabsTrigger>
            <TabsTrigger value="conditions" className="text-xs sm:text-sm">Conditions</TabsTrigger>
            <TabsTrigger value="providers" className="text-xs sm:text-sm">Providers</TabsTrigger>
            <TabsTrigger value="directives" className="text-xs sm:text-sm">Directives</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5" />
                    Basic Medical Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Blood Type</Label>
                    <Select value={bloodType} onValueChange={setBloodType}>
                      <SelectTrigger data-testid="select-blood-type">
                        <SelectValue placeholder="Select blood type" />
                      </SelectTrigger>
                      <SelectContent>
                        {bloodTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Allergies</Label>
                    <ArrayInput
                      items={allergies}
                      setItems={setAllergies}
                      newItem={newAllergy}
                      setNewItem={setNewAllergy}
                      placeholder="Add allergy (e.g., Penicillin, Peanuts)"
                      icon={AlertTriangle}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Current Medications</Label>
                    <ArrayInput
                      items={currentMedications}
                      setItems={setCurrentMedications}
                      newItem={newMedication}
                      setNewItem={setNewMedication}
                      placeholder="Add medication (include dosage)"
                      icon={Pill}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileHeart className="h-5 w-5" />
                    Medical History
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Chronic Conditions</Label>
                    <ArrayInput
                      items={chronicConditions}
                      setItems={setChronicConditions}
                      newItem={newCondition}
                      setNewItem={setNewCondition}
                      placeholder="Add chronic condition"
                      icon={Stethoscope}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Previous Surgeries</Label>
                    <ArrayInput
                      items={previousSurgeries}
                      setItems={setPreviousSurgeries}
                      newItem={newSurgery}
                      setNewItem={setNewSurgery}
                      placeholder="Add surgery (include year)"
                      icon={Stethoscope}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Family Medical History</Label>
                    <Textarea
                      data-testid="textarea-family-history"
                      value={familyMedicalHistory}
                      onChange={(e) => setFamilyMedicalHistory(e.target.value)}
                      placeholder="Describe relevant family medical history..."
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="conditions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Health Status & Conditions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-4">
                    <h3 className="font-medium">Current Health Status</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Heart className="h-4 w-4 text-red-500" />
                          <span>DNR (Do Not Resuscitate) Status</span>
                        </div>
                        <Switch
                          data-testid="switch-dnr-status"
                          checked={dnrStatus}
                          onCheckedChange={setDnrStatus}
                        />
                      </div>
                      
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Heart className="h-4 w-4 text-blue-500" />
                          <span>Organ Donor Status</span>
                        </div>
                        <Switch
                          data-testid="switch-organ-donor"
                          checked={organDonorStatus}
                          onCheckedChange={setOrganDonorStatus}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-medium">Emergency Medical Contacts</h3>
                    <ArrayInput
                      items={emergencyMedicalContacts}
                      setItems={setEmergencyMedicalContacts}
                      newItem={newEmergencyContact}
                      setNewItem={setNewEmergencyContact}
                      placeholder="Add emergency contact (Name: Phone)"
                      icon={Phone}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="providers" className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserCheck className="h-5 w-5" />
                    Healthcare Providers
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Primary Physician</Label>
                    <Input
                      data-testid="input-primary-physician"
                      value={primaryPhysician}
                      onChange={(e) => setPrimaryPhysician(e.target.value)}
                      placeholder="Dr. Name, Practice, Phone"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Pharmacy Information</Label>
                    <Input
                      data-testid="input-pharmacy-info"
                      value={pharmacyInfo}
                      onChange={(e) => setPharmacyInfo(e.target.value)}
                      placeholder="Pharmacy name, location, phone"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Insurance Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Insurance Provider</Label>
                    <Input
                      data-testid="input-insurance-provider"
                      value={insuranceProvider}
                      onChange={(e) => setInsuranceProvider(e.target.value)}
                      placeholder="Insurance company name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Policy Number</Label>
                    <Input
                      data-testid="input-policy-number"
                      value={policyNumber}
                      onChange={(e) => setPolicyNumber(e.target.value)}
                      placeholder="Policy/Member ID number"
                      type="password"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="directives" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Medical Directives & Wishes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Advanced Medical Directives</Label>
                  <Textarea
                    data-testid="textarea-medical-directives"
                    value={medicalDirectives}
                    onChange={(e) => setMedicalDirectives(e.target.value)}
                    placeholder="Describe your wishes for medical care, life support, specific treatments, etc."
                    rows={6}
                  />
                </div>

                <Alert>
                  <FileHeart className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Legal Note:</strong> This information should supplement, not replace, 
                    legally executed advance directives, living wills, and healthcare power of attorney documents.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {medicalInfo?.lastUpdated && (
        <div className="text-center text-sm text-muted-foreground">
          Last updated: {new Date(medicalInfo.lastUpdated).toLocaleString()}
        </div>
      )}
    </div>
  );
}