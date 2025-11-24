# Question Bank Web Application - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Productivity-Focused with Refined Aesthetic)

**Primary Reference:** Linear + Vercel Dashboard aesthetic with Gen-X sophistication

**Key Design Principles:**
- Clarity through refinement: Polished, professional interfaces with subtle depth
- Information hierarchy: Strategic use of gradients and typography weight
- Smooth, purposeful interactions: Transitions that feel premium without distraction
- Dark-first design: Optimized for extended use with sophisticated light mode alternative

---

## Core Design Elements

### A. Typography

**Font Families:** 
- **Primary:** Inter (all UI, data, labels)
- **Display/Headers:** Cal Sans or Playfair Display for hero sections and major headings (refined Gen-X elegance)

**Type Scale:**
- **Hero/Landing:** text-5xl md:text-6xl font-bold (display font)
- **Page Titles:** text-3xl font-bold 
- **Section Headers:** text-2xl font-semibold
- **Card Titles:** text-lg font-medium
- **Body:** text-base font-normal
- **Metadata:** text-sm with reduced opacity
- **Labels:** text-xs font-medium uppercase tracking-wider

**Typography Treatment:**
- Generous line-height (1.6 for body, 1.2 for headings)
- Letter-spacing: subtle tracking on uppercase labels
- Font smoothing: antialiased for crisp rendering

### B. Layout System

**Spacing Units:** Tailwind units of **2, 4, 6, 8, 12, 16, 20, 24**

**Vertical Rhythm:**
- Section padding: `py-20 lg:py-32` for marketing pages
- Component padding: `p-6, p-8, p-12`
- Stack spacing: `space-y-8, space-y-12, space-y-16`
- Card gaps: `gap-6, gap-8`

**Container Strategy:**
- App content: `max-w-7xl mx-auto px-6 lg:px-8`
- Forms/modals: `max-w-2xl`
- Text content: `max-w-4xl`
- Full-bleed sections with inner constraints

---

## Visual Treatment

### Depth & Elevation

**Surface Layering:**
- Base surface: primary background
- Elevated cards: subtle border with soft shadow
- Interactive elements: border with glow on hover
- Modals: strong shadow with backdrop blur

**Gradient Applications:**
- Hero backgrounds: diagonal mesh gradients (subtle, 2-3 colors)
- Card backgrounds: radial gradients from corners (very subtle)
- Button accents: linear gradients on primary actions
- Section dividers: gradient borders between major sections

**Glass Morphism (Strategic Use):**
- Navigation overlays: backdrop-blur-xl with border
- Floating action panels: semi-transparent with blur
- Modal headers: translucent with gradient

### Effects & Refinement

**Borders:**
- Standard: 1px with reduced opacity
- Accent: gradient borders on featured cards
- Subtle inset borders for depth

**Shadows:**
- Cards: multi-layer shadow (soft + sharp edge)
- Elevated: stronger shadow on hover
- Modals: dramatic shadow with color tint

**Corner Radius:**
- Small elements: `rounded-lg` (8px)
- Cards: `rounded-xl` (12px)
- Modals: `rounded-2xl` (16px)
- Buttons: `rounded-lg` or `rounded-full` for icon buttons

---

## Component Library

### 1. Navigation

**Admin Sidebar:**
- Width: `w-64`, full-height with gradient background
- Logo area: `p-6` with wordmark + icon
- Nav items: `flex items-center gap-3 px-4 py-3 rounded-lg` with icon
- Active state: gradient background + glow effect
- Bottom section: user profile with avatar, name, role badge

**Top Bar:**
- `h-16` with border-b and gradient overlay
- Breadcrumb navigation with chevron separators
- Right section: global search (expandable), notifications bell, theme toggle, user menu

### 2. Dashboard Components

**Stat Cards:**
- `rounded-xl border p-6` with gradient background
- Icon: `48x48` in colored rounded square with glow
- Label + value stacked, trend indicator with arrow
- Hover: subtle lift with enhanced glow

**Quick Actions Panel:**
- Grid of action cards with icons
- `grid-cols-2 lg:grid-cols-4 gap-4`
- Each card: icon, title, description

**Activity Timeline:**
- Vertical line connector
- Activity dots with pulse animation
- Avatar + action description + timestamp
- Grouped by date headers

### 3. Question Bank Interface

**Filter Sidebar:**
- Sticky scroll with `backdrop-blur-xl`
- Collapsible category sections with chevron icons
- Multi-select checkboxes with counts
- Active filters: chips with remove button
- Apply button: gradient primary style

**Question Cards (Grid):**
- `rounded-xl border` with gradient hover effect
- Preview thumbnail or subject icon (gradient background)
- Title: 2-line clamp, font-semibold
- Metadata badges: `rounded-full px-3 py-1 text-xs`
- Chapter with folder icon
- Bottom actions: icon buttons (download, preview, share)

**Table View:**
- Striped rows with subtle gradient
- Sortable headers with caret icons
- Inline action menu (ellipsis icon)
- Bulk selection with floating action toolbar

### 4. Forms & Inputs

**Input Fields:**
- `h-12 rounded-lg border px-4` with focus ring
- Floating labels or top-aligned
- Icon prefix/suffix support
- Error state: red border + shake animation

**Advanced Search:**
- Expandable from header icon
- Full-width overlay with `backdrop-blur-2xl`
- Recent searches, filters, keyboard shortcuts
- Results with instant preview

**File Upload:**
- Dashed border drop zone, `min-h-64`
- Center: cloud icon + "Drop files or browse"
- Upload progress: linear gradient progress bar
- File list: thumbnails + metadata + remove button

### 5. Modals & Overlays

**Preview Modal:**
- `max-w-5xl` centered with `backdrop-blur-xl`
- Split layout: metadata (left 1/3) + preview (right 2/3)
- Header: gradient with close button
- Footer: action buttons (download primary, share secondary)

**Sheet Panels:**
- Slide-in from right for detail views
- `w-full md:w-2/3 lg:w-1/2`
- Scrollable content with sticky header/footer

### 6. Data Visualization

**Mini Charts (Dashboard):**
- Sparkline charts in stat cards
- Area charts with gradient fills
- Bar charts for comparisons
- Donut charts for category distribution

**Progress Indicators:**
- Linear: gradient fill with glow
- Circular: stroke with gradient
- Skeleton loaders: shimmer effect

---

## Images

**Hero Section (Landing/Marketing Pages):**
- Large hero image: students collaborating or studying with digital devices
- Treatment: subtle gradient overlay from bottom, `min-h-[600px]`
- Placement: full-width background with content overlay
- Buttons on hero: `backdrop-blur-md bg-white/10 border` with no hover state changes

**Dashboard Empty States:**
- Illustrations: minimal line-art style for empty question bank
- Onboarding graphics: friendly but professional

**Category Icons:**
- Subject illustrations: geometric, gradient-filled icons (64x64)

---

## Interactions & Animations

**Micro-Interactions:**
- Button press: subtle scale-down (scale-98)
- Card hover: lift + glow intensify (duration-300)
- Input focus: ring growth animation
- Success states: checkmark with scale + fade

**Page Transitions:**
- Modal enter: scale-95 + fade (duration-200)
- Sheet slide: slide-in-right (duration-300)
- Toast notifications: slide-down from top (duration-200)

**Loading States:**
- Skeleton screens with shimmer gradient
- Spinner: rotating gradient ring
- Progress bars: animated gradient fill

**Smooth Scrolling:**
- Sections fade-in on scroll (intersection observer)
- Parallax on hero images (subtle)
- Sticky headers with blur background

---

## Responsive Strategy

**Mobile Adaptations:**
- Hide sidebar → hamburger menu with drawer
- Stack filter panel as bottom sheet
- Full-width cards, no grid
- Fixed bottom action bar for primary CTAs
- Simplified stat cards (2-column grid)

**Tablet (md: 768px+):**
- 2-column grids for cards
- Side-by-side filter + content
- Expanded navigation items

**Desktop (lg: 1024px+):**
- Full sidebar visible
- 3-4 column card grids
- Multi-panel layouts
- Hover states fully enabled

---

## Accessibility & Polish

**Focus States:**
- Visible ring with offset
- Keyboard navigation indicators
- Skip to content link

**Theme Toggle:**
- Smooth transition between dark/light (duration-300)
- System preference detection
- Persistent user choice

**Performance:**
- Lazy load images
- Virtualized long lists
- Debounced search inputs
- Optimized gradient rendering

This design creates a sophisticated, productivity-focused interface that balances professional utility with refined aesthetics through strategic use of gradients, typography hierarchy, and polished interactions.