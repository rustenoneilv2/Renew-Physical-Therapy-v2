# Renew Physical Therapy - Mobile App

## Overview

Renew Physical Therapy is a private, invite-only mobile application for physical therapy clinics. The app enables patients to access their prescribed exercise programs, communicate with their clinic, and manage their healthcare documents and payments.

## Architecture

### Frontend (Expo React Native)
- **Framework**: Expo SDK with React Native and TypeScript
- **Navigation**: React Navigation v7 with native stack and bottom tabs
- **State Management**: React Query for server state, React Context for auth
- **Styling**: React Native StyleSheet with custom theme system

### Backend (Express.js)
- **Framework**: Express.js with TypeScript
- **Database**: SQLite with better-sqlite3 (stored in data/renewpt.db)
- **Video Hosting**: Cloudinary integration with provider abstraction layer
- **Authentication**: Magic link authentication (simulated in MVP)
- **Admin Auth**: x-admin-secret header authentication for protected endpoints

## Key Features

### Authentication
- Magic link email authentication (private, invite-only access)
- Clinic code verification
- JWT-based session management (stubbed in MVP)

### Exercise Library
- Browse exercises by body region (Neck, Shoulders, Back, Hips, Knees, Ankles, etc.)
- Exercise details with video playback, cues, modifications, and contraindications
- Search exercises by title or tags

### Today's Plan
- View assigned exercise plan with dosage (sets, reps, hold times)
- Mark exercises as complete with progress tracking
- Optional pain score and RPE recording

### Messaging
- Two-way messaging with clinic staff
- Message status tracking (sent/delivered/read)

### Profile & Account
- Document uploads (insurance cards, IDs)
- Appointment request submission
- Copay payment processing (Stripe integration stub)

### Settings
- Theme selection (Light/Dark/System) - Dark mode coming soon
- Privacy Policy (in-app page with placeholder legal text)
- Terms of Service (in-app page with placeholder legal text)
- Health App Connection (Apple Health placeholder UI - coming soon)
- Consent & Disclosures (in-app page with placeholder legal text)
- Contact Clinic (support page with clinic info and contact options)
- Delete Account (confirmation modal requiring "DELETE" phrase)
- App version display

## Project Structure

```
client/
├── App.tsx                 # Root component with providers
├── components/             # Reusable UI components
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── CategoryCard.tsx
│   ├── EmptyState.tsx
│   ├── ExerciseCard.tsx
│   ├── Input.tsx
│   ├── MessageBubble.tsx
│   ├── ProfileRow.tsx
│   └── ...
├── constants/
│   └── theme.ts           # Colors, spacing, typography
├── contexts/
│   └── AuthContext.tsx    # Authentication state
├── data/
│   └── mockData.ts        # Sample data for MVP
├── hooks/
│   ├── useTheme.ts
│   └── useScreenOptions.ts
├── navigation/
│   ├── RootStackNavigator.tsx
│   ├── MainTabNavigator.tsx
│   └── ...Stack navigators
├── screens/
│   ├── LoginScreen.tsx
│   ├── HomeScreen.tsx
│   ├── LibraryScreen.tsx
│   ├── SearchScreen.tsx
│   ├── MessagesScreen.tsx
│   ├── ProfileScreen.tsx
│   └── ...
└── lib/
    └── query-client.ts    # API client configuration

server/
├── index.ts               # Express server setup
├── routes.ts              # API endpoints
├── database.ts            # SQLite database with schema
├── middleware/
│   └── admin-auth.ts      # Admin authentication middleware
├── services/
│   └── video-hosting.ts   # Video hosting provider abstraction
└── templates/
    ├── landing-page.html  # QR code landing page
    └── admin.html         # Therapist admin portal with CMS

data/
└── renewpt.db             # SQLite database file
```

## Brand Colors

- **Teal**: `#3CAE85` (primary actions)
- **Orange**: `#C65200` (accents, completion states)
- **Light Grey**: `#F5F7FA` (background root)
- **White**: `#FFFFFF` (card backgrounds, main content)
- **Navy**: `#1A1A2E` (text color)

## Running the App

### Development
1. Backend runs on port 5000
2. Expo dev server runs on port 8081
3. Scan QR code with Expo Go to test on physical device

### Demo Login
- Email: any email
- Clinic Code: `RENEW01`
- Token: `demo123`

## API Endpoints

### Authentication
- `POST /api/auth/request-link` - Request magic link
- `POST /api/auth/exchange` - Exchange token for session
- `GET /api/me` - Get current user

### Exercises
- `GET /api/categories` - List categories (body regions)
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `GET /api/exercises?category=&q=` - Search exercises
- `GET /api/exercises/:id` - Get exercise details
- `POST /api/exercises` - Create exercise (with video URL, thumbnail, cues, tags)
- `PUT /api/exercises/:id` - Update exercise
- `DELETE /api/exercises/:id` - Delete exercise

### Messaging
- `GET /api/threads` - List message threads
- `GET /api/threads/:id/messages` - Get messages
- `POST /api/threads/:id/messages` - Send message

### Activity & Appointments
- `GET /api/activity-stats` - Get user's activity stats (active days, completed classes, days until next appointment)
- `GET /api/appointment-history` - Get user's appointment history (next appointment, completed appointments count)
- `POST /api/appointment-requests` - Request appointment
- `POST /api/documents/upload` - Upload document
- `GET /api/documents` - List documents

### Admin - Patient Management
- `GET /api/admin/patients` - List all patients (requires x-admin-secret)
- `PUT /api/admin/users/:id/appointment` - Set patient's next appointment date (requires x-admin-secret)
- `POST /api/admin/users/:id/completed-appointment` - Increment patient's completed appointment count (requires x-admin-secret)

### Plans
- `GET /api/plans/today` - Get user's active plan for today
- `GET /api/plans/:id` - Get specific plan with items and progress
- `POST /api/plans/:planId/items/:itemId/complete` - Mark exercise complete with painScore and rpe

### Playlists (User-Created Programs)
- `POST /api/playlists` - Create a new playlist with exercises and dosage
- `GET /api/playlists` - List user's playlists
- `DELETE /api/playlists/:id` - Delete a playlist

### Payments
- `GET /api/copays` - List pending copays
- `POST /api/payments/intent` - Create payment intent

### Videos (Admin Protected)
- `GET /api/videos` - List all videos
- `GET /api/videos/:id` - Get video details
- `POST /api/admin/videos` - Create video (requires x-admin-secret header)
- `PUT /api/admin/videos/:id` - Update video (requires x-admin-secret header)
- `DELETE /api/admin/videos/:id` - Delete video (requires x-admin-secret header)
- `POST /api/admin/videos/upload-params` - Get Cloudinary upload parameters

### Health & Admin
- `GET /api/health` - System health check (database, video hosting status)
- `GET /admin` - Web-based therapist portal for content management

## User Preferences

- Light theme (white/light grey background)
- iOS 26 liquid glass design aesthetic
- Feather icons for consistency
- Haptic feedback on interactions
- Clinic branding: "Renew Physical Therapy & Pilates" logo displayed throughout

## Recent Changes

- **Dark Mode System** (Complete - Jan 2026)
  - ThemeContext provider with system theme detection and night hours auto-dark (7PM-7AM)
  - Three theme modes: Light, Dark, System (defaults to System)
  - Theme preference persisted in AsyncStorage
  - Complete dark color palette with WCAG AA contrast compliance
  - All navigation (headers, tab bars) responds to theme changes
  - ThemedStatusBar component adjusts status bar style automatically
- **Settings Section** (Complete - Jan 2026)
  - Profile screen: Added Settings row navigating to SettingsScreen
  - Settings: Theme, Privacy Policy, Terms of Service, Health App Connection
  - Settings: Consent & Disclosures, Contact Clinic, Delete Account, Sign Out
  - Delete Account: Confirmation modal requiring user to type "DELETE"
  - Health App: Placeholder UI with disabled toggle and "Coming soon" badge
  - Legal pages: In-app pages with TODO markers for final legal copy
  - App version displayed at bottom of Settings screen
- **Activity Tracker & Appointment History** (Complete - Jan 2026)
  - Home screen: Activity tracker showing Active Days, Completed Classes, Days to Appointment
  - Profile screen: Appointment History section showing next appointment and completed visits
  - Admin portal: Patient management with appointment scheduling and visit tracking
  - Backend: /api/activity-stats and /api/appointment-history endpoints
  - Future: Integration with WebPT and Prompt Health (PromptEMR) for EMR appointment data
- **SQLite Database & Video Hosting Backend** (Complete - Jan 2026)
  - Database: SQLite with better-sqlite3, stored in data/renewpt.db
  - Database schema: videos, exercises, categories, users, plans, messages tables
  - Video hosting: Cloudinary integration with provider abstraction layer
  - Admin auth: x-admin-secret header authentication for protected endpoints
  - Health endpoint: GET /api/health shows database and video hosting status
  - Admin portal: Updated with Videos tab, featured toggles, carousel ordering
  - Admin portal: Admin secret input field in header for authentication
- **Alo Moves UI Redesign & Full Admin CMS** (Complete - Jan 2026)
  - Library: Hero carousel with featured exercises
  - Library: Body part chip filters (Neck, Shoulders, Back, Hips, Knees, Ankles, Wrists, Core)
  - Library: Horizontal rails for recently added exercises
  - Library: 2-column thumbnail grid with premium dark styling
  - Admin: Full CMS portal at /admin with exercise CRUD, category management
  - Admin: Create/edit/delete exercises with video URLs, thumbnails, cues, tags
  - Admin: Create/edit categories (body regions) with automatic exercise counts
  - Admin: Program builder with patient assignment
  - Backend: POST/PUT/DELETE endpoints for exercises and categories
- **Three-Way Playlist Creation** (Complete - Jan 2026)
  - Mobile: CreatePlaylistScreen for naming and exercise selection
  - Mobile: SelectExerciseScreen for browsing and adding exercises
  - Mobile: "Add to Playlist" button on ExerciseDetailScreen with dosage modal
  - Mobile: FAB button on LibraryScreen to create new playlists
  - Backend: POST/GET/DELETE /api/playlists endpoints
  - Admin: Web portal at /admin for therapist program creation and patient assignment
- **Plans/Playlists Feature** (Complete)
  - Backend: PlanTemplate, Plan, PlanItem, Completion data models
  - API endpoints for fetching today's plan, plan details, and completion tracking
  - Pain score (0-10) and RPE (1-10) recording on completion
  - Progress tracking with percentage and item counts
  - Demo data: "Lower Back Recovery Program" with 3 exercises
- Initial MVP implementation with full authentication flow
- Exercise library with category browsing and search
- Two-way messaging system
- Document upload functionality
- Copay payment UI (Stripe integration stub)

## Admin Authentication

The admin portal uses a simple secret key for authentication:
- Default secret: `admin-secret-key`
- Can be configured via `ADMIN_SECRET` environment variable
- Required header: `x-admin-secret` for protected endpoints

## Video Hosting Configuration

Set these environment variables to enable Cloudinary video hosting:
- `CLOUDINARY_CLOUD_NAME` - Your Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Your Cloudinary API key
- `CLOUDINARY_API_SECRET` - Your Cloudinary API secret

The video hosting service uses a provider abstraction layer that can later switch from Cloudinary to Cloudflare Stream without frontend changes.

## TODO / Future Enhancements

- [x] SQLite database integration (complete)
- [x] Admin web panel with full CMS (complete)
- [x] Video hosting with Cloudinary integration (complete)
- [ ] Real Stripe payment processing
- [ ] SendGrid/Mailgun email integration
- [ ] Push notifications
- [ ] Video casting to TV
- [ ] Health app integration (Apple Health, Google Fit)
- [ ] Document retention policies
- [ ] Migration to PostgreSQL for production
