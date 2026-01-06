# Design Guidelines: C-DAC Guest Authentication & Service Management System

## Design Approach

**Selected System**: Carbon Design System (IBM) - optimized for enterprise data-heavy applications with complex hierarchies and extensive monitoring requirements.

**Justification**: This enterprise IT management platform requires robust data visualization, hierarchical navigation for multi-center management, and clear information architecture for both administrators and guest users. Carbon's emphasis on data density, productivity workflows, and scalable component systems makes it ideal for managing 5000+ monthly users across 12 centers.

**Key Design Principles**:
- Clarity over decoration - prioritize information hierarchy and task completion
- Efficient workflows - minimize clicks for common admin tasks
- Dual-experience design - simple guest portal vs. comprehensive admin dashboard
- Scalable architecture - support hierarchical organization across centers

---

## Typography

**Font Family**: IBM Plex Sans (primary), IBM Plex Mono (code/technical data)

**Hierarchy**:
- **Page Titles**: 32px/2rem, semibold
- **Section Headers**: 24px/1.5rem, medium
- **Card/Panel Titles**: 18px/1.125rem, medium
- **Body Text**: 14px/0.875rem, regular
- **Helper Text/Captions**: 12px/0.75rem, regular
- **Data Tables**: 13px/0.8125rem, regular
- **Technical/Monospace**: IBM Plex Mono 13px for IPs, MAC addresses, logs

**Line Heights**: 1.5 for body text, 1.3 for headings, 1.2 for data tables

---

## Layout System

**Spacing Scale**: Tailwind units of **2, 4, 6, 8, 12, 16** (consistent 8px base grid)
- Component padding: p-4, p-6
- Section spacing: py-8, py-12
- Container gaps: gap-4, gap-6
- Card margins: m-4, m-6

**Grid Structure**:
- Admin Dashboard: 16-column grid with 280px fixed sidebar
- Content Area: max-w-7xl with responsive breakpoints
- Data Tables: Full-width with horizontal scroll on mobile
- Forms: max-w-2xl for optimal readability

**Breakpoints** (Tailwind standard):
- Mobile: < 640px (single column, stacked cards)
- Tablet: 768px-1024px (2-column grids)
- Desktop: 1024px+ (full multi-column layouts)

---

## Component Library

### Guest Portal (Public-Facing)

**Landing Page**:
- Clean centered layout (max-w-md)
- Large C-DAC logo/branding at top
- Authentication method selector (large button tiles)
- Minimal footer with support contact

**Authentication Components**:
- OTP Input: Large 6-digit code boxes with auto-focus
- Sponsor Request Form: Clean vertical form layout
- Access Code Entry: Single prominent input field
- Success Screen: Clear confirmation with connection instructions

### Admin Dashboard (Internal)

**Navigation**:
- Fixed left sidebar (280px) with hierarchical menu
- Top bar with center selector dropdown, user profile, notifications
- Breadcrumb navigation below top bar

**Dashboard Home**:
- 4-column stat cards (active users, devices online, alerts, centers)
- Real-time activity timeline (right sidebar, 320px)
- Device status grid (2x4 center cards showing each location)
- Quick action buttons (Add User, Generate Code, View Logs)

**Device Monitoring**:
- Tabbed interface (All Devices / Access Points / Switches / Gateways)
- Data table with inline status indicators
- Filter panel (collapsible left, 240px)
- Device detail modal with resource graphs

**User Management**:
- Search bar with advanced filters
- User table with action buttons (Approve/Reject/Extend)
- Bulk action toolbar when rows selected
- User detail drawer (slides from right, 480px)

**Logging & Reports**:
- Date range picker prominent at top
- Export buttons (CSV, PDF) in header
- Log type tabs (Security / Device / Client / Admin Events)
- Infinite scroll table with expandable row details
- Filter chips showing active filters

**Configuration Panels**:
- Two-column layout (navigation tree left, form content right)
- Save/Cancel actions sticky at bottom
- Setting groups with clear section headers
- Help tooltips on complex options

### Core UI Elements

**Cards**:
- Rounded corners (rounded-lg)
- Subtle borders (border)
- Consistent padding (p-6)
- Header section with title and action buttons

**Tables**:
- Striped rows for readability
- Sticky headers on scroll
- Row hover states
- Inline action buttons (icon-only)
- Pagination at bottom (items per page: 25/50/100)

**Forms**:
- Full-width inputs on mobile, constrained on desktop
- Clear label-input relationship
- Inline validation messages
- Helper text below inputs
- Required field indicators

**Modals/Drawers**:
- Backdrop overlay (backdrop-blur-sm)
- Modals: centered, max-w-2xl
- Drawers: slide from right, fixed width
- Close button top-right
- Action buttons at bottom

**Status Indicators**:
- Pill badges for states (rounded-full, px-3, py-1, text-xs)
- Dot indicators for device status
- Progress bars for resource usage
- Alert banners for system messages

**Icons**: Heroicons (outline for nav/actions, solid for status)

---

## Animations

**Extremely Minimal** - only where functionally necessary:
- Page transitions: None (instant load)
- Modal/drawer: Simple fade-in (150ms)
- Dropdown menus: Slide-down (100ms)
- Loading states: Subtle spinner only
- Data refresh: Brief pulse on updated cells
- No scroll animations, parallax, or decorative motion

---

## Images

**Dashboard**: No large hero images - this is a functional tool. Small C-DAC logo in sidebar header only.

**Guest Portal Landing**: Optional branded header image (max-h-32) showing C-DAC building/technology, but keep minimal and professional. Primary focus is authentication interface.

**Illustrations**: Use simple line illustrations for empty states (no devices connected, no logs found) - keep technical and professional, not playful.

---

## Page Structure Examples

**Guest Portal Flow**: Single-screen experience with centered cards, maximum 100vh viewport for each step.

**Admin Dashboard**: Multi-section scrollable layout with sticky sidebar/topbar, minimum 100vh to establish app shell, content flows naturally based on data density.