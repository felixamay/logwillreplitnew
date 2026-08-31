# Design Guidelines: Logwill Subscription Management Interface

## Design Approach
**Selected:** Design System Approach (Fluent/SaaS Dashboard Hybrid)
**Rationale:** Utility-focused subscription management requires clarity, trust signals, and efficient task completion. Drawing from Stripe billing, Linear's clarity, and modern SaaS patterns.

## Typography System
**Font Family:** Work Sans (via Google Fonts CDN)
- Headings: 600 weight, tracking-tight
- Body: 400 weight, tracking-normal
- Interactive elements: 500 weight
- Scale: text-3xl (section headers), text-xl (subsection headers), text-base (body), text-sm (labels/meta)

## Layout & Spacing
**Spacing Units:** Use Tailwind's 4, 6, 8, 12, 16 units consistently
- Container: max-w-4xl, mx-auto, px-6
- Section padding: py-12
- Card padding: p-8
- Element gaps: gap-6 (cards), gap-4 (form elements)

## Component Structure

### Page Header
- Section title "Manage Subscription" (text-3xl, font-semibold)
- Breadcrumb navigation above title (text-sm, gray-500)
- Horizontal divider below (border-gray-200)
- Spacing: pb-8

### Current Plan Card
**Layout:** Single card with white background, subtle shadow (shadow-sm), rounded-xl borders
**Contents:**
- Plan name badge (blue gradient background, white text, rounded-full, px-4, py-1.5, text-sm, font-medium)
- Price display (text-4xl, font-bold) with billing cycle (text-base, gray-600)
- Next billing date with calendar icon (text-sm, gray-500)
- Feature list with checkmark icons (space-y-3, text-sm)
- Two-button row: "Change Plan" (secondary) and "Update Payment Method" (secondary outline)
- Button spacing: gap-3, flex-wrap

### Billing History Section
- Section header "Billing History" (text-xl, font-semibold, mb-6)
- Table with alternating row backgrounds (hover states)
- Columns: Invoice Date, Amount, Status, Download
- Status badges: rounded-full, text-xs, px-3, py-1
- Download links with icon (text-blue-600, hover:text-blue-700)

### Danger Zone Card
**Visual Treatment:** Separate card with red accent border-l-4
**Layout:**
- Warning icon (red) with header "Cancel Subscription"
- Description text explaining cancellation effects (text-sm, gray-600, mb-6)
- Expandable "What happens when you cancel?" accordion
- "Cancel Subscription" button (red background, white text, hover:darker red)
- Button styling: px-6, py-3, rounded-lg, font-medium, transition-colors

## Visual Hierarchy
**Blue Gradient Application:**
- Plan badge background: linear gradient from PayPal blue (#0070BA) to lighter blue (#00A2E8)
- Subtle gradient overlay on active/selected states
- No gradients on backgrounds - keep clean white cards on light gray page background

**Card System:**
- Primary cards: bg-white, shadow-sm, rounded-xl, border border-gray-200
- Danger card: Add border-l-4 border-red-500
- Hover states: shadow-md transition

## Button Specifications
**Primary Actions:** Blue gradient background, white text, shadow-sm
**Secondary Actions:** White background, gray-700 text, border border-gray-300
**Danger Actions:** Red-600 background, white text
**All Buttons:** rounded-lg, px-6, py-2.5, font-medium, transition-all duration-200

## Icon Integration
**Library:** Heroicons (outline for general UI, solid for status indicators)
**Usage:**
- Checkmarks in feature list (h-5, w-5, text-green-500)
- Calendar icon for billing date (h-4, w-4, text-gray-400)
- Warning triangle for danger zone (h-6, w-6, text-red-500)
- Download icon for invoices (h-4, w-4)

## Page Background
Light gray (bg-gray-50) with cards on white backgrounds for depth and separation

## Responsive Behavior
- Desktop: Two-column layout for billing history table
- Tablet/Mobile: Stack cards vertically, collapse table to card-based invoices
- Buttons: Full-width on mobile (w-full sm:w-auto)

**No Images Required** - This is a functional dashboard interface focused on clarity and task completion.