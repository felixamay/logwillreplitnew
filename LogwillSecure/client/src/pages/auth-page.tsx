import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Logo } from "@/components/ui/logo";
import TwoFactorLogin from "@/components/auth/two-factor-login";
import WebAuthnLogin from "@/components/webauthn-login";
import AuthMethodChoice from "@/components/auth/auth-method-choice";
import { 
  Shield, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Lock,
  User,
  UserPlus,
  AlertCircle,
  Phone,
  Globe
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import FirebaseSignInButton from "@/components/auth/firebase-sign-in-button";

export default function AuthPage() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Capture referral code from URL
  const searchParams = new URLSearchParams(window.location.search);
  const referralCode = searchParams.get('ref');
  
  const [currentView, setCurrentView] = useState<'login' | 'register' | '2fa' | 'webauthn' | 'auth-choice'>('login');
  const [authData, setAuthData] = useState<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    phone: "",
    country: "US",
    userRole: "client"
  });

  const loginMutation = useMutation({
    mutationFn: async ({ username, password }: { username: string; password: string }) => {
      const response = await apiRequest('/api/login', 'POST', { username, password });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.requiresAuthChoice) {
        setAuthData(data);
        setCurrentView('auth-choice');
      } else if (data.requires2FA) {
        setAuthData(data);
        setCurrentView('2fa');
      } else if (data.requiresWebAuthn) {
        setAuthData(data);
        setCurrentView('webauthn');
      } else {
        // Direct login success
        console.log("Direct login success, user data:", data);
        toast({
          title: "Login successful",
          description: "Welcome back to Logwill!",
        });
        queryClient.setQueryData(["/api/auth/user"], data);
        console.log("Redirecting to dashboard...");
        setLocation("/");
      }
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: error.message || "Invalid username or password",
        variant: "destructive",
      });
    }
  });

  const registerMutation = useMutation({
    mutationFn: async (userData: any) => {
      const response = await apiRequest('/api/register', 'POST', userData);
      return response.json();
    },
    onSuccess: (user) => {
      toast({
        title: "Registration successful",
        description: "Welcome to Logwill! Your account has been created.",
      });
      queryClient.setQueryData(["/api/auth/user"], user);
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Registration failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    }
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.password) {
      toast({
        title: "Missing information",
        description: "Please enter both username and password",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate({ 
      username: formData.username.trim(), 
      password: formData.password 
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.email.trim() || !formData.password) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    if (!formData.phone.trim()) {
      toast({
        title: "Phone number required",
        description: "Please enter your phone number",
        variant: "destructive",
      });
      return;
    }
    registerMutation.mutate({
      username: formData.username.trim(),
      email: formData.email.trim(),
      password: formData.password,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      phone: formData.phone.trim(),
      country: formData.country,
      userRole: formData.userRole,
      referralCode: referralCode || undefined
    });
  };

  const handleBackToLogin = () => {
    setCurrentView('login');
    setAuthData(null);
    setFormData(prev => ({ ...prev, password: "" }));
  };

  const selectAuthMethodMutation = useMutation({
    mutationFn: async (method: string) => {
      const response = await apiRequest('/api/select-auth-method', 'POST', {
        username: authData?.username,
        method
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.requires2FA) {
        setCurrentView('2fa');
      } else if (data.requiresWebAuthn) {
        setCurrentView('webauthn');
      }
      // Can extend for other methods as needed
    },
    onError: (error: any) => {
      toast({
        title: "Authentication method error",
        description: error.message || "Failed to select authentication method",
        variant: "destructive",
      });
    }
  });

  const handleAuthMethodSelect = (method: string) => {
    selectAuthMethodMutation.mutate(method);
  };

  // Redirect if already logged in
  if (user) {
    setLocation("/");
    return null;
  }

  // Render authentication method choice screen
  if (currentView === 'auth-choice' && authData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <AuthMethodChoice 
          username={authData.username}
          availableMethods={authData.availableMethods}
          onMethodSelect={handleAuthMethodSelect}
          onBack={handleBackToLogin}
          isLoading={selectAuthMethodMutation.isPending}
        />
      </div>
    );
  }

  // Render 2FA verification screen
  if (currentView === '2fa' && authData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <TwoFactorLogin 
          username={authData.username} 
          onBack={handleBackToLogin}
        />
      </div>
    );
  }

  // Render WebAuthn verification screen
  if (currentView === 'webauthn' && authData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
        <WebAuthnLogin 
          username={authData.username} 
          onBack={handleBackToLogin}
          onTry2FA={() => {
            // Check if user has 2FA enabled and switch to 2FA view
            selectAuthMethodMutation.mutate('2fa');
          }}
          mode="login"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center min-h-screen">
          
          {/* Left Column - Hero Section */}
          <div className="space-y-8 lg:pr-8">
            <div className="space-y-6">
              <Logo className="h-12" />
              <div>
                <h1 className="text-4xl lg:text-5xl font-display font-bold text-gray-900 leading-tight">
                  Secure Estate Planning Platform
                </h1>
                <p className="text-xl text-gray-600 mt-4 leading-relaxed">
                  Protect your digital legacy with advanced security, comprehensive estate management, 
                  and peace of mind for your family's future.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Advanced Security</h3>
                  <p className="text-gray-600">Multi-factor authentication and biometric protection</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Lock className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Complete Privacy</h3>
                  <p className="text-gray-600">Your sensitive information is encrypted and secure</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Auth Forms */}
          <div className="w-full max-w-md mx-auto lg:max-w-lg">
            <Card className="border-0 shadow-xl">
              <CardHeader className="space-y-1 pb-6">
                <div className="flex justify-center space-x-2 mb-4">
                  <Button
                    variant={currentView === 'login' ? 'default' : 'ghost'}
                    onClick={() => setCurrentView('login')}
                    className="flex-1"
                    data-testid="button-switch-login"
                  >
                    <User className="w-4 h-4 mr-2" />
                    Sign In
                  </Button>
                  <Button
                    variant={currentView === 'register' ? 'default' : 'ghost'}
                    onClick={() => setCurrentView('register')}
                    className="flex-1"
                    data-testid="button-switch-register"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Sign Up
                  </Button>
                </div>
                <CardTitle className="text-center">
                  {currentView === 'login' ? 'Welcome back' : 'Create your account'}
                </CardTitle>
                {currentView === 'register' && referralCode && (
                  <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm mx-auto">
                    <Shield className="h-4 w-4" />
                    Referred by: <strong>{referralCode}</strong>
                  </div>
                )}
                <CardDescription className="text-center">
                  {currentView === 'login' 
                    ? 'Enter your credentials to access your estate planning dashboard'
                    : 'Start securing your digital legacy today'
                  }
                </CardDescription>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {currentView === 'login' ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input
                        id="username"
                        type="text"
                        placeholder="Enter your username"
                        value={formData.username}
                        onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                        required
                        data-testid="input-username"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter your password"
                          value={formData.password}
                          onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                          className="pr-10"
                          required
                          data-testid="input-password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                          data-testid="button-toggle-password"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={loginMutation.isPending}
                      data-testid="button-login"
                    >
                      {loginMutation.isPending ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      ) : (
                        <>
                          Sign In
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          type="text"
                          placeholder="John"
                          value={formData.firstName}
                          onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                          data-testid="input-first-name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input
                          id="lastName"
                          type="text"
                          placeholder="Doe"
                          value={formData.lastName}
                          onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                          data-testid="input-last-name"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-username">Username</Label>
                      <Input
                        id="reg-username"
                        type="text"
                        placeholder="Choose a username"
                        value={formData.username}
                        onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                        required
                        data-testid="input-register-username"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        required
                        data-testid="input-email"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone number <span className="text-red-500">*</span></Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder={formData.country === "GH" ? "+233 XX XXX XXXX" : formData.country === "GB" ? "+44 XXXX XXXXXX" : formData.country === "EU" ? "+XX XXX XXXXXXX" : "+1 (555) 123-4567"}
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          className="pl-10"
                          required
                          data-testid="input-phone"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="country">Country <span className="text-red-500">*</span></Label>
                      <Select value={formData.country} onValueChange={(value) => setFormData(prev => ({ ...prev, country: value }))}>
                        <SelectTrigger data-testid="select-country" className="w-full">
                          <Globe className="w-4 h-4 mr-2 text-gray-400" />
                          <SelectValue placeholder="Select your country" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="US">🇺🇸 United States</SelectItem>
                          <SelectItem value="GH">🇬🇭 Ghana</SelectItem>
                          <SelectItem value="GB">🇬🇧 United Kingdom</SelectItem>
                          <SelectItem value="CA">🇨🇦 Canada</SelectItem>
                          <SelectItem value="DE">🇩🇪 Germany</SelectItem>
                          <SelectItem value="FR">🇫🇷 France</SelectItem>
                          <SelectItem value="IT">🇮🇹 Italy</SelectItem>
                          <SelectItem value="ES">🇪🇸 Spain</SelectItem>
                          <SelectItem value="NL">🇳🇱 Netherlands</SelectItem>
                          <SelectItem value="BE">🇧🇪 Belgium</SelectItem>
                          <SelectItem value="PT">🇵🇹 Portugal</SelectItem>
                          <SelectItem value="AT">🇦🇹 Austria</SelectItem>
                          <SelectItem value="CH">🇨🇭 Switzerland</SelectItem>
                          <SelectItem value="SE">🇸🇪 Sweden</SelectItem>
                          <SelectItem value="NO">🇳🇴 Norway</SelectItem>
                          <SelectItem value="DK">🇩🇰 Denmark</SelectItem>
                          <SelectItem value="IE">🇮🇪 Ireland</SelectItem>
                          <SelectItem value="PL">🇵🇱 Poland</SelectItem>
                          <SelectItem value="IN">🇮🇳 India</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="reg-password">Password</Label>
                      <div className="relative">
                        <Input
                          id="reg-password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Create a password"
                          value={formData.password}
                          onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                          className="pr-10"
                          required
                          data-testid="input-register-password"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                          data-testid="button-toggle-register-password"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-gray-400" />
                          ) : (
                            <Eye className="h-4 w-4 text-gray-400" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="userRole">Account Type</Label>
                      <Select value={formData.userRole} onValueChange={(value) => setFormData(prev => ({ ...prev, userRole: value }))}>
                        <SelectTrigger data-testid="select-user-role">
                          <SelectValue placeholder="Select account type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="client">Client - I need estate planning services</SelectItem>
                          <SelectItem value="lawyer">Lawyer - I provide legal services</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={registerMutation.isPending}
                      data-testid="button-register"
                    >
                      {registerMutation.isPending ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      ) : (
                        <>
                          Create Account
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                  </form>
                )}

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <Separator />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-500">Or continue with</span>
                  </div>
                </div>
                <FirebaseSignInButton />

                <div className="text-center text-sm text-gray-500">
                  <p>
                    {currentView === 'login' ? "Don't have an account? " : "Already have an account? "}
                    <button
                      type="button"
                      onClick={() => setCurrentView(currentView === 'login' ? 'register' : 'login')}
                      className="text-blue-600 hover:underline font-medium"
                      data-testid="button-switch-auth-mode"
                    >
                      {currentView === 'login' ? 'Sign up' : 'Sign in'}
                    </button>
                  </p>
                </div>

                {currentView === 'login' && (
                  <div className="text-center">
                    <Link href="/forgot-password" className="text-sm text-blue-600 hover:underline">
                      Forgot your password?
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}