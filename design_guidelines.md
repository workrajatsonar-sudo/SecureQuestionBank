# Question Bank Web Application - Design Guidelines

## Design Approach

**Selected Approach:** Design System (Productivity-Focused)

**Justification:** This is a utility-focused, information-dense application similar to productivity tools like Notion, Linear, or Vercel Dashboard. Users need efficient access to data, clear hierarchy, and intuitive workflows for managing question papers.

**Key Design Principles:**
- Clarity over decoration: Every element serves a functional purpose
- Scannable interfaces: Dense information presented in digestible chunks
- Consistent patterns: Predictable interactions reduce cognitive load
- Efficiency-first: Minimize clicks to complete common tasks

---

## Core Design Elements

### A. Typography

**Font Family:** Inter (via Google Fonts CDN)
- Primary font for all text
- Excellent readability at small sizes for data tables

**Type Scale:**
- **Page Titles:** text-3xl font-bold (Admin Dashboard, Question Bank)
- **Section Headers:** text-xl font-semibold (Categories, Recent Uploads)
- **Card/Component Titles:** text-lg font-medium
- **Body Text:** text-base font-normal
- **Metadata/Secondary:** text-sm text-gray-600
- **Micro Copy (labels, badges):** text-xs font-medium uppercase tracking-wide

### B. Layout System

**Spacing Units:** Tailwind units of **2, 4, 6, 8, 12, 16**
- `p-4, p-6, p-8` for component padding
- `gap-4, gap-6, gap-8` for grid/flex spacing
- `space-y-6, space-y-8` for vertical stacking
- `mb-2, mb-4, mb-6` for text hierarchy

**Container Strategy:**
- Full app: `max-w-7xl mx-auto` for main content
- Admin panels: `w-full` with internal `px-6 lg:px-8` padding
- Modals/Forms: `max-w-2xl` for focused workflows
- Data tables: `w-full overflow-x-auto` for responsiveness

**Grid Patterns:**
- Question cards: `grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- Dashboard stats: `grid-cols-2 lg:grid-cols-4 gap-4`
- Category chips: `flex flex-wrap gap-2`

---

## Component Library

### 1. Navigation & Header

**Admin Sidebar (Desktop):**
- Fixed left sidebar: `w-64 h-screen border-r`
- Logo/branding: top section with `p-6`
- Navigation items: `flex items-center gap-3 px-4 py-3 rounded-lg` (hover state)
- Active state: subtle left border indicator
- User profile: bottom fixed section

**Mobile Navigation:**
- Hamburger menu trigger: top-left
- Slide-out drawer overlay
- Close button: top-right of drawer

**Top Bar:**
- `h-16 border-b px-6 flex items-center justify-between`
- Left: Page title + breadcrumb
- Right: Search, notifications, user avatar dropdown

### 2. Dashboard Components

**Stat Cards:**
```
- Card structure: rounded-lg border p-6
- Icon: 40x40 rounded background with icon (Heroicons)
- Label: text-sm text-gray-600
- Value: text-3xl font-bold
- Trend indicator: small badge with arrow icon
```

**Recent Activity Feed:**
- List items with avatar + metadata
- Timestamp: text-xs text-gray-500
- Action description with inline badges

### 3. Question Bank Listing

**View Toggle:**
- Grid/List icons (Heroicons: Squares2X2Icon, ListBulletIcon)
- Active state: filled background

**Question Cards (Grid View):**
```
- Border card with hover elevation
- Top: Preview thumbnail or subject icon (64x64)
- Title: text-lg font-semibold, 2-line clamp
- Metadata row: flex with badges (class, subject, medium)
- Chapter: text-sm with folder icon
- Actions: Download + Preview icons (bottom-right)
```

**Table View (List):**
- Zebra striping for rows
- Columns: Title | Class | Subject | Medium | Chapter | Year | Actions
- Sortable headers with caret icons
- Checkbox column for bulk selection

**Filter Panel:**
- Sticky top or left sidebar
- Collapsible sections (Class, Subject, Medium, Chapter)
- Multi-select checkboxes with counts
- Apply/Clear buttons at bottom

### 4. Upload Interface

**File Upload Zone:**
- Dashed border, `min-h-48` drop area
- Center: Upload icon + "Drag files or click to browse"
- Accepted formats: text-xs below
- File list appears below with progress bars

**Metadata Form:**
- Two-column layout on desktop: `grid-cols-2 gap-6`
- Labels: text-sm font-medium mb-2
- Select dropdowns: custom styled with chevron icons
- Text inputs: `rounded-lg border px-4 py-2`
- Textarea for description: `h-32`
- Submit button: full-width on mobile, auto on desktop

### 5. Category Management

**CRUD Interface:**
- Table with inline editing
- Add button: top-right with plus icon
- Edit: pencil icon in row
- Delete: trash icon with confirmation modal
- Drag handles for reordering (optional)

### 6. Modals & Dialogs

**Preview Modal:**
- Max-width: `max-w-4xl`
- Header: title + close button (X icon)
- Body: two-column layout
  - Left: metadata list (key-value pairs)
  - Right: preview image or file icon
- Footer: Download primary button + Cancel

**Confirmation Dialogs:**
- Centered, `max-w-md`
- Icon at top (warning/info)
- Message: text-center
- Actions: Cancel (ghost) + Confirm (primary)

### 7. Forms & Inputs

**Input Fields:**
- Height: `h-10` or `h-12` for comfort
- Border: `border rounded-lg`
- Focus: ring effect (ring-2 ring-offset-2)
- Error state: red border + error text below

**Buttons:**
- Primary: solid background, `px-6 py-2.5 rounded-lg font-medium`
- Secondary: border + transparent, same padding
- Icon buttons: `w-10 h-10 rounded-lg` center aligned
- Disabled: reduced opacity

**Search Bar:**
- Icon prefix (MagnifyingGlassIcon)
- `w-full md:w-96` responsive width
- Placeholder: "Search question papers..."

### 8. Data Displays

**Tables:**
- Header: `bg-gray-50 border-b`
- Cells: `px-6 py-4`
- Hover: subtle background change on rows
- Pagination: bottom-center with page numbers + prev/next

**Badges:**
- Small: `px-2 py-1 text-xs rounded-full`
- Semantic variants: info, success, warning
- Icon + text or text-only

**Empty States:**
- Centered content with illustration/icon
- Heading: text-xl font-semibold
- Description: text-gray-600
- Primary CTA button

---

## Page Layouts

### Admin Dashboard
- Sidebar + main content area
- Stats grid: 4 cards across top
- Two-column below: Recent uploads (left) + Activity feed (right)

### Question Bank
- Filter sidebar (collapsible on mobile): `w-64`
- Main area: Toolbar (search, view toggle, sort) + grid/list
- Pagination: bottom

### Upload Page
- Centered form: `max-w-3xl mx-auto`
- Upload zone top, metadata form below
- Progress indicator during upload

### Category Management
- Simple table layout with CRUD actions
- Tabs for different category types (Classes, Subjects, Mediums, Chapters)

### User Management
- Table with role badges, status indicators
- Bulk action toolbar when items selected
- Add user button: top-right

---

## Animations

Use **sparingly** and only for:
- Modal enter/exit: scale + fade (duration-200)
- Dropdown menus: slide down (duration-150)
- Toast notifications: slide in from top-right
- Loading states: subtle spinner or skeleton screens

**NO animations for:**
- Standard hovers
- Page transitions
- Scrolling effects

---

## Icons

**Library:** Heroicons (Outline for most, Solid for active states)
**CDN:** Include via npm or CDN in project
**Common icons:**
- Navigation: HomeIcon, FolderIcon, UsersIcon, CogIcon
- Actions: PlusIcon, PencilIcon, TrashIcon, ArrowDownTrayIcon
- UI: MagnifyingGlassIcon, XMarkIcon, ChevronDownIcon, EllipsisVerticalIcon

---

## Responsive Behavior

**Breakpoints:**
- Mobile: base (< 768px) - single column, stacked
- Tablet: md (768px+) - 2-column grids
- Desktop: lg (1024px+) - full layouts, sidebar visible

**Mobile Adjustments:**
- Hide sidebar, show hamburger menu
- Stack filter panel as drawer
- Full-width cards in grid
- Horizontal scroll for tables
- Bottom fixed action buttons where appropriate

---

This design creates a professional, efficient interface that prioritizes usability and data clarity while maintaining a modern aesthetic consistent with leading productivity applications.