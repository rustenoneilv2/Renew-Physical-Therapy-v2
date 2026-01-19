# Renew Physical Therapy - Design Guidelines

## Brand Identity

**Purpose**: A private physical therapy platform that empowers patients with guided exercise programs while maintaining clinical oversight.

**Aesthetic Direction**: Professional-clinical meets approachable-wellness. Think Alo Moves' clean video-first layout but with the trustworthiness of medical software. Dark theme reduces eye strain during exercise sessions. The app feels like a premium wellness tool, not generic healthcare software.

**Memorable Element**: Persistent mini video player that follows users through the app (like YouTube mobile), reinforcing that exercise content is always accessible.

**Brand Colors** (provided):
- Teal: `#3CAE85` (primary actions, active states)
- Orange: `#C65200` (highlights, completion states)
- Navy: `#0D1B3A` (backgrounds, depth)

## Navigation Architecture

**Root Navigation**: Tab Bar (5 tabs)
- Home (assigned plans/today's workout)
- Library (exercise catalog by body region)
- Search (exercise search)
- Messages (clinic inbox)
- Profile (settings, documents, payments)

**Authentication Flow**: Magic link-only (no password screens)

## Color Palette

**Backgrounds**:
- Primary: `#0D1B3A` (navy - main background)
- Surface: `#1A2943` (elevated cards/panels)
- Surface Elevated: `#243550` (modals, overlays)

**Primary**:
- Teal: `#3CAE85` (buttons, active tabs, links)
- Teal Pressed: `#2E9670`

**Accent**:
- Orange: `#C65200` (completion badges, notifications)
- Orange Pressed: `#A34600`

**Text**:
- Primary: `#FFFFFF`
- Secondary: `#B4C5D9` (60% opacity white)
- Tertiary: `#7A8EA8` (40% opacity white)

**Semantic**:
- Success: `#3CAE85` (completed exercises)
- Warning: `#FFA726` (pain scores)
- Error: `#EF5350` (validation errors)

## Typography

**Font**: System default (San Francisco on iOS, Roboto on Android)

**Type Scale**:
- Hero: 34pt Bold (plan titles)
- H1: 28pt Bold (screen headers)
- H2: 22pt Semibold (section headers)
- H3: 18pt Semibold (card titles)
- Body: 16pt Regular (descriptions)
- Body Small: 14pt Regular (metadata)
- Caption: 12pt Regular (timestamps, hints)

## Screen-by-Screen Specifications

### Login Screen (Stack-only)
- **Layout**: Centered form on navy background
  - Logo at top (icon + "Renew PT" text)
  - Email input field
  - Clinic Code input field
  - "Request Login Link" button (teal)
  - Status message area for "Check your email"
- **Safe Area**: Full screen insets
- **Visual**: Minimal, medical-grade trust signals

### Home Tab (Today's Plan)
- **Header**: Transparent, title "Today's Plan", no buttons
- **Content**: Scrollable
  - If assigned plan: Thumbnail cards for each exercise (image, title, dosage "3x10")
  - Completion checkboxes (orange when checked)
  - Empty state: "No plan assigned yet" illustration
- **Safe Area**: Top: headerHeight + 24px, Bottom: tabBarHeight + 24px

### Library Tab (Browse by Body Region)
- **Header**: Transparent, title "Library", search icon (right)
- **Content**: Scrollable grid
  - Category cards (thumbnail, label: "Neck", "Shoulders", etc.)
  - Tapping opens Exercise List screen
- **Safe Area**: Top: headerHeight + 24px, Bottom: tabBarHeight + 24px

### Exercise List Screen (Modal Stack)
- **Header**: Standard, back button (left), category name title
- **Content**: Scrollable list
  - Exercise cards: thumbnail (16:9), title, duration, difficulty badge
  - Tapping opens Exercise Detail
- **Safe Area**: Top: 16px, Bottom: insets.bottom + 16px

### Exercise Detail Screen (Modal Stack)
- **Header**: Standard, back button (left), bookmark icon (right)
- **Content**: Scrollable
  - Video player (16:9, expo-av)
  - Title, duration, difficulty
  - "Cues" section (bulleted text)
  - "Modifications" section
  - "Contraindications" warning box (orange tint)
- **Persistent Mini Player**: Collapses to bottom bar when navigating away (40px height, thumbnail + title + close)
- **Safe Area**: Top: 16px, Bottom: insets.bottom + miniPlayerHeight + 16px

### Search Tab
- **Header**: Transparent, large search bar integrated
- **Content**: Scrollable results list
  - Same exercise card style as Library
  - Empty state when no query
  - "No results" state when query returns nothing
- **Safe Area**: Top: headerHeight + 24px, Bottom: tabBarHeight + 24px

### Messages Tab (Thread List)
- **Header**: Transparent, title "Messages"
- **Content**: Scrollable list
  - Thread cards: clinic logo, last message preview, timestamp, unread badge
  - Tapping opens Thread Detail
  - Empty state: "No messages yet"
- **Safe Area**: Top: headerHeight + 24px, Bottom: tabBarHeight + 24px

### Thread Detail Screen (Modal Stack)
- **Header**: Standard, back button (left), clinic name title
- **Content**: Message list (inverted FlatList)
  - Patient messages: right-aligned, teal bubble
  - Clinic messages: left-aligned, surface bubble
- **Input Bar**: Fixed at bottom, text input + send icon button
- **Safe Area**: Top: 16px, Bottom: insets.bottom + inputBarHeight + 8px

### Profile Tab
- **Header**: Transparent, title "Profile"
- **Content**: Scrollable list
  - User name + email (not editable)
  - "Documents" row → Documents screen
  - "Appointments" row → Request Appointment screen
  - "Copay Payments" row → Payments screen
  - "Sign Out" button (destructive style)
- **Safe Area**: Top: headerHeight + 24px, Bottom: tabBarHeight + 24px

### Documents Screen (Modal Stack)
- **Header**: Standard, back button (left), "Documents" title, upload icon (right)
- **Content**: Scrollable grid (2 columns)
  - Document cards: thumbnail, label, status badge (verified/pending)
  - Empty state: "Upload your insurance card or ID"
- **Safe Area**: Top: 16px, Bottom: insets.bottom + 16px

### Request Appointment Screen (Modal Stack)
- **Header**: Standard, cancel button (left), "Request Appointment" title
- **Content**: Scrollable form
  - Date picker
  - Time preference dropdown
  - Reason text area
  - Submit button (teal, at bottom of form)
- **Safe Area**: Top: 16px, Bottom: insets.bottom + 16px

### Payments Screen (Modal Stack)
- **Header**: Standard, back button (left), "Copay Payments" title
- **Content**: Scrollable list
  - Pending copays with "Pay $X" button (orange)
  - Past payments (receipt rows)
  - Stripe payment sheet integration (native modal)
- **Safe Area**: Top: 16px, Bottom: insets.bottom + 16px

## Visual Design

- **Touchable Feedback**: Opacity 0.7 on press for all buttons/cards
- **Floating Buttons**: Use subtle shadow (offset: 0,2, opacity: 0.1, radius: 2)
- **Card Shadows**: NO shadows on dark theme (use border or surface color lift instead)
- **Icons**: Feather icons from @expo/vector-icons (consistent 24px size)
- **Thumbnails**: 16:9 aspect ratio for all exercise videos, rounded corners (8px)

## Assets to Generate

1. **icon.png** - App icon: Teal + orange physical therapy symbol (abstract body/movement) on navy
2. **splash-icon.png** - Same as icon.png for splash screen
3. **empty-plans.png** - Illustration: clipboard with checkmarks (WHERE USED: Home tab when no plan assigned)
4. **empty-library.png** - Illustration: anatomical figure outline (WHERE USED: Library tab before exercises loaded)
5. **empty-messages.png** - Illustration: envelope/inbox (WHERE USED: Messages tab when no threads)
6. **empty-documents.png** - Illustration: ID card placeholder (WHERE USED: Documents screen when none uploaded)
7. **empty-search.png** - Illustration: magnifying glass (WHERE USED: Search tab before query)
8. **clinic-logo-placeholder.png** - Generic PT clinic logo (WHERE USED: Messages thread avatars, login screen)

All illustrations should use teal/orange accent colors on dark navy backgrounds, minimal line-art style.