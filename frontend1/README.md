# Agentic AI HR System

A production-grade React + Next.js 15 frontend for an Agentic AI HR Management System. This full-featured application provides comprehensive HR management tools with real-time AI-powered candidate screening and interview assistance.

## Features

### Authentication
- User registration and login with role-based access control
- Secure token-based authentication (JWT)
- Automatic session management with localStorage persistence
- Role-based redirect to candidate or HR dashboards

### Candidate Dashboard
- **Browse Jobs**: View all available job postings with detailed descriptions
- **My Applications**: Track submitted applications with real-time status updates
  - View screening reports with AI-generated insights
  - See interview links when scheduled
  - Access offer details
- **AI Chat**: Interactive streaming chat assistant powered by SSE
  - Real-time message streaming with fetch + ReadableStream API
  - Context-aware responses based on application data

### HR Dashboard
- **Overview**: Real-time metrics and analytics dashboard
  - Pipeline summary with application counts by status
  - Hiring velocity chart (applications per day)
  - Agent efficiency metrics (processing time per stage)
  - All metrics fetched in parallel for optimal performance
- **Jobs Management**: Create, edit, and delete job postings
- **Applications**: Review and manage candidate applications
  - Detailed screening reports with scores and analysis
  - Status workflow management
  - One-click offer sending with confirmation dialog
  - Per-application audit trail
- **Audit Log**: Complete system activity log
  - Searchable and filterable by action, details, or application ID
  - Sorted by timestamp for easy tracking

## Technology Stack

- **Framework**: Next.js 15 with App Router
- **UI Components**: shadcn/ui (Radix UI + Tailwind CSS v4)
- **Forms**: React Hook Form + Zod validation
- **Data Fetching**: Custom `apiFetch()` utility with automatic Bearer token injection
- **Charts**: Recharts for data visualization
- **Streaming**: Native fetch API with ReadableStream for SSE
- **Notifications**: Sonner for toast notifications
- **State Management**: localStorage-based auth with hooks (no Context providers)

## Project Structure

```
app/
├── layout.tsx                 # Root layout with providers
├── page.tsx                   # Home page (redirects based on auth)
├── (auth)/
│   ├── login/page.tsx         # Login page
│   └── signup/page.tsx        # Signup page with role selection
└── dashboard/
    ├── layout.tsx             # Protected dashboard layout
    ├── candidate/
    │   └── page.tsx           # Candidate dashboard with 3 tabs
    └── hr/
        ├── page.tsx           # HR overview with metrics
        ├── jobs/page.tsx      # Job management
        ├── applications/page.tsx  # Application review
        └── audit/page.tsx     # Audit log viewer

components/
├── auth/                      # (reusable auth components)
├── candidate/
│   ├── BrowseJobsTab.tsx      # Browse jobs with apply modal
│   ├── ApplyModal.tsx         # Job application form
│   ├── MyApplicationsTab.tsx   # Applications list with drawer
│   ├── ApplicationDrawer.tsx   # Application details view
│   ├── ChatTab.tsx            # AI chat interface
│   └── ChatMessage.tsx        # Chat message bubble
├── hr/
│   ├── HRLayout.tsx           # HR dashboard sidebar layout
│   ├── StatCard.tsx           # Metric stat card
│   ├── HiringVelocityChart.tsx   # Bar chart component
│   ├── AgentEfficiencyChart.tsx  # Horizontal bar chart
│   ├── JobsTable.tsx          # Jobs list with actions
│   ├── JobModal.tsx           # Create/edit job form
│   ├── ApplicationsTable.tsx   # Applications list
│   ├── HRApplicationDrawer.tsx # Detailed app review with offer dialog
│   ├── AuditLogTable.tsx      # Audit log table
│   └── StatusBadge.tsx        # Status color-coded badge
└── ui/                        # shadcn/ui components (pre-installed)

lib/
├── api.ts                     # apiFetch utility with auth & error handling
├── types.ts                   # TypeScript interfaces
└── utils.ts                   # Utility functions

hooks/
└── useAuth.ts                 # Authentication state management
```

## Setup Instructions
+
### Prerequisites
- Node.js 18+ and npm/pnpm
- API backend running at `http://localhost:8000`

### Installation

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Start the development server:**
   ```bash
   pnpm dev
   ```

3. **Open in browser:**
   Visit `http://localhost:3000`

### Environment Variables

The application uses the following environment variables (currently hardcoded to `http://localhost:8000`):

- `API_BASE`: Backend API base URL (default: `http://localhost:8000`)

To change the API endpoint, update the constant in `/lib/api.ts`:
```typescript
const API_BASE = 'http://localhost:8000'
```

## API Integration

The application communicates with a backend API at `http://localhost:8000`. All requests are automatically authenticated with Bearer tokens.

### Key Endpoints

**Authentication**
- `POST /api/v1/auth/signup` - Register new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/me` - Get current user profile
- `POST /api/v1/auth/logout` - Logout user

**Jobs**
- `GET /api/v1/jobs` - List all jobs
- `POST /api/v1/jobs` - Create new job
- `PATCH /api/v1/jobs/{id}` - Update job
- `DELETE /api/v1/jobs/{id}` - Delete job

**Applications**
- `GET /api/v1/my-applications` - Get candidate's applications
- `GET /api/v1/applications` - Get all applications (HR)
- `GET /api/v1/application/{id}` - Get application details
- `POST /api/v1/apply` - Submit job application
- `PATCH /api/v1/application/{id}` - Update application status
- `POST /api/v1/application/{id}/send-offer` - Send offer to candidate
- `GET /api/v1/application/{id}/audit` - Get application audit trail

**Metrics**
- `GET /api/v1/metrics/pipeline-summary` - Pipeline status breakdown
- `GET /api/v1/metrics/hiring-velocity` - Applications per day
- `GET /api/v1/metrics/agent-efficiency` - Processing time by stage

**Chat**
- `POST /api/v1/chat/stream` - Stream AI responses (SSE)

**Audit**
- `GET /api/v1/audit-log` - System audit trail

### Error Handling

The `apiFetch()` utility automatically:
- Attaches `Authorization: Bearer <token>` header
- Catches 401 responses and redirects to `/login`
- Extracts error messages from API `detail` field
- Throws typed errors for consistent handling

## Authentication Flow

1. User visits app → redirected to `/login` if not authenticated
2. User registers at `/signup` or logs in at `/login`
3. Tokens stored in localStorage
4. Automatic redirect to `/dashboard/candidate` or `/dashboard/hr` based on role
5. All API calls automatically include Bearer token
6. 401 responses trigger logout and redirect to `/login`

## Features in Detail

### Chat Streaming
The AI Chat uses fetch + ReadableStream with proper error handling:
- Accumulates chunks into message buffer
- Stops on `[DONE]` marker
- Displays `[ERROR]` chunks as red error bubbles
- No external dependencies (no EventSource)

### Metrics Dashboard
All HR overview metrics are fetched in parallel using `Promise.all()`:
```typescript
const [pipeline, velocity, efficiency] = await Promise.all([...])
```

### Send Offer
Uses shadcn `AlertDialog` component for confirmation (never plain `confirm()`).

### Application Drawer (HR View)
Shows candidate name and email at the top for quick identification.

## Deployment

To deploy to production:

1. **Build the app:**
   ```bash
   pnpm build
   ```

2. **Start production server:**
   ```bash
   pnpm start
   ```

3. **Deploy to Vercel:**
   ```bash
   vercel deploy
   ```

## Development

### Adding New Features
- Follow the component structure in `/components`
- Use `apiFetch()` for all API calls
- Add TypeScript interfaces to `/lib/types.ts`
- Use Zod for form validation
- Implement loading states with Skeleton components

### Testing the App
1. Create test accounts with different roles (candidate, hr)
2. Test complete workflows: login → browse/apply → view status
3. HR: Review applications → update status → send offer
4. Verify audit trail records all actions

## Troubleshooting

### 401 Errors
- Token may be expired or invalid
- App automatically clears localStorage and redirects to `/login`
- Log in again with valid credentials

### API Connection Errors
- Ensure backend is running at `http://localhost:8000`
- Check browser DevTools Network tab for request details
- Verify `apiFetch()` utility has correct API_BASE URL

### Chat Not Streaming
- Ensure `/api/v1/chat/stream` endpoint is implemented
- Check fetch + ReadableStream implementation in `/components/candidate/ChatTab.tsx`
- Monitor browser console for errors

## License

This project is proprietary and confidential.
