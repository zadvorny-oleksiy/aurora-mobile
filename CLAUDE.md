# Aurora Mobile — project rules

@AGENTS.md

iOS and Android app for **Aurora Studio**, the fictional salon from
[Aurora Booking](https://github.com/zadvorny-oleksiy/aurora-booking). This is a **portfolio demo**: the app and README
must say so clearly.

The full spec lives in `project-2-mobile-spec.md` (local only, gitignored). Work one stage at a time.

## Stack

Expo SDK 58 · Expo Router (native tabs, a Stack inside each tab) · TypeScript · TanStack Query · Zod · Supabase Auth
(session in SecureStore) · expo-notifications · Jest + React Native Testing Library · Maestro · EAS Build.

The backend is the Aurora Booking web app: the app talks to its REST API (`/api/v1`) and to Supabase Auth. Business
rules (free slots, double-booking protection, cancellation) live on the server only. Never duplicate them here.

## Language

UI text, README, code comments and commit messages: **English**. EN/UK translations come in stage 5.

## Folder structure

| Path              | Purpose                                                         |
| ----------------- | --------------------------------------------------------------- |
| `src/app/`        | Routes only. `(home)`, `bookings`, `profile` are the tabs       |
| `src/components/` | Reusable UI                                                     |
| `src/api/`        | REST client, Zod schemas of API responses, TanStack Query hooks |
| `src/lib/`        | Pure helpers (config, dates, formatting)                        |
| `src/hooks/`      | React hooks                                                     |
| `src/constants/`  | Theme: colors, spacing, fonts                                   |
| `tests/`          | Jest tests (`*.test.ts(x)`)                                     |

## Non-negotiable rules

1. **Only public config in the app.** Everything prefixed `EXPO_PUBLIC_` ships inside the bundle. Never put a secret
   key in the app; read config through `getEnv()` in `src/lib/env.ts`.
2. **Validate every API response with Zod** before it reaches a screen.
3. **Session in SecureStore**, never in AsyncStorage.
4. **Install packages with `npx @expo/agent-cli install`** so versions match the SDK.
5. **Never edit `ios/` or `android/`** (they are generated); configure native behavior in `app.json`.

## Commands

```bash
npm start            # dev server (Expo Go)
npm run check        # typecheck + lint + format check + tests (same as CI)
npm test             # Jest
```

Before saying a stage is done: `npm run check` passes and the app boots (`npx @expo/agent-cli smoke --ios`).
