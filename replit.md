# Bajrov

A professional mobile workforce booking app for finding nearby tile-related skilled workers and labourers in India.

## Run & Operate

- `pnpm --filter @workspace/bajrov run dev` — run the Expo mobile app
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: Expo (React Native) with expo-router file-based navigation
- State: React Context (AppContext) + AsyncStorage
- API: Express 5 (api-server artifact)
- Fonts: Inter (400/500/600/700) via @expo-google-fonts/inter

## Where things live

- `artifacts/bajrov/` — Expo mobile app (Phase 1)
- `artifacts/api-server/` — Express API server
- `artifacts/bajrov/app/` — Expo Router screens
- `artifacts/bajrov/context/AppContext.tsx` — Combined state: language, auth, favorites, location
- `artifacts/bajrov/data/mockData.ts` — Worker and category mock data
- `artifacts/bajrov/data/translations.ts` — Hindi/English i18n strings
- `artifacts/bajrov/constants/colors.ts` — Bajrov brand design tokens

## Architecture decisions

- **AppContext combines all state** — language, auth, favorites, location in one provider to minimize re-renders and provider nesting complexity.
- **AsyncStorage-based auth** — Phase 1 uses local mock auth; Firebase integration points are marked with `// TODO: Integrate with Firebase Authentication`.
- **Frontend-only Phase 1** — No database or backend routes; all data is mock. Structured for future Firebase Firestore integration (users, workers, categories, favorites, notifications collections).
- **expo-location with Platform guard** — Location uses native expo-location on iOS/Android; falls back to mock city on web where location API differs.
- **Mock OTP** — Any 6-digit code is accepted in test mode; real Firebase phone auth is the Phase 2 step.

## Product

**Phase 1 (current):**
- Language selection: Hindi / English on first launch
- Authentication: Phone number → OTP → Create Password → Login → Forgot Password
- Home screen: Current location, 4 categories (Tile Mistri, Pathar Mistri, Tile Cutting, Labour), search, nearby/top-rated/verified workers
- Worker detail: Full profile — rating, daily charge, distance, ETA, experience, completion rate, verified badge
- Favorites: Add/remove workers, persisted in AsyncStorage
- Search: Full-text search + category filter + sort filters (Nearest, Top Rated, Lowest Price, Fast Arrival, Verified Only)
- Profile: Edit name, state, district, city, address, pincode; logout

**Phase 2 (planned):** Booking system, chat, call, payment, worker partner app, admin panel, real Firebase integration.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Expo app is accessed via $REPLIT_EXPO_DEV_DOMAIN (QR code), not through the shared proxy
- Never run `npx expo start` directly — use `restart_workflow` tool
- Never create app.config.ts — must use static app.json for Expo Launch compatibility
- Location requires expo-location permission; web falls back to mock "Jaipur, Rajasthan"
- OTP verification in Phase 1 accepts any 6-digit code (test mode)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for Expo-specific development guidelines
