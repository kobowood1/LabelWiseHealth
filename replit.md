# LabelWise

AI-powered food and medicine label analysis app with personalized health insights.

## Stack
- **Frontend**: React + Tailwind CSS + Shadcn UI + Recharts
- **Backend**: Express.js + Passport.js (session auth)
- **Database**: PostgreSQL (Neon) + Drizzle ORM
- **AI**: OpenAI GPT-4o (vision) for label analysis

## Architecture
- `shared/schema.ts` — Drizzle schema (users, analyses tables) and Zod validation
- `server/db.ts` — Database connection pool + auto-migration on startup
- `server/storage.ts` — DatabaseStorage class implementing IStorage interface
- `server/auth.ts` — Passport.js local strategy, register/login/logout routes
- `server/ai.ts` — OpenAI GPT-4o vision integration for label analysis
- `server/routes.ts` — API routes for analyses and profile
- `client/src/pages/` — Auth, Home, Profile, Dashboard pages
- `client/src/components/` — BottomNav, CameraCapture, AnalysisCard

## Design System
- Theme: Deep emerald primary (`hsl(160, 84%, 39%)`), vibrant variant, light appearance
- Mobile-first with bottom tab navigation (Home, Insights, Profile, Logout)
- Glassmorphism headers and card backgrounds (`glass` CSS class)
- CSS keyframe animations: fade-in, slide-up, scale-in, pulse-ring, shimmer
- Gradient utility classes: `gradient-primary`, `gradient-teal`, `gradient-purple`, `gradient-amber`, `gradient-rose`
- Press feedback on buttons via `btn-press` class
- Staggered entrance animations via `animate-stagger-1` through `animate-stagger-6`

## Key Patterns
- Analysis result type: `{ summary: string, warnings: string[], recommendations: string[] }`
- Profile uses inline TagInput component (no browser prompts) for allergies/medications/conditions
- Analysis cards are expandable with color-coded headers (teal=food, purple=medicine)
- Camera capture is a full-screen overlay with step indicators
- `initializeDatabase()` auto-creates tables on startup for production reliability
- lucide-react icons: use `Pill` (not `Pills`), `Scan` for logo mark

## Database
- Tables auto-created on startup via `initializeDatabase()` in `server/db.ts`
- Never manually write SQL migrations; use `npm run db:push` for schema changes
- Session store: `connect-pg-simple` with `createTableIfMissing: true`
