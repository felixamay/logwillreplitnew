import { Request, Response, NextFunction } from 'express';

// Maintenance mode configuration
interface MaintenanceConfig {
  enabled: boolean;
  allowedIPs: string[];
  message: string;
  adminContact: string;
}

// Default configuration - maintenance mode disabled by default
const maintenanceConfig: MaintenanceConfig = {
  enabled: false, // Maintenance mode disabled - ready for production deployment
  allowedIPs: [
    '127.0.0.1',           // localhost
    '::1',                 // localhost IPv6
    '10.0.0.0/8',          // Private network
    '172.16.0.0/12',       // Private network
    '192.168.0.0/16',      // Private network
    // Add your admin IP addresses here
    ...(process.env.ADMIN_IPS ? process.env.ADMIN_IPS.split(',') : [])
  ],
  message: 'Logwill is currently undergoing scheduled maintenance for enhanced security. We\'ll be back shortly.',
  adminContact: 'admin@logwill.com'
};

// Check if IP is in allowed range
function isIPAllowed(clientIP: string, allowedIPs: string[]): boolean {
  if (!clientIP) return false;

  // Remove IPv6 prefix from IPv4-mapped addresses
  const normalizedIP = clientIP.replace(/^::ffff:/, '');
  
  return allowedIPs.some(allowedIP => {
    // Check for exact match
    if (normalizedIP === allowedIP) return true;
    
    // Check for CIDR ranges
    if (allowedIP.includes('/')) {
      return isIPInCIDR(normalizedIP, allowedIP);
    }
    
    return false;
  });
}

// Check if IP is in CIDR range
function isIPInCIDR(ip: string, cidr: string): boolean {
  try {
    const [network, prefixLength] = cidr.split('/');
    const prefix = parseInt(prefixLength, 10);
    
    // Convert IP addresses to integers for comparison
    const ipInt = ipToInt(ip);
    const networkInt = ipToInt(network);
    
    if (ipInt === null || networkInt === null) return false;
    
    // Create subnet mask
    const mask = (0xFFFFFFFF << (32 - prefix)) >>> 0;
    
    return (ipInt & mask) === (networkInt & mask);
  } catch (error) {
    console.error('CIDR check error:', error);
    return false;
  }
}

// Convert IP address string to integer
function ipToInt(ip: string): number | null {
  try {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some(part => part < 0 || part > 255)) {
      return null;
    }
    return (parts[0] << 24) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
  } catch (error) {
    return null;
  }
}

// Get client IP from request headers
function getClientIP(req: Request): string {
  return (
    req.headers['x-forwarded-for'] as string ||
    req.headers['x-real-ip'] as string ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    (req.connection as any)?.socket?.remoteAddress ||
    ''
  ).split(',')[0].trim();
}

// Maintenance mode middleware
export function maintenanceMiddleware(req: Request, res: Response, next: NextFunction) {
  // Skip maintenance mode check for API health endpoints
  if (req.path === '/api/health' || req.path === '/api/status') {
    return next();
  }

  if (!maintenanceConfig.enabled) {
    return next();
  }

  const clientIP = getClientIP(req);
  console.log(`Maintenance check - Client IP: ${clientIP}`);

  if (isIPAllowed(clientIP, maintenanceConfig.allowedIPs)) {
    console.log(`IP ${clientIP} allowed during maintenance mode`);
    return next();
  }

  // Block unauthorized access
  console.log(`IP ${clientIP} blocked during maintenance mode`);
  
  // Return maintenance page for HTML requests
  if (req.headers.accept?.includes('text/html')) {
    return res.status(503).send(getMaintenancePage());
  }
  
  // Return JSON for API requests
  return res.status(503).json({
    error: 'Service Unavailable',
    message: maintenanceConfig.message,
    contact: maintenanceConfig.adminContact,
    retryAfter: '1800' // 30 minutes
  });
}

// Generate maintenance page HTML
function getMaintenancePage(): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Maintenance - Logwill</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #333;
        }
        
        .maintenance-container {
            background: white;
            border-radius: 20px;
            padding: 3rem;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
            text-align: center;
            max-width: 500px;
            width: 90%;
        }
        
        .logo {
            background: linear-gradient(135deg, #3b82f6, #06b6d4);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            font-size: 2.5rem;
            font-weight: bold;
            margin-bottom: 0.5rem;
        }
        
        .tagline {
            color: #64748b;
            margin-bottom: 2rem;
            font-size: 0.9rem;
        }
        
        .maintenance-icon {
            font-size: 4rem;
            margin-bottom: 1.5rem;
            opacity: 0.8;
        }
        
        .title {
            font-size: 1.5rem;
            font-weight: 600;
            margin-bottom: 1rem;
            color: #1e293b;
        }
        
        .message {
            color: #64748b;
            line-height: 1.6;
            margin-bottom: 2rem;
        }
        
        .contact {
            background: #f1f5f9;
            padding: 1rem;
            border-radius: 10px;
            font-size: 0.9rem;
            color: #475569;
        }
        
        .contact strong {
            color: #1e293b;
        }
        
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.7; }
        }
        
        .maintenance-icon {
            animation: pulse 2s ease-in-out infinite;
        }
    </style>
</head>
<body>
    <div class="maintenance-container">
        <div class="logo">Logwill</div>
        <div class="tagline">Secure Estate Planning Platform</div>
        
        <div class="maintenance-icon">🔧</div>
        
        <h1 class="title">Maintenance in Progress</h1>
        <p class="message">${maintenanceConfig.message}</p>
        
        <div class="contact">
            <strong>Need immediate assistance?</strong><br>
            Contact us at <strong>${maintenanceConfig.adminContact}</strong>
        </div>
    </div>
</body>
</html>
  `;
}

// Admin functions to control maintenance mode
export function enableMaintenanceMode(message?: string, adminContact?: string) {
  maintenanceConfig.enabled = true;
  if (message) maintenanceConfig.message = message;
  if (adminContact) maintenanceConfig.adminContact = adminContact;
  console.log('Maintenance mode enabled');
}

export function disableMaintenanceMode() {
  maintenanceConfig.enabled = false;
  console.log('Maintenance mode disabled');
}

export function addAllowedIP(ip: string) {
  if (!maintenanceConfig.allowedIPs.includes(ip)) {
    maintenanceConfig.allowedIPs.push(ip);
    console.log(`Added allowed IP: ${ip}`);
  }
}

export function removeAllowedIP(ip: string) {
  const index = maintenanceConfig.allowedIPs.indexOf(ip);
  if (index > -1) {
    maintenanceConfig.allowedIPs.splice(index, 1);
    console.log(`Removed allowed IP: ${ip}`);
  }
}

export function getMaintenanceStatus() {
  return {
    enabled: maintenanceConfig.enabled,
    allowedIPs: maintenanceConfig.allowedIPs,
    message: maintenanceConfig.message,
    adminContact: maintenanceConfig.adminContact
  };
}