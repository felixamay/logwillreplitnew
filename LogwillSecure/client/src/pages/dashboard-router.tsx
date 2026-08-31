import { useAuth } from "@/hooks/useAuth";
import Dashboard from "@/pages/dashboard";
import LawyerDashboard from "@/pages/lawyer-dashboard";
import AdminLawyerManagement from "@/pages/admin-lawyer-management";

export default function DashboardRouter() {
  const { user } = useAuth();

  console.log("DASHBOARD ROUTER V2 - User data:", user);
  console.log("DASHBOARD ROUTER V2 - User role:", user?.userRole);

  // Route based on user role
  if (user?.userRole === "lawyer") {
    console.log("DASHBOARD ROUTER V2 - Routing to LawyerDashboard");
    return <LawyerDashboard />;
  } else if (user?.userRole === "admin") {
    console.log("DASHBOARD ROUTER V2 - Routing to AdminLawyerManagement");
    return <AdminLawyerManagement />;
  } else {
    console.log("DASHBOARD ROUTER V2 - Routing to regular Dashboard");
    // Default to client dashboard
    return <Dashboard />;
  }
}