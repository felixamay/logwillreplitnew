import "dotenv/config";
import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { maintenanceMiddleware } from "./maintenance";

if (!process.env.SESSION_SECRET) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production");
  }
  process.env.SESSION_SECRET = "logwill-dev-session-secret-change-me";
}

const app = express();

// Apply maintenance mode middleware FIRST (before any other middleware)
app.use(maintenanceMiddleware);

// Increase body size limits for voice recordings and large file uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: false, limit: '50mb' }));

// Force HTTPS redirect for production
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && req.header('x-forwarded-proto') !== 'https') {
    res.redirect(`https://${req.header('host')}${req.url}`);
    return;
  }
  next();
});

// Performance optimization - cache static assets
app.use((req, res, next) => {
  if (req.path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg)$/)) {
    res.setHeader('Cache-Control', 'public, max-age=86400'); // 1 day
  }
  next();
});

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  try {
    // Add startup logging for debugging
    log(`Starting application in ${process.env.NODE_ENV} mode`);
    
    // Enhanced environment variable validation and logging
    const requiredEnvVars = ['DATABASE_URL'];
    const optionalEnvVars = ['GMAIL_USER', 'GMAIL_APP_PASSWORD', 'OPENID_CLIENT_ID', 'OPENID_CLIENT_SECRET'];
    const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
    const missingOptionalVars = optionalEnvVars.filter(envVar => !process.env[envVar]);
    
    log(`🔧 Environment variables check:`);
    log(`- PORT: ${process.env.PORT || 'not set (defaulting to 5000)'}`);
    log(`- DATABASE_URL: ${process.env.DATABASE_URL ? 'set ✓' : 'not set ❌'}`);
    log(`- NODE_ENV: ${process.env.NODE_ENV || 'not set (defaulting to development)'}`);
    log(`- GMAIL_USER: ${process.env.GMAIL_USER ? 'set ✓' : 'not set ⚠️'}`);
    log(`- GMAIL_APP_PASSWORD: ${process.env.GMAIL_APP_PASSWORD ? 'set ✓' : 'not set ⚠️'}`);
    log(`- OPENID_CLIENT_ID: ${process.env.OPENID_CLIENT_ID ? 'set ✓' : 'not set ⚠️'}`);
    log(`- OPENID_CLIENT_SECRET: ${process.env.OPENID_CLIENT_SECRET ? 'set ✓' : 'not set ⚠️'}`);
    
    // Check system information for deployment debugging
    log(`🖥️  System information:`);
    log(`- Platform: ${process.platform}`);
    log(`- Architecture: ${process.arch}`);
    log(`- Node.js version: ${process.version}`);
    log(`- Memory usage: ${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`);
    
    if (missingEnvVars.length > 0) {
      const errorMsg = `❌ Missing required environment variables: ${missingEnvVars.join(', ')}`;
      log(errorMsg);
      
      // In production, this should be treated as a critical error
      if (process.env.NODE_ENV === 'production') {
        throw new Error(`Missing required environment variables for production deployment: ${missingEnvVars.join(', ')}`);
      }
    }
    
    if (missingOptionalVars.length > 0) {
      log(`⚠️  Missing optional environment variables (some features may be disabled): ${missingOptionalVars.join(', ')}`);
    }

    const server = await registerRoutes(app);
    log(`Routes registered successfully`);

    // Auto-seed security questions if they don't exist
    try {
      const { storage } = await import('./storage');
      const { db } = await import('./db');
      const { securityQuestions } = await import('@shared/schema');
      
      const existingQuestions = await storage.getAllSecurityQuestions();
      if (existingQuestions.length === 0) {
        log(`🔐 Seeding security questions...`);
        const defaultQuestions = [
          "What was the name of your first pet?",
          "In what city were you born?",
          "What is your mother's maiden name?",
          "What was the name of your first school?",
          "What is your favorite book?",
          "What was the make of your first car?",
          "What is the name of the street you grew up on?",
          "What is your favorite food?",
          "What was your childhood nickname?",
          "What is the name of your favorite teacher?"
        ];

        await db.insert(securityQuestions).values(
          defaultQuestions.map((question, index) => ({
            id: index + 1,
            question,
            isActive: true,
          }))
        );
        log(`✅ Security questions seeded successfully (${defaultQuestions.length} questions)`);
      } else {
        log(`✓ Security questions already exist (${existingQuestions.length} questions)`);
      }
    } catch (error: any) {
      log(`⚠️  Error seeding security questions: ${error.message}`);
    }

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      
      log(`Error handler caught: ${message} (status: ${status})`);
      res.status(status).json({ message });
      
      // Don't throw in production to prevent crashes
      if (process.env.NODE_ENV !== 'production') {
        throw err;
      }
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (app.get("env") === "development") {
      log(`Setting up Vite for development`);
      await setupVite(app, server);
    } else {
      log(`Setting up static file serving for production`);
      serveStatic(app);
    }

    // ALWAYS serve the app on the port specified in the environment variable PORT
    // Other ports are firewalled. Default to 5000 if not specified.
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = parseInt(process.env.PORT || '5000', 10);
    
    // Validate port number
    if (isNaN(port) || port < 1 || port > 65535) {
      throw new Error(`Invalid port number: ${port}`);
    }

    log(`Attempting to bind to port ${port} on host 0.0.0.0`);

    // Handle Cloud Run and other production environments properly
    // Use a Promise-based approach for better error handling
    await new Promise<void>((resolve, reject) => {
      const startupTimeout = setTimeout(() => {
        reject(new Error('Server startup timeout after 30 seconds'));
      }, 30000);

      server.listen(port, "0.0.0.0", () => {
        clearTimeout(startupTimeout);
        log(`✅ Server successfully started and listening on port ${port}`);
        log(`🌐 Server accessible at http://0.0.0.0:${port}`);
        log(`📊 Health check available at http://0.0.0.0:${port}/api/health`);
        log(`🚀 Application ready to serve requests`);
        resolve();
      });

      server.on('error', (error: NodeJS.ErrnoException) => {
        clearTimeout(startupTimeout);
        reject(error);
      });
    });

    // Additional error event listener for runtime errors
    server.on('error', (error: NodeJS.ErrnoException) => {
      log(`❌ Runtime server error: ${error.message}`);
      if (error.code === 'EADDRINUSE') {
        log(`❌ Port ${port} is already in use`);
      } else if (error.code === 'EACCES') {
        log(`❌ Permission denied to bind to port ${port}`);
      }
      // Don't automatically exit here as this might be a runtime error
      // Let the process manager handle restarts
    });

    // Graceful shutdown handling
    const gracefulShutdown = (signal: string) => {
      log(`${signal} received. Starting graceful shutdown...`);
      server.close(() => {
        log(`✅ Server closed. Exiting process.`);
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        log(`❌ Could not close connections in time, forcefully shutting down`);
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    // Enhanced error logging for deployment debugging
    log(`❌ CRITICAL: Failed to start server`);
    log(`❌ Error type: ${error instanceof Error ? error.constructor.name : typeof error}`);
    log(`❌ Error message: ${error instanceof Error ? error.message : 'Unknown error'}`);
    
    // Log the full error details for debugging
    if (error instanceof Error) {
      log(`❌ Error stack trace:`);
      log(error.stack || 'No stack trace available');
      
      // Check for specific deployment-related errors
      if (error.message.includes('EADDRINUSE')) {
        log(`💡 Troubleshooting: Port ${process.env.PORT || '5000'} is already in use`);
        log(`💡 This might indicate another instance is running or port cleanup failed`);
      } else if (error.message.includes('EACCES')) {
        log(`💡 Troubleshooting: Permission denied for port ${process.env.PORT || '5000'}`);
        log(`💡 This might indicate insufficient privileges or firewall restrictions`);
      } else if (error.message.includes('timeout')) {
        log(`💡 Troubleshooting: Server startup timeout`);
        log(`💡 This might indicate slow initialization or resource constraints`);
      }
    }
    
    // Log deployment context for debugging
    log(`🔍 Deployment context:`);
    log(`- Working directory: ${process.cwd()}`);
    log(`- Process ID: ${process.pid}`);
    log(`- User ID: ${process.getuid ? process.getuid() : 'N/A'}`);
    log(`- Available memory: ${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`);
    
    // Ensure we exit with proper error code for deployment systems
    log(`🚨 Exiting with error code 1 for deployment system detection`);
    process.exit(1);
  }
})();
