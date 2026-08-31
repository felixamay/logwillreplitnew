import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { useInactivityLogout } from "@/hooks/useInactivityLogout";
import { SubscriptionGuard } from "@/components/subscription-guard";
import { ProtectedRouteGuard } from "@/components/protected-route-guard";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import EstateProtection from "@/pages/estate-protection";
import SocialProtect from "@/pages/social-protect";
import LegalNetwork from "@/pages/legal-network";
import Resources from "@/pages/resources";
import BlockchainWallet from "@/pages/blockchain-wallet";
import AdminBlockchainWallets from "@/pages/admin-blockchain-wallets";
import Dashboard from "@/pages/dashboard";
import DashboardRouter from "@/pages/dashboard-router";
import Profile from "@/pages/profile";
import Beneficiaries from "@/pages/beneficiaries";
import Documents from "@/pages/documents";
import Properties from "@/pages/properties";
import EmergencyContacts from "@/pages/emergency-contacts";
import WillInstructions from "@/pages/will-instructions";
import DigitalSignature from "@/pages/digital-signature";
import Subscription from "@/pages/subscription";
import Settings from "@/pages/settings";
import DigitalAccounts from "@/pages/digital-accounts";
import LastKnownLocation from "@/pages/last-known-location";
import LawyerPortal from "@/pages/lawyer-portal";
import FinancialPortfolio from "@/pages/financial-portfolio";
import BankAccounts from "@/pages/bank-accounts";
import Cryptocurrency from "@/pages/cryptocurrency";
import Investments from "@/pages/investments";
import TaxPlanning from "@/pages/tax-planning";
import Reports from "@/pages/reports";

import BiometricSecurity from "@/pages/biometric-security";
import VideoWills from "@/pages/video-wills";
import ConditionalBequests from "@/pages/conditional-bequests";
import MedicalVault from "@/pages/medical-vault";
import SecurityCenter from "@/pages/security-center";
import AuthPage from "@/pages/auth-page";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import ContactSupportPage from "@/pages/contact-support";
import HelpCenterPage from "@/pages/help-center";
import AdminMaintenancePage from "@/pages/admin-maintenance";
import Checkout from "@/pages/checkout";

// Help Articles
import CreateWillHelp from "@/pages/help/create-will";
import AddBeneficiariesHelp from "@/pages/help/add-beneficiaries";
import UploadDocumentsHelp from "@/pages/help/upload-documents";
import WillInstructionsHelp from "@/pages/help/will-instructions";
import TwoFactorAuthHelp from "@/pages/help/2fa-setup";
import PasskeyAuthHelp from "@/pages/help/passkey-auth";
import SecurityMeasuresHelp from "@/pages/help/security-measures";
import PrivacyEncryptionHelp from "@/pages/help/privacy-encryption";
import BankAccountsHelp from "@/pages/help/bank-accounts";
import CryptoWalletsHelp from "@/pages/help/crypto-wallets";
import InvestmentsHelp from "@/pages/help/investments";
import TaxPlanningHelp from "@/pages/help/tax-planning";
import ProfileUpdateHelp from "@/pages/help/profile-update";
import NotificationsHelp from "@/pages/help/notifications";
import SubscriptionHelp from "@/pages/help/subscription";
import AccountSecurityHelp from "@/pages/help/account-security";
import AdminLawyerManagement from "@/pages/admin-lawyer-management";
import AdminUserApproval from "@/pages/admin-user-approval";
import AdminPayouts from "@/pages/admin-payouts";
import AdminUserManagement from "@/pages/admin-user-management";
import AdminSentMessages from "@/pages/admin-sent-messages";
import UserMessages from "@/pages/user-messages";
import LawyerDashboard from "@/pages/lawyer-dashboard";
import Messages from "@/pages/messages";
import DashboardLayout from "@/components/layout/dashboard-layout";
import AdminUtils from "@/pages/admin-utils";
import Referrals from "@/pages/referrals";
import SecurityQuestionsSetup from "@/pages/security-questions-setup";
import TwoFactorSetupRequired from "@/pages/two-factor-setup-required";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  // Auto-logout after 5 minutes of inactivity
  useInactivityLogout(isAuthenticated);

  console.log("APP ROUTER V4 FORCE REBUILD - Router state:", { isAuthenticated, isLoading, userExists: !!user });

  return (
    <Switch>
      {/* Public routes - available to everyone */}
      <Route path="/auth" component={AuthPage} />
      <Route path="/signup" component={AuthPage} />
      <Route path="/login" component={AuthPage} />
      <Route path="/register" component={AuthPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      <Route path="/security-questions-setup" component={SecurityQuestionsSetup} />
      <Route path="/two-factor-setup-required" component={TwoFactorSetupRequired} />
      <Route path="/contact-support" component={ContactSupportPage} />
      <Route path="/help-center" component={HelpCenterPage} />
      <Route path="/estate-protection" component={EstateProtection} />
      <Route path="/social-protect" component={SocialProtect} />
      <Route path="/legal-network" component={LegalNetwork} />
      <Route path="/resources" component={Resources} />
      
      {/* Help Article Routes */}
      <Route path="/help/create-will" component={CreateWillHelp} />
      <Route path="/help/add-beneficiaries" component={AddBeneficiariesHelp} />
      <Route path="/help/upload-documents" component={UploadDocumentsHelp} />
      <Route path="/help/will-instructions" component={WillInstructionsHelp} />
      <Route path="/help/2fa-setup" component={TwoFactorAuthHelp} />
      <Route path="/help/passkey-auth" component={PasskeyAuthHelp} />
      <Route path="/help/security-measures" component={SecurityMeasuresHelp} />
      <Route path="/help/privacy-encryption" component={PrivacyEncryptionHelp} />
      <Route path="/help/bank-accounts" component={BankAccountsHelp} />
      <Route path="/help/crypto-wallets" component={CryptoWalletsHelp} />
      <Route path="/help/investments" component={InvestmentsHelp} />
      <Route path="/help/tax-planning" component={TaxPlanningHelp} />
      <Route path="/help/profile-update" component={ProfileUpdateHelp} />
      <Route path="/help/notifications" component={NotificationsHelp} />
      <Route path="/help/subscription" component={SubscriptionHelp} />
      <Route path="/help/account-security" component={AccountSecurityHelp} />
      
      {/* Conditional routing based on auth status */}
      {isLoading ? (
        <Route>
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </Route>
      ) : !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route component={Landing} />
        </>
      ) : (
        <>
          {/* Subscription and checkout pages - no guard needed */}
          <Route path="/subscription">
            <DashboardLayout>
              <Subscription />
            </DashboardLayout>
          </Route>
          <Route path="/checkout" component={Checkout} />
          <Route path="/admin-utils">
            <DashboardLayout>
              <AdminUtils />
            </DashboardLayout>
          </Route>
          
          {/* Protected routes - require active subscription and security questions setup */}
          <Route path="/">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <DashboardRouter />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/profile">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Profile />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/beneficiaries">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Beneficiaries />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/documents">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Documents />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/properties">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Properties />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/emergency-contacts">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <EmergencyContacts />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/will-instructions">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <WillInstructions />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/digital-signature">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <DigitalSignature />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/settings">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Settings />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/digital-accounts">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <DigitalAccounts />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/last-known-location">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <LastKnownLocation />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/messages">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Messages />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/lawyer-portal">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <LawyerPortal />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/financial-portfolio">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <FinancialPortfolio />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/bank-accounts">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <BankAccounts />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/cryptocurrency">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Cryptocurrency />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/investments">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Investments />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/tax-planning">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <TaxPlanning />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/reports">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Reports />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>

          <Route path="/biometric-security">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <BiometricSecurity />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/video-wills">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <VideoWills />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/conditional-bequests">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <ConditionalBequests />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/medical-vault">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <MedicalVault />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/security-center">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <SecurityCenter />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/referrals">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <Referrals />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/admin/maintenance">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <AdminMaintenancePage />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/admin/lawyers">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <AdminLawyerManagement />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/admin/user-approval">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <AdminUserApproval />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/admin/payouts">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <AdminPayouts />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/admin/user-management">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <AdminUserManagement />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/admin/sent-messages">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <AdminSentMessages />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/blockchain-wallet">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <BlockchainWallet />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/admin/blockchain-wallets">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <AdminBlockchainWallets />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/user-messages">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <UserMessages />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route path="/contact-support" component={ContactSupportPage} />
          <Route path="/dashboard">
            <ProtectedRouteGuard>
              <DashboardLayout>
                <DashboardRouter />
              </DashboardLayout>
            </ProtectedRouteGuard>
          </Route>
          <Route component={NotFound} />
        </>
      )}
      {!isLoading && <Route component={NotFound} />}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
