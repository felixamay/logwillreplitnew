# Estate Planning Application - Replit Guide

## Overview
Logwill is a comprehensive web application designed to help users manage their estate planning, including digital wills, beneficiaries, properties, documents, and emergency contacts. It now integrates advanced financial portfolio management, offering secure authentication and digital signature capabilities. The platform aims to provide complete estate valuation and tax planning features, focusing on modern full-stack architecture, security, scalability, and an optimal user experience within the sensitive domain of estate planning and financial asset management.

**Important: All new users must subscribe to a plan before accessing any platform services. No default subscription is assigned.**

## Recent Changes (November 19, 2025)
- **Mandatory Phone Number (v6.1.0)**: Phone number is now required during user registration
  - New users must provide a phone number to create an account
  - Phone field added to registration form with visual phone icon
  - Backend validation ensures phone number is provided
  - Phone number stored in user profile for account verification
- **Mandatory 2FA for All Users (v6.0.0)**: Two-factor authentication is now required for all accounts
  - All new users must set up 2FA immediately after signup before accessing the dashboard
  - Existing users without 2FA will be redirected to setup page on next login
  - Security flow: Subscription → 2FA Setup → Security Questions → Dashboard
  - TwoFactorGuard component enforces 2FA requirement across all protected routes
  - Supports Google Authenticator, Authy, and all TOTP-compatible apps
  - Auto-redirects to 2FA setup page if not configured
  - Login flow includes 2FA verification for users with 2FA enabled
  - Components: TwoFactorSetupRequired page, TwoFactorGuard, integrated into ProtectedRouteGuard
- **Auto-Logout on Inactivity (v3.1.1)**: Enhanced security with automatic session timeout
  - Users are automatically logged out after 5 minutes of inactivity
  - Warning notification appears 30 seconds before logout
  - Tracks mouse movements, keyboard input, clicks, scrolls, and touch events
  - Activity resets the timer to prevent unwanted logouts
  - Improves security by preventing unauthorized access to unattended sessions
- **Power of Attorney Template (v3.1.0)**: Added downloadable Power of Attorney PDF template
  - Template stored in `public/power-of-attorney-template.pdf`
  - Download endpoint: `/api/download/power-of-attorney-template`
  - Instructions integrated into Documents page with step-by-step guidance
  - Users can download, sign with 3 witnesses, and upload as legal document
  - Static asset copy script (`copy-static-assets.sh`) ensures PDF is included in production builds
- **Security Questions System (v3.0.1)**: Complete password recovery system with security questions
  - Auto-seeding mechanism: Application automatically creates 10 security questions on startup if none exist
  - Native HTML dropdown replaces shadcn Select for production compatibility
  - Mandatory setup: New users must answer 3 security questions before accessing platform
  - Password recovery: Users verify identity by answering their security questions
  - bcrypt hashing for answers (separate from scrypt user passwords)
  - Seed endpoint: `/api/seed-security-questions` for manual production seeding if needed
- **Admin Approval Workflow (v3.0.0)**: Implemented exclusive admin approval system for all new paid users
  - Added `approved`, `approvedBy`, and `approvedAt` fields to users schema
  - Created admin UI page at `/admin/user-approval` for reviewing pending users
  - Updated webhook handler: payments set subscription but NOT approval (admin must manually approve)
  - Updated SubscriptionGuard: displays "Pending Approval" screen for paid but unapproved users
  - Admin endpoints: `/api/admin/pending-users`, `/api/admin/approve-user`, `/api/admin/reject-user`
  - Only felixames0808@gmail.com (admin) can approve new users after payment
  - Admin user automatically subscribed as Premium with approval bypass

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **Styling**: Tailwind CSS with shadcn/ui component library, Radix UI primitives
- **Forms**: React Hook Form with Zod validation
- **UI/UX Design**:
    - **Branding**: Professional image-based SVG logo similar to PayPal's design (integrated overlapping "L" monogram with text, PayPal-inspired blue gradients).
    - **Typography**: Work Sans for clean, geometric typography.
    - **Color Palette**: Clean whites, grays, and signature blue colors (PayPal-inspired).
    - **Layout**: Abundant white space, subtle shadows, professional visual hierarchy, optimized desktop spacing for content density.
    - **Homepage**: Modern SaaS aesthetics with gradient backgrounds, large-scale typography, custom animations, floating elements, and professional testimonials.
    - **Components**: PayPal-style buttons, updated primary colors, consistent accent colors, improved spacing, rounded corners.

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Pattern**: REST API
- **Authentication**: Multi-layered authentication system with username/password login, two-factor authentication (TOTP), WebAuthn passkey support, and biometric authentication. Features secure session management (PostgreSQL-backed sessions), HTTP-only cookies, CSRF protection. Users can choose between 2FA and passkey authentication when both are enabled. **NEW**: Role-based user registration system allows users to select between "client" and "lawyer" roles during signup.
- **Email System**: Gmail SMTP with Nodemailer for password resets, support contacts, and welcome emails.
- **Maintenance Mode**: IP-based access control with an admin interface for managing access during deployment.
- **Multi-Factor Authentication**: Complete 2FA implementation with TOTP (Google Authenticator, Authy), WebAuthn passkey authentication for fingerprint/Face ID, and user choice between authentication methods during login.

### Database
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Migrations**: Drizzle Kit
- **Connection**: Neon serverless driver with WebSocket support

### Key Features
- **Role-Based Access Control**: 
    - **Client Users**: Access full estate planning dashboard with beneficiaries, properties, documents, will instructions.
    - **Lawyer Users**: Access specialized lawyer dashboard with assigned cases, client messaging, and case management.
    - **Admin Users**: Access admin panel with lawyer management, user oversight, and system administration.
    - **Automatic Lawyer Profile Creation**: Users who register as lawyers automatically get a lawyer profile created for admin verification.
- **Subscription & Monetization**:
    - **Mandatory Subscription**: All new users must select and pay for a plan before accessing any platform features (no default plan assigned)
    - **Pricing Tiers**: Basic ($9/month), Professional ($29/month), Premium ($99/month) with defined usage limits
    - **Payment Processing**: Stripe integration for recurring subscription billing
    - **Subscription Enforcement**: Backend middleware (`requireActiveSubscription`) blocks all feature access without active subscription
    - **Frontend Guard**: `SubscriptionGuard` component redirects users without subscriptions to the subscription page
    - **Usage Tracking**: Database-driven tracking of wills, beneficiaries, properties, edits, and documents per user
    - **Limits Enforcement**: Plan-based restrictions (Basic: 1 will, 3 beneficiaries, 3 properties; Professional: 3/10/10; Premium: unlimited)
    - **Checkout Flow**: Stripe Elements-powered checkout page with secure payment collection
    - **Webhook Handling**: Automated subscription lifecycle management (created, updated, cancelled, payment succeeded/failed)
    - **Security**: Fails-closed approach - any error or undefined state redirects to subscription page
- **Data Models**: Users, Beneficiaries, Properties, Documents, Emergency Contacts, Will Instructions, Notifications, Subscriptions, Usage Tracking, Payment Methods, Subscription Limits.
- **Financial Integration**:
    - **Models**: Bank Accounts, Cryptocurrency Wallets, Investment Holdings, Tax Planning Scenarios, Asset Valuations.
    - **Functionality**: CRUD operations for financial features, interactive portfolio dashboard, real-time asset tracking, tax calculation engine (federal exemption handling), data visualization (charts).
- **File Upload System**: Local storage, supports images, PDFs, documents (DOC, DOCX, TXT); security includes type validation and size limits (10MB).
- **Digital Signature**: HTML5 Canvas-based capture, Base64 encoding, timestamp verification.

## External Dependencies

### Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting.
- **Replit Auth**: Authentication and user management.
- **Replit Platform**: Development and deployment environment.
- **Stripe**: Payment processing and subscription management (API version 2025-09-30.clover).

### UI/UX Libraries
- **Radix UI**: Accessible component primitives.
- **Tailwind CSS**: Utility-first styling framework.
- **Lucide Icons**: Iconography.
- **shadcn/ui**: Pre-built component library.
- **Google Fonts**: Inter, Work Sans.

### Development Tools
- **TypeScript**: Type safety.
- **ESBuild**: Fast production builds.
- **Vite**: Development server and build tool.
- **Drizzle Kit**: Database migration management.
- **Nodemailer**: Email sending.

## Deployment Process (Critical)

### How Replit Deployments Work
**IMPORTANT**: On Replit, "Publish" and "Deploy" are SEPARATE processes:
- **Publish** creates a shareable snapshot of your code
- **Deployments** (with custom domains) run independently and must be redeployed separately

### Deploying Code Changes to Production (logwill.com)

**To deploy changes to your custom domain (logwill.com):**

1. **Make code changes** in the editor
2. **Build production bundle**: `npm run build && ./copy-static-assets.sh` (creates `dist/index.js` and copies PDF assets)
3. **Open Deployments tab** (left sidebar in Replit)
4. **Click "Redeploy"** or "Update Deployment" on your Autoscale deployment
5. **Watch build/run logs** to ensure deployment succeeds
6. **Verify deployment**: Visit `https://logwill.com/api/version` to confirm the version
7. **Auto-seeding**: Security questions will automatically seed on first startup in production

**DO NOT** just click "Republish" - this only updates the shareable snapshot, not your custom domain deployment!

**Important Notes:**
- The `copy-static-assets.sh` script ensures the Power of Attorney PDF template is included in the production build
- Security questions are automatically seeded when the production server starts if they don't exist
- No manual database seeding required for security questions

### Verifying Production Deployment

Check which code version is running:
- **Development**: `http://localhost:5000/api/version`
- **Production**: `https://logwill.com/api/version`

The `/api/version` endpoint returns:
```json
{
  "version": "2.0.0-no-auto-subscription",
  "buildDate": "2025-11-06T18:00:00Z",
  "fix": "Cancelled subscriptions now set to null instead of basic",
  "environment": "production",
  "deployment": "production"
}
```

### Production Database vs Development Database

**Production and development use SEPARATE databases** (same DATABASE_URL but different data):
- Schema changes: Use `npm run db:push --force` (applies to dev database)
- Production data seeding: Must seed production database separately via production endpoints
- Database verification: Use `/api/diagnostic/subscription-check` to verify production database state