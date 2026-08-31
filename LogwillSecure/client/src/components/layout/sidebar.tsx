import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { 
  Home, 
  FileText, 
  Users, 
  Folder, 
  Building, 
  Phone, 
  FileSignature, 
  CreditCard, 
  Settings,
  User,
  Smartphone,
  MapPin,
  Scale,
  DollarSign,
  Video,
  GitBranch,
  Heart,
  X,
  Shield,
  UserCog,
  Wrench,
  MessageCircle,
  Coins
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Chat with Lawyer", href: "/messages", icon: MessageCircle },
  { name: "Admin Messages", href: "/user-messages", icon: MessageCircle },
  { name: "Will Instructions", href: "/will-instructions", icon: FileText },
  { name: "Beneficiaries", href: "/beneficiaries", icon: Users },
  { name: "Documents", href: "/documents", icon: Folder },
  { name: "Properties", href: "/properties", icon: Building },
  { name: "Emergency Contacts", href: "/emergency-contacts", icon: Phone },
  { name: "Digital Accounts", href: "/digital-accounts", icon: Smartphone },
  { name: "Last Known Location", href: "/last-known-location", icon: MapPin },
  { name: "Lawyer Portal", href: "/lawyer-portal", icon: Scale },
  { name: "Financial Portfolio", href: "/financial-portfolio", icon: DollarSign },

  { name: "Blockchain Wallet", href: "/blockchain-wallet", icon: Coins },
  { name: "Security Center", href: "/security-center", icon: Shield },
  { name: "Video Wills", href: "/video-wills", icon: Video },
  { name: "Conditional Bequests", href: "/conditional-bequests", icon: GitBranch },
  { name: "Medical Vault", href: "/medical-vault", icon: Heart },
  { name: "Digital Signature", href: "/digital-signature", icon: FileSignature },
  { name: "Referrals", href: "/referrals", icon: DollarSign },
  { name: "Subscription", href: "/subscription", icon: CreditCard },
  { name: "Profile", href: "/profile", icon: User },
  { name: "Settings", href: "/settings", icon: Settings },
];

const adminNavigation = [
  { name: "User Management", href: "/admin/user-management", icon: Users },
  { name: "Lawyer Management", href: "/admin/lawyers", icon: UserCog },
  { name: "User Approval", href: "/admin/user-approval", icon: Shield },
  { name: "Blockchain Wallets", href: "/admin/blockchain-wallets", icon: Coins },
  { name: "Payout Management", href: "/admin/payouts", icon: DollarSign },
  { name: "Sent Messages", href: "/admin/sent-messages", icon: MessageCircle },
  { name: "Maintenance", href: "/admin/maintenance", icon: Wrench },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const [location] = useLocation();
  const { user } = useAuth();
  
  const isAdmin = (user as any)?.username === 'admin';
  
  // Fetch unread lawyer-client messages count for notification badge
  const { data: unreadMessages } = useQuery<any>({
    queryKey: ["/api/messages/unread-count"],
  });
  
  const unreadMessagesCount = (unreadMessages as any)?.count || 0;
  
  // Fetch unread admin messages count for notification badge
  const { data: unreadAdminMessages } = useQuery<any>({
    queryKey: ["/api/admin-messages/unread-count"],
    enabled: !isAdmin, // Only fetch for non-admin users
  });
  
  const unreadAdminMessagesCount = (unreadAdminMessages as any)?.count || 0;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 w-72 sm:w-64 bg-white shadow-lg border-r border-gray-200 z-30 transform transition-transform duration-300 ease-in-out flex flex-col",
        "lg:relative lg:translate-x-0 lg:w-64",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Logo and Close Button */}
      <div className="flex items-center justify-between h-16 sm:h-20 border-b border-gray-200 px-3 sm:px-4 flex-shrink-0">
        <Logo variant="default" showText={false} />
        {onClose && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="lg:hidden p-2"
            data-testid="sidebar-close"
          >
            <X className="h-6 w-6 sm:h-7 sm:w-7 text-gray-800" style={{strokeWidth: '3', fontWeight: 'bold'}} />
          </Button>
        )}
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto mt-4 sm:mt-6 px-3 sm:px-4 pb-20">
        <ul className="space-y-1 sm:space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            
            return (
              <li key={item.name}>
                <Link 
                  href={item.href}
                  className={cn(
                    "flex items-center px-3 sm:px-4 py-2 sm:py-3 text-sm font-medium rounded-lg transition-colors relative",
                    isActive
                      ? "bg-primary text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                  onClick={onClose}
                  data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <item.icon className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 flex-shrink-0" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                  <span className="truncate text-sm">{item.name}</span>
                  {/* Show notification badge on Messages tab if there are unread messages */}
                  {item.name === "Messages" && unreadMessagesCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="ml-auto h-5 w-5 p-0 flex items-center justify-center text-xs"
                      data-testid="messages-notification-badge"
                    >
                      {unreadMessagesCount > 9 ? "9+" : unreadMessagesCount}
                    </Badge>
                  )}
                  {/* Show notification badge on Admin Messages tab if there are unread messages */}
                  {item.name === "Admin Messages" && unreadAdminMessagesCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="ml-auto h-5 w-5 p-0 flex items-center justify-center text-xs"
                      data-testid="admin-messages-notification-badge"
                    >
                      {unreadAdminMessagesCount > 9 ? "9+" : unreadAdminMessagesCount}
                    </Badge>
                  )}
                </Link>
              </li>
            );
          })}

          {/* Admin Section */}
          {isAdmin && (
            <>
              <li className="pt-4">
                <div className="px-3 sm:px-4 pb-2">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Admin
                  </h3>
                </div>
              </li>
              {adminNavigation.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                
                return (
                  <li key={item.name}>
                    <Link 
                      href={item.href}
                      className={cn(
                        "flex items-center px-3 sm:px-4 py-2 sm:py-3 text-sm font-medium rounded-lg transition-colors",
                        isActive
                          ? "bg-red-600 text-white"
                          : "text-gray-700 hover:bg-red-50"
                      )}
                      onClick={onClose}
                      data-testid={`admin-nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <item.icon className="h-6 w-6 sm:h-7 sm:w-7 mr-2 sm:mr-3 flex-shrink-0" style={{strokeWidth: '3', fontWeight: 'bold'}} />
                      <span className="truncate text-sm">{item.name}</span>
                    </Link>
                  </li>
                );
              })}
            </>
          )}
        </ul>
      </nav>

      {/* Footer */}
      <div className="flex-shrink-0 p-3 sm:p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">
          <p>&copy; 2025 Logwill</p>
          <p className="hidden sm:block">Secure Estate Management</p>
        </div>
      </div>
    </div>
    </>
  );
}
