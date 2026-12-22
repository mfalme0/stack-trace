# Stack Trace

A mobile-only dating and connection platform for intentional connections, direct communication, shared interests, and respectful interaction.

## Architecture

This is a React Native + Expo monorepo with TypeScript, organized as follows:

```
apps/
  mobile/                 # Expo Router app
packages/
  api-client/             # Typed API client with auth, retry, idempotency
  contracts/              # Shared TypeScript interfaces (API contracts)
  validation/             # Zod schemas for client-side validation
  design-system/          # Design tokens and semantic components
```

## Tech Stack

- **Framework**: React Native with Expo Router (file-based routing)
- **Language**: TypeScript (strict mode)
- **State Management**: TanStack Query (server state), Zustand (small client state)
- **Forms**: React Hook Form + Zod
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Icons**: Lucide React Native
- **Testing**: Jest + React Native Testing Library
- **E2E**: Maestro
- **CI/CD**: GitHub Actions

## Design System

- **Theme**: Dark-first with complete light theme support
- **Colors**: Near-black backgrounds, warm white text, electric violet accent (#BB86FC)
- **Typography**: Geist (display) / Inter (body), JetBrains Mono (code)
- **Spacing**: 8px base scale (4, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 80, 96)
- **Border Radius**: 4–20px scale
- **Motion**: Optional, reduced-motion respecting

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator

### Installation

```bash
# Clone the repository
git clone https://github.com/mfalme0/stack-trace.git
cd stack-trace

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Variables

Create `.env.local` in `apps/mobile/`:

```env
EXPO_PUBLIC_API_URL=https://api.stacktrace.app/v1
EXPO_PUBLIC_WS_URL=wss://api.stacktrace.app/v1/realtime
EXPO_PUBLIC_SENTRY_DSN=your-sentry-dsn
EXPO_PUBLIC_APP_ENV=development
```

## Project Structure

### Mobile App Routes

```
app/
├── (auth)/                 # Authentication flow (unverified users)
│   ├── welcome
│   ├── signin
│   ├── signup
│   ├── email-verify
│   ├── phone-verify
│   ├── terms
│   └── verification-intro
├── (onboarding)/           # Profile creation (verified, incomplete profile)
│   ├── basic-profile
│   ├── photos
│   ├── about
│   ├── intentions
│   ├── interests
│   ├── values
│   ├── comm-prefs
│   ├── discovery-prefs
│   ├── accessibility
│   ├── preview
│   └── publish
├── (tabs)/                 # Main app (verified, complete profile)
│   ├── discover
│   ├── likes
│   ├── matches
│   ├── chats
│   └── profile
├── profile/[userId]/       # Public profile view
├── conversation/[id]/      # Chat thread
├── verification/           # Verification flow
│   ├── provider-handoff
│   ├── pending
│   ├── retry
│   └── manual-review
├── purchases/              # Super Like purchases
│   └── index
└── settings/               # Settings screens
    └── index
```

### Feature Modules

Each feature in `src/features/` owns its UI, hooks, schemas, and tests:

```
src/features/
├── auth/           # Authentication state, login/register
├── onboarding/     # Profile creation flow
├── verification/   # Identity verification
├── discovery/      # Candidate discovery
├── likes/          # Incoming/outgoing likes
├── matches/        # Mutual matches
├── messaging/      # Real-time chat
├── profile/        # Profile management
├── payments/       # Super Like purchases
├── safety/         # Block, report, moderation
└── settings/       # App settings
```

## Key Principles

1. **Verified Adults Only**: No dating features accessible without identity verification
2. **Free Core Experience**: Unlimited likes, visible incoming likes, free messaging
3. **Paid Super Likes Only**: Single monetization vector, no paywalls on core features
4. **Privacy First**: Coarse location, no sensitive data exposure, minimal analytics
5. **Accessibility**: WCAG 2.2 AA, reduced motion, dynamic type, screen reader support
6. **Type Safety**: Strict TypeScript, shared contracts, Zod validation

## Scripts

```bash
# Development
npm run dev              # Start Expo dev server
npm run dev:ios          # Start on iOS simulator
npm run dev:android      # Start on Android emulator

# Code Quality
npm run lint             # ESLint all workspaces
npm run typecheck        # TypeScript check all workspaces
npm run test             # Jest tests all workspaces

# Building
npm run build            # Build all workspaces
npm run build:ios        # Build iOS
npm run build:android    # Build Android

# E2E Testing
npx maestro test apps/mobile/tests/e2e
```

## CI/CD

GitHub Actions workflow (`.github/workflows/ci.yml`):

1. **TypeCheck** - TypeScript compilation
2. **Lint** - ESLint with Prettier
3. **Test** - Jest unit/component tests
4. **Build** - Expo production build
5. **E2E** - Maestro tests on macOS
6. **Deploy Preview** - Expo publish for PRs
7. **Deploy Production** - EAS build + submit to stores (main branch)

## Documentation

See `stack_trace_documentation/` for detailed specifications:

- `MOBILE_FRONTEND_ARCHITECTURE.md` - Technical architecture
- `MOBILE_UX_SPECIFICATION.md` - UX/design specification
- `API_SPECIFICATION.md` - API contracts
- `PRODUCT_REQUIREMENTS.md` - Product requirements
- `IDENTITY_VERIFICATION.md` - Verification specification
- `SECURITY_PRIVACY_COMPLIANCE.md` - Security/privacy requirements

## License

Proprietary - Gasaki System