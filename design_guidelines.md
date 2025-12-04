# NRC Safety Analysis Report Builder - Design Guidelines

## Design Approach: Material Design System

**Rationale**: This is a utility-focused, information-dense enterprise application requiring clarity, consistency, and efficiency. Material Design provides:
- Robust form components for extensive data entry
- Clear hierarchy for complex regulatory content
- Accessibility standards for professional tools
- Proven patterns for multi-step workflows

## Typography System

**Font Family**: Roboto (via Google Fonts CDN)
- Primary: Roboto Regular (400)
- Emphasis: Roboto Medium (500)
- Headings: Roboto Bold (700)

**Type Scale**:
- Page Titles: text-3xl font-bold
- Chapter Headers: text-2xl font-bold
- Section Headers: text-xl font-medium
- Subsection Headers: text-lg font-medium
- Body Text: text-base
- Helper Text/Labels: text-sm
- Captions/Metadata: text-xs

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 or p-6
- Section spacing: space-y-6 or space-y-8
- Element gaps: gap-4
- Tight spacing: space-y-2

**Grid System**:
- Main container: max-w-7xl mx-auto px-4
- Two-column layouts: grid grid-cols-1 lg:grid-cols-12
  - Sidebar navigation: lg:col-span-3
  - Main content area: lg:col-span-9

## Core Application Structure

### 1. Navigation System
**Persistent Sidebar Navigation** (Desktop):
- Fixed left sidebar (w-64) with chapter hierarchy
- Collapsible chapter sections showing sub-sections
- Progress indicators (percentage or checkmark) next to each item
- Sticky positioning for always-visible navigation
- Mobile: Hamburger menu with slide-out drawer

**Top Navigation Bar**:
- Application logo/title (left)
- Current chapter breadcrumb trail (center)
- User menu + export/save actions (right)
- Height: h-16 with shadow-sm

### 2. Dashboard/Home View
**Progress Overview Cards**:
- 3-column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)
- Card for each chapter with:
  - Chapter number and title
  - Circular progress indicator
  - "Continue" or "Start" button
  - Last edited timestamp
- Card styling: rounded-lg shadow-md p-6

**Quick Stats Bar**:
- Single row with 4 metrics (grid-cols-4)
- Overall completion percentage
- Chapters completed count
- Total sections count
- Last saved timestamp

### 3. Chapter Editing Interface

**Three-Column Layout**:
- Left: Section outline/navigation (w-1/4)
- Center: Content editing area (w-1/2)
- Right: Guidance panel (w-1/4)

**Content Area Components**:
- Section headers with edit/expand controls
- Form fields in vertical stack (space-y-4)
- Input labels: text-sm font-medium mb-2
- Text inputs: Full width with border, rounded, p-2
- Text areas: min-h-32 for longer responses
- Required field indicators: Asterisk in label
- Helper text: text-xs below inputs

**Guidance Panel** (Collapsible):
- Sticky positioning (sticky top-4)
- NRC reference citations
- Regulatory requirements checklist
- Example content suggestions
- Related chapter cross-references

### 4. Form Components

**Input Groups**:
- Label-input-helper pattern
- Grouped related fields with subtle container (border rounded p-4)
- Radio/checkbox groups in vertical layout (space-y-2)

**Technical Parameter Inputs**:
- Number inputs with unit labels inline
- Range sliders for bounded values
- Validation indicators (inline error messages in red text-sm)

**Rich Text Editors**:
- Toolbar with formatting options (bold, italic, lists, tables)
- Clean white background with subtle border
- Minimum height: min-h-64

### 5. AI Assistant Integration

**Floating Action Button**:
- Fixed bottom-right position (bottom-8 right-8)
- Rounded-full with icon
- Opens slide-up panel

**AI Panel**:
- Modal overlay or slide-in from right
- Prompt input area at bottom
- Generated suggestions display above
- "Insert" or "Copy" action buttons for each suggestion
- Clear visual separation from main content

### 6. Document Preview/Export

**Split Preview**:
- Toggle between Edit and Preview modes
- Preview shows formatted report with:
  - Professional typography
  - Numbered sections and subsections
  - Figure/table numbering
  - Table of contents generation
  - Page break indicators

**Export Options**:
- Modal dialog with format selection (PDF, DOCX)
- Include/exclude options for appendices
- Template selection dropdown

## Component Library

**Buttons**:
- Primary: Solid with rounded corners (rounded px-4 py-2)
- Secondary: Outlined variant
- Text buttons for tertiary actions
- Icon buttons: Square aspect ratio (w-10 h-10)

**Cards**:
- Consistent elevation with shadow-md
- Rounded corners: rounded-lg
- Padding: p-6
- Header/body/footer structure

**Tables**:
- Striped rows for readability
- Sticky header row
- Responsive: Scroll horizontally on mobile
- Cell padding: p-4

**Alerts/Notifications**:
- Toast notifications: Top-right positioning
- Inline alerts: Full width with icon + message
- Different semantic types (info, warning, error, success)

**Progress Indicators**:
- Linear progress bars for overall completion
- Circular progress for individual chapters
- Step indicators for multi-step forms

**Accordions**:
- For collapsible sections within chapters
- Smooth expand/collapse animations
- Chevron icon indicating state

## Icons
**Material Icons** via CDN
- Navigation: menu, close, chevron_right, expand_more
- Actions: save, download, edit, delete, add
- Status: check_circle, warning, info, error
- Content: description, folder, attachment

## Accessibility
- Form labels properly associated with inputs (for/id)
- Keyboard navigation support throughout
- Focus indicators on all interactive elements (ring-2)
- ARIA labels for icon-only buttons
- Semantic HTML (nav, main, article, aside)
- Skip-to-content link

## Professional Polish
- Consistent spacing rhythm throughout
- Clear visual hierarchy with type scale
- Adequate whitespace for dense content readability
- Professional, trustworthy aesthetic appropriate for regulatory documentation
- No decorative animations - focus on utility and clarity
- Clean, uncluttered interface that respects the complexity of the content