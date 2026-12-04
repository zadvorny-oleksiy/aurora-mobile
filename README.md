# Aurora Mobile

> **Portfolio demo.** Aurora Studio is a fictional salon. No real appointments are made.

An iOS and Android app for booking appointments at Aurora Studio. Customers pick a service, a specialist and a free
time, then manage their bookings and get reminders on their phone. It is the mobile client of
[Aurora Booking](https://github.com/zadvorny-oleksiy/aurora-booking) and shares its backend: a booking made in the app
shows up in the salon's admin panel, and the same account works on the website.

**Try it on Android:** [download the APK](https://github.com/zadvorny-oleksiy/aurora-mobile/releases/latest/download/aurora-studio.apk)
(open it on the phone and allow installs from the browser once). It uses the live API, so the same account also works on
the [website](https://aurora-booking-liart.vercel.app).

**Demo video (1 min, iPhone simulator):** [docs/demo.mp4](docs/demo.mp4): sign in, book the first free time, find it in
My bookings, cancel it.

| Services                                                    | Specialist                                                      | Time                                                      | Booked                                                     | My bookings                                                       |
| ----------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------- |
| <img src="docs/screenshots/01-services.png" alt="Services"> | <img src="docs/screenshots/02-specialist.png" alt="Specialist"> | <img src="docs/screenshots/03-time.png" alt="Free times"> | <img src="docs/screenshots/04-confirmed.png" alt="Booked"> | <img src="docs/screenshots/05-my-bookings.png" alt="My bookings"> |

## Features

- **Book in three steps:** service → specialist or “any specialist” → day and time. Only really free times are shown;
  the server checks them again when the booking is made, so two people can never take the same slot.
- **Salon time:** times are always in the salon's time zone, with a note when the phone is in another one.
- **My bookings:** upcoming and past bookings, move to another time or cancel. Whether a booking can still be changed
  is decided by the server, with the same rules as the website.
- **Reminders:** a push notification the day before a visit and when the salon cancels. Tapping it opens the booking.
- **English and Ukrainian:** the app follows the phone's language (or the per-app language in the system settings).
  Service names, errors and notifications come from the server in the same language.
- **Works offline:** the salon, services and the customer's bookings stay on the phone for 24 hours, with an offline
  banner. Requests wait for the connection and finish by themselves; a booking fails at once with a clear message.
- **Native look and accessibility:** native tabs and navigation, light and dark theme, system text size, VoiceOver and
  TalkBack labels, touch targets of at least 44 pt.

| Booking                                                   | Profile                                                   | Ukrainian, dark theme                                                            | Offline-ready list                                                                     |
| --------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/08-booking.png" alt="Booking"> | <img src="docs/screenshots/07-profile.png" alt="Profile"> | <img src="docs/screenshots/09-uk-dark-services.png" alt="Services in Ukrainian"> | <img src="docs/screenshots/10-uk-dark-my-bookings.png" alt="My bookings in Ukrainian"> |

## How it works

```
 Aurora Mobile ──── REST /api/v1 (Bearer token) ───► Aurora Booking (Next.js on Vercel) ──► Supabase Postgres (RLS)
       │                                                       │
       └──── sign-in, sign-up, token refresh ───► Supabase Auth │
                                                               └──► Expo Push ──► APNs / FCM ──► phone
```

- **The server owns the rules.** Free times, double-booking protection, cancellation and reschedule limits live in
  Aurora Booking. The app only shows what the API answers. Every answer is checked with Zod before it reaches a screen.
- **The API acts as the signed-in user.** The app sends the Supabase access token; the API queries the database with it,
  so Row Level Security applies and a customer can only read or change their own bookings.
- **Push tokens** are saved through a database function that moves a device to the account that signed in on it last.
  Tokens of uninstalled apps are removed when Expo reports them.

## Security

- Only public configuration ships in the app: the API URL, the Supabase URL and the publishable key. No secret key.
- The session lives in the iOS Keychain / Android Keystore (`expo-secure-store`), split into chunks because a session
  can be larger than one secure entry. Signing out unregisters the device first, then clears all personal data from
  memory and from the offline cache.
- A notification can only open a booking screen inside the app; any other link in a push is ignored.

## Stack

| Area       | Choice                                                                        |
| ---------- | ----------------------------------------------------------------------------- |
| App        | Expo SDK 58, React Native, TypeScript, Expo Router (native tabs)              |
| Data       | TanStack Query (offline cache in SQLite), Zod                                 |
| Auth       | Supabase Auth, session in SecureStore                                         |
| Push       | expo-notifications, Expo Push service                                         |
| Tests      | Jest + React Native Testing Library, Maestro (end to end on a simulator)      |
| CI / build | GitHub Actions, EAS Build                                                     |
| Backend    | [Aurora Booking](https://github.com/zadvorny-oleksiy/aurora-booking) REST API |

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the Supabase URL and publishable key
npm start                    # scan the QR code with Expo Go
```

`.env.example` points at the live Aurora Booking API. To work against a local backend, start Aurora Booking on your
computer and set `EXPO_PUBLIC_API_URL=http://localhost:3001` with the local Supabase values.

## Tests

```bash
npm run check      # types, lint, format, Jest: the same as CI
npm run test:e2e   # Maestro: book → see in My bookings → cancel, on a running simulator
```

- **Jest (41 tests)** renders the real screens with a fake API: the booking flow with server field errors and a slot
  taken at the last moment, sign-in and sign-up, My bookings with cancel and reschedule, offline behaviour, both
  dictionaries, date and price formatting, the secure session storage and the API client.
- **Maestro** ([.maestro/book-and-cancel.yaml](.maestro/book-and-cancel.yaml)) drives the app in Expo Go against a
  running Aurora Booking API with a test account (`EMAIL`, `PASSWORD`; pass others with `-e`). The API allows three
  bookings per email per hour, so repeated runs need another account or a short wait.
- **CI** ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs `npm run check`, `expo-doctor` and
  `npm audit --audit-level=high`.
- README screenshots are taken by [docs/screenshots/capture.yaml](docs/screenshots/capture.yaml).

## Build

```bash
npx eas-cli build --platform android --profile preview           # an APK, built in the EAS cloud
npx eas-cli build --platform android --profile preview --local   # the same APK, built on this computer
```

Build-time configuration (`EXPO_PUBLIC_*`) comes from EAS environment variables, not from the repository. An iOS build
needs a paid Apple Developer account.

## Project structure

| Path                 | Purpose                                                      |
| -------------------- | ------------------------------------------------------------ |
| `src/app/`           | Routes: `(home)` booking, `bookings`, `profile` tabs         |
| `src/api/`           | API client, Zod schemas, TanStack Query hooks, offline cache |
| `src/auth/`          | Supabase client, chunked secure storage, auth provider       |
| `src/notifications/` | Push registration and opening a booking from a notification  |
| `src/i18n/`          | English and Ukrainian dictionaries                           |
| `src/components/`    | Reusable UI: rows, buttons, form fields, loading/error/empty |
| `tests/`             | Jest tests                                                   |
| `.maestro/`          | End-to-end flow                                              |
