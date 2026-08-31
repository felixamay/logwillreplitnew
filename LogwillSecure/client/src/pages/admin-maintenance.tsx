import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, Shield, Server } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Redirect } from "wouter";

interface MaintenanceStatus {
  enabled: boolean;
  allowedIPs: string[];
  message: string;
  adminContact: string;
}

export default function AdminMaintenancePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [status, setStatus] = useState<MaintenanceStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [newIP, setNewIP] = useState("");
  const [maintenanceMessage, setMaintenanceMessage] = useState("");
  const [adminContact, setAdminContact] = useState("");

  // Only allow admin users
  if (!user || (user as any).username !== 'admin') {
    return <Redirect to="/" />;
  }

  useEffect(() => {
    fetchMaintenanceStatus();
  }, []);

  const fetchMaintenanceStatus = async () => {
    try {
      const response = await fetch('/api/admin/maintenance/status');
      if (response.ok) {
        const data = await response.json();
        setStatus(data);
        setMaintenanceMessage(data.message);
        setAdminContact(data.adminContact);
      }
    } catch (error) {
      console.error('Error fetching maintenance status:', error);
      toast({
        title: "Error",
        description: "Failed to fetch maintenance status",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleMaintenanceMode = async () => {
    if (!status) return;

    try {
      const endpoint = status.enabled ? 'disable' : 'enable';
      const body = status.enabled ? {} : { 
        message: maintenanceMessage, 
        adminContact: adminContact 
      };
      
      const response = await fetch(`/api/admin/maintenance/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        await fetchMaintenanceStatus();
        toast({
          title: "Success",
          description: `Maintenance mode ${status.enabled ? 'disabled' : 'enabled'} successfully`,
        });
      }
    } catch (error) {
      console.error('Error toggling maintenance mode:', error);
      toast({
        title: "Error",
        description: "Failed to toggle maintenance mode",
        variant: "destructive",
      });
    }
  };

  const addAllowedIP = async () => {
    if (!newIP.trim()) return;

    try {
      const response = await fetch('/api/admin/maintenance/allow-ip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ip: newIP.trim() }),
      });

      if (response.ok) {
        setNewIP("");
        await fetchMaintenanceStatus();
        toast({
          title: "Success",
          description: `IP ${newIP} added to allowed list`,
        });
      }
    } catch (error) {
      console.error('Error adding IP:', error);
      toast({
        title: "Error",
        description: "Failed to add IP to allowed list",
        variant: "destructive",
      });
    }
  };

  const removeAllowedIP = async (ip: string) => {
    try {
      const response = await fetch(`/api/admin/maintenance/allow-ip/${encodeURIComponent(ip)}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchMaintenanceStatus();
        toast({
          title: "Success",
          description: `IP ${ip} removed from allowed list`,
        });
      }
    } catch (error) {
      console.error('Error removing IP:', error);
      toast({
        title: "Error",
        description: "Failed to remove IP from allowed list",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!status) {
    return (
      <div className="container mx-auto p-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">Failed to load maintenance status</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Maintenance Mode Control</h1>
          <p className="text-muted-foreground">Manage site access and maintenance settings</p>
        </div>
      </div>

      {/* Current Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            Current Status
          </CardTitle>
          <CardDescription>
            Current maintenance mode configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base">Maintenance Mode</Label>
              <p className="text-sm text-muted-foreground">
                {status.enabled ? "Site is in maintenance mode" : "Site is accessible to all users"}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={status.enabled ? "destructive" : "secondary"}>
                {status.enabled ? "ENABLED" : "DISABLED"}
              </Badge>
              <Switch
                checked={status.enabled}
                onCheckedChange={toggleMaintenanceMode}
                data-testid="maintenance-toggle"
              />
            </div>
          </div>

          {status.enabled && (
            <div className="space-y-4 pt-4 border-t">
              <div>
                <Label htmlFor="maintenance-message">Maintenance Message</Label>
                <Textarea
                  id="maintenance-message"
                  value={maintenanceMessage}
                  onChange={(e) => setMaintenanceMessage(e.target.value)}
                  placeholder="Message shown to blocked users"
                  className="mt-1"
                  data-testid="input-maintenance-message"
                />
              </div>
              <div>
                <Label htmlFor="admin-contact">Admin Contact</Label>
                <Input
                  id="admin-contact"
                  value={adminContact}
                  onChange={(e) => setAdminContact(e.target.value)}
                  placeholder="admin@logwill.com"
                  className="mt-1"
                  data-testid="input-admin-contact"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Allowed IPs Management */}
      <Card>
        <CardHeader>
          <CardTitle>Allowed IP Addresses</CardTitle>
          <CardDescription>
            IPs that can access the site during maintenance mode
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newIP}
              onChange={(e) => setNewIP(e.target.value)}
              placeholder="Enter IP address or CIDR range (e.g., 192.168.1.1 or 10.0.0.0/8)"
              className="flex-1"
              data-testid="input-new-ip"
            />
            <Button onClick={addAllowedIP} data-testid="button-add-ip">
              <Plus className="h-4 w-4 mr-2" />
              Add IP
            </Button>
          </div>

          <div className="space-y-2">
            <Label className="text-base">Current Allowed IPs</Label>
            {status.allowedIPs.length > 0 ? (
              <div className="space-y-2">
                {status.allowedIPs.map((ip, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <code className="text-sm bg-muted px-2 py-1 rounded">{ip}</code>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeAllowedIP(ip)}
                      className="text-destructive hover:text-destructive"
                      data-testid={`button-remove-ip-${index}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground p-4 border rounded-lg">
                No allowed IPs configured
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Security Information */}
      <Card>
        <CardHeader>
          <CardTitle>Security Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm space-y-2">
            <p>
              <strong>Default Allowed:</strong> localhost (127.0.0.1, ::1) and private networks
            </p>
            <p>
              <strong>CIDR Support:</strong> Use ranges like 10.0.0.0/8 for network blocks
            </p>
            <p>
              <strong>Environment Variable:</strong> Set ADMIN_IPS for additional allowed IPs
            </p>
            <p>
              <strong>Bypass Endpoints:</strong> /api/health and /api/status always accessible
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}