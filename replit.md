# Question Bank Web Application

## Overview

A comprehensive web application for managing, organizing, and accessing question papers across multiple educational categories. Built as a productivity-focused tool similar to Notion or Linear, this application serves educational institutions and learners by providing efficient organization of question papers categorized by class, subject, medium, and chapter.

The application features role-based access control (admin/user), file upload capabilities for PDF question papers, advanced search and filtering, and a modern, responsive interface built with React and shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript
- Single Page Application (SPA) using Wouter for client-side routing
- Component library: shadcn/ui (Radix UI primitives with Tailwind CSS)
- State management: TanStack Query (React Query) for server state
- Form handling: React Hook Form with Zod validation
- Styling: Tailwind CSS with custom design system based on "New York" style

**Design Philosophy**: Productivity-focused design system prioritizing clarity, scannability, and efficiency over decoration. The interface is information-dense but organized in digestible chunks with consistent patterns to reduce cognitive load.

**Key Design Decisions**:
- Inter font family for optimal readability at small sizes
- Tailwind spacing units (2, 4, 6, 8, 12, 16) for consistent layouts
- Grid-based layouts for responsive question cards and dashboard stats
- Typography scale from text-xs to text-3xl for clear hierarchy

### Backend Architecture

**Framework**: Express.js (Node.js) with TypeScript
- RESTful API design
- ESM module system throughout
- Session-based authentication using connect-pg-simple
- File upload handling via Multer (PDF files up to 50MB)
- Environment-based configuration (development/production modes)

**Build System**: 
- Vite for frontend bundling and development server
- esbuild for backend compilation
- HMR (Hot Module Replacement) in development via Vite middleware

**Key Architectural Decisions**:
- Monorepo structure with shared schema between client and server
- Custom Vite setup with Express middleware mode for seamless dev experience
- Path aliases (@/, @shared/, @assets/) for clean imports
- Separate storage layer (server/storage.ts) abstracting database operations

### Database Schema

**ORM**: Drizzle ORM with PostgreSQL dialect (via Neon serverless driver)

**Core Tables**:
1. **users** - User profiles with role-based access (admin/user), OAuth integration
2. **classes** - Educational classes (e.g., "Class 10", "Class 12")
3. **subjects** - Academic subjects (e.g., "Mathematics", "Physics")
4. **mediums** - Language mediums (e.g., "English", "Hindi")
5. **chapters** - Chapter subdivisions within subjects
6. **questionPapers** - PDF question papers with metadata and category references
7. **downloads** - Download tracking for analytics
8. **sessions** - Session storage for authentication
9. **approvalRequests** - User-generated paper approval workflow (pending→approved/rejected)

**Design Patterns**:
- UUID primary keys for all entities
- Soft relationships via foreign keys (classId, subjectId, mediumId, chapterId)
- Timestamps (createdAt, updatedAt) for audit trails
- Display ordering support (displayOrder field) for manual sorting
- Zod schemas generated from Drizzle schemas for validation consistency

### Authentication & Authorization

**Provider**: Replit Auth (OpenID Connect)
- OAuth 2.0 / OIDC flow via Passport.js strategy
- Session-based authentication stored in PostgreSQL
- JWT access tokens with refresh token rotation
- Role-based authorization (admin vs. user roles)

**Middleware Stack**:
- `isAuthenticated` - Verifies user session
- `isAdmin` - Restricts routes to admin-only access
- Automatic session refresh on token expiration

**Security Decisions**:
- HTTP-only cookies in production
- 7-day session TTL
- CSRF protection via same-site cookies
- Session store in database (not in-memory) for horizontal scaling

### File Storage

**Upload Strategy**: 
- Local filesystem storage in `/uploads` directory
- Unique filenames via timestamp + random suffix
- PDF validation at middleware level (MIME type checking)
- 50MB file size limit to prevent abuse

**Storage Service Pattern**:
- Abstracted through storage interface (IStorage)
- File metadata stored in database (questionPapers table)
- File path stored as relative reference for portability

**Considerations**: Current implementation uses local disk. For production scale, this should be migrated to object storage (S3-compatible) with minimal code changes due to abstraction layer.

## External Dependencies

### Third-Party UI Libraries
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, tooltips, etc.)
- **shadcn/ui**: Pre-styled Radix components following design system
- **Lucide React**: Icon library for consistent iconography
- **class-variance-authority**: Type-safe component variants
- **cmdk**: Command palette component

### Data & State Management
- **TanStack Query v5**: Server state management, caching, and synchronization
- **React Hook Form**: Form state and validation
- **Zod**: Schema validation (shared between client and server)
- **date-fns**: Date formatting and manipulation

### Backend Infrastructure
- **@neondatabase/serverless**: PostgreSQL connection via Neon's serverless driver with WebSocket support
- **Drizzle ORM**: Type-safe database queries and migrations
- **Passport.js**: Authentication middleware
- **openid-client**: OIDC client for Replit Auth
- **Multer**: Multipart form data handling for file uploads
- **connect-pg-simple**: PostgreSQL session store

### Development Tools
- **Vite**: Build tool and dev server
- **TypeScript**: Type safety across the stack
- **Tailwind CSS**: Utility-first styling
- **PostCSS**: CSS processing with autoprefixer
- **@replit plugins**: Dev tooling for Replit environment (cartographer, dev banner, error overlay)

### Database & Storage
- **PostgreSQL**: Primary database (via Neon serverless)
- **WebSocket**: Required for Neon serverless connections (ws package)

### Routing & Navigation
- **Wouter**: Lightweight client-side router (React)
- **Express**: Server-side routing and middleware

### Document Generation & PDF Export
- **jsPDF**: PDF generation from HTML content
- **html2canvas**: HTML to image conversion for PDF export

## Recent Features Added

### 1. Enhanced Question Paper Generator
**Location**: `/generator` (accessible from QPGPT when no papers found)

**Features**:
- **Structured Question Generation**: AI-powered generation of actual questions based on type
  - MCQ: 5 questions with 4 options (A, B, C, D) each
  - True/False: 10 statements with T/F format
  - Match the Columns: 5 matching pairs with proper structure
  - Diagram-based: 3 diagram description prompts
  - Brief Answers: 5 short answer questions (2 marks each)
  - One Line Answers: 8 one-liner questions (1 mark each)
  - Automatic mark calculation based on question types
- **Question Type Selection**: Users select from 6 different formats with marks displayed
- **Difficulty Level Selection**: Teachers can set paper difficulty
  - Easy: Basic foundational questions with sample Q&A
  - Medium: Standard difficulty with intermediate content
  - Hard: Advanced challenging questions with complex concepts
- **Professional Paper Formatting**: 
  - Structured sections with proper headers and footers
  - Total marks calculation
  - Time allocation (3 hours default)
  - Question numbering and organization by type
  - General instructions and specific question format guidelines
  - Marks distribution breakdown
- **Modern UI/UX with Gen-X Colors**:
  - Dark slate background (slate-900/950) with modern gradients
  - Purple/Pink/Cyan color scheme for visual appeal
  - Gradient buttons and interactive elements
  - Modern card design with backdrop blur effects
  - Responsive layout with smooth animations
- **Multi-Format Export**:
  - PDF download with professional formatting
  - Copy to clipboard functionality
  - Properly formatted papers for printing
- **Multi-Language Support**: English, Hindi (हिंदी), Gujarati (ગુજરાતી)

### 2. Approval Request System
**Admin Approval Page**: `/approvals` (admin-only)

**Workflow**:
1. User generates a question paper and clicks "Request Admin Approval for Upload"
2. Request is saved to database with status "pending"
3. Admin reviews all pending requests on approval page
4. Admin can approve (→ "approved") or reject (→ "rejected") with optional notes
5. Users can see their request status (future: notification system)

**Database Schema** (approvalRequests table):
- `userId`: Reference to user who submitted
- `paperTitle`, `paperSubject`, `paperClass`: Paper metadata
- `paperContent`: Full question content
- `questionTypes`: Comma-separated selected question types
- `difficulty`: Level of difficulty (easy, medium, hard)
- `status`: pending | approved | rejected
- `adminNotes`: Optional feedback from admin
- `requestedAt`, `reviewedAt`: Timestamps
- `reviewedBy`: Reference to admin who reviewed

**Admin Features**:
- View all requests organized by status (Pending/Approved/Rejected)
- See statistics: pending count, approval count, rejection count
- Click request card to view full details
- Add optional admin notes when approving/rejecting
- Timestamps for audit trail

### 3. QPGPT Improvements
- **Typing Animation**: Assistant messages type out naturally (letter by letter) for better UX
- **Generator Integration**: "Generate" button in no-results screen links to `/generator`
- **Structured User Flow**: Language → Medium → Class → Subject → Type → Results or Generate

## Key Improvements Made

1. **Paper Generation Logic**: Now actually generates papers with selected question types and difficulty level
2. **Difficulty Level Support**: Teachers can select Easy/Medium/Hard difficulty when generating papers
3. **Sidebar Navigation**: Added "Approvals" link in admin section for easy access
4. **Data Flow**: Complete end-to-end workflow from paper generation to admin review
5. **Type Safety**: Full TypeScript support with Zod validation for all approval request operations
6. **User Feedback**: Toast notifications for all success/error states
7. **Admin Dashboard**: Admins can view difficulty levels in approval requests and track paper quality

## Working Features

✅ **Question Paper Generator**
- Generates papers with 6 different question types (MCQ, True/False, Match, Diagram, Brief, One-liner)
- Selectable difficulty levels (Easy/Medium/Hard)
- PDF export with proper formatting
- Copy-to-clipboard for easy sharing
- Multi-language support (English, Hindi, Gujarati)
- Admin approval workflow for generated papers
- **Sidebar Menu Option**: Accessible via "Generator" link in left sidebar (between QPGPT and Upload)

✅ **Approval Workflow**
- Users submit generated papers for admin review
- Admin dashboard shows pending/approved/rejected requests
- Admin can add feedback notes when reviewing
- Difficulty level tracked with each paper

✅ **QPGPT Conversational Assistant**
- **Smart Time-Based Greetings**: Says "Good morning!", "Good afternoon!", or "Good evening!" depending on the actual time of day
- **Cognitive Thinking Display**: Shows "⚡ Processing..." messages while thinking through user selections
- Natural language search for question papers
- Smooth fade-in animations for better UX
- Integration with paper generator
- Multi-language interface (English, Hindi, Gujarati)
- Intelligent assistant that appears thoughtful and engaged

✅ **Admin Management**
- Role-based access control
- Paper approval/rejection with notes
- Request statistics dashboard
- Difficulty level tracking

✅ **Help Center** (/help)
- Comprehensive FAQ section with 12+ questions organized by category:
  - Generator usage and question formatting
  - QPGPT assistant guide
  - Question Bank navigation
  - Upload instructions
  - Troubleshooting tips
- Quick Start guide with 4-step visual cards
- Category filters (All, Generator, QPGPT, Question Bank, Upload, Troubleshooting)
- Expandable FAQ items with detailed answers
- Common issues & solutions section
- Link to Contact Us from Help Center
- **Sidebar Menu Option**: Accessible via "Help Center" link in left sidebar (Support section)

✅ **Contact Us** (/contact)
- Professional contact form (Name, Email, Subject, Message)
- Contact information cards:
  - Email: support@questionbank.com
  - Phone: +91 98765 43210
  - Office address
  - Response time indicator (24-48 hours)
- Form validation and success confirmation
- Link to Help Center from Contact page
- **Sidebar Menu Option**: Accessible via "Contact Us" link in left sidebar (Support section)

✅ **Modern UI/UX Refinements**
- Refined color palette with improved contrast
- Gradient text on dashboard stat cards
- Smooth transitions and hover effects
- Professional card designs with subtle gradients
- Responsive layout for all screen sizes
- Dark mode with light mode alternative