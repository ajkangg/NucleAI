# NRC Safety Analysis Report Builder

## Overview
A comprehensive web application to guide users through creating NRC (Nuclear Regulatory Commission) safety analysis reports for nuclear reactor licensing. The application provides structured workflows, templates, AI-assisted content generation, and document export functionality.

## Architecture

### Frontend (React + TypeScript)
- **Framework**: React with TypeScript
- **Routing**: wouter for client-side routing
- **State Management**: React Query for server state, React Context for report state
- **UI Components**: shadcn/ui component library with Tailwind CSS
- **Styling**: Tailwind CSS with custom design tokens

### Backend (Express.js)
- **Framework**: Express.js with TypeScript
- **Storage**: In-memory storage (MemStorage class)
- **AI Integration**: OpenAI API (GPT-5) for content generation
- **Document Export**: Text-based export (PDF/DOCX formatting)

### Data Model
Located in `shared/schema.ts`:
- **Report**: Main document containing all chapters
- **Chapter**: 19 chapters following NUREG-0800 structure
- **Section**: Individual sections within chapters with content, status, and regulatory guidance
- **Reference**: NRC regulatory document references

## Key Features

### 1. Dashboard (`/`)
- Progress tracking for all 19 chapters
- Quick stats (overall progress, completed sections)
- Chapter cards with completion status

### 2. Report Creation (`/new-report`)
- Form to create new safety analysis report
- Fields: title, facility name, applicant, reactor type, thermal power, docket number

### 3. Editor (`/editor`)
- Three-panel layout: chapter navigation, content editor, guidance panel
- Real-time content editing with save functionality
- Section status tracking (not started, in progress, completed, needs review)
- AI-assisted content generation

### 4. Reference Library (`/references`)
- Searchable catalog of NRC regulatory documents
- Categories: NUREG, 10 CFR, Regulatory Guides, Standard Review Plan
- Links to official NRC resources

### 5. Export (`/export`)
- Multiple format options (PDF, DOCX)
- Chapter selection for partial exports
- Table of contents and appendices options

### 6. Preview (`/preview`)
- Full document preview with professional formatting
- Print functionality

## API Endpoints

### Reports
- `GET /api/report` - Get current report
- `POST /api/report` - Create new report
- `PATCH /api/report/chapters/:chapterId/sections/:sectionId` - Update section

### AI
- `POST /api/ai/generate` - Generate content using OpenAI

### Export
- `POST /api/export` - Export report to file

## NRC Chapters (NUREG-0800 Structure)
1. Introduction and General Description of Plant
2. Site Characteristics
3. Design of Structures, Components, Equipment, and Systems
4. Reactor
5. Reactor Coolant System and Connected Systems
6. Engineered Safety Features
7. Instrumentation and Controls
8. Electric Power
9. Auxiliary Systems
10. Steam and Power Conversion System
11. Radioactive Waste Management
12. Radiation Protection
13. Conduct of Operations
14. Initial Test Program and ITAAC
15. Accident Analyses
16. Technical Specifications
17. Quality Assurance
18. Human Factors Engineering
19. Probabilistic Risk Assessment

## Environment Variables
- `OPENAI_API_KEY` - Required for AI content generation

## Development Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production

## File Structure
```
client/
  src/
    components/
      theme-toggle.tsx    - Dark/light mode toggle
      ui/                 - shadcn/ui components
    lib/
      queryClient.ts      - React Query configuration
      report-context.tsx  - Report state management
      utils.ts            - Utility functions
    pages/
      dashboard.tsx       - Main dashboard
      new-report.tsx      - Report creation form
      editor.tsx          - Content editor
      references.tsx      - Reference library
      export.tsx          - Export options
      preview.tsx         - Document preview
    App.tsx               - Main app component
    index.css             - Global styles

server/
  routes.ts               - API endpoints
  storage.ts              - In-memory storage
  index.ts                - Server entry point

shared/
  schema.ts               - Data models and validation
```

## User Preferences
- Professional, utility-focused design
- Clean typography using Roboto font family
- Material Design-inspired component styling
- Dark mode support
