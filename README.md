# Aurora Mobile

> **Portfolio demo.** Aurora Studio is a fictional salon. No real appointments are made.

iOS and Android app for booking appointments at Aurora Studio. It is the mobile client of
[Aurora Booking](https://github.com/zadvorny-oleksiy/aurora-booking) and uses the same backend.

**Status:** in development.

## Stack

Expo SDK 58, React Native, TypeScript, Expo Router, TanStack Query, Zod, Supabase Auth, Jest, React Native Testing
Library, EAS Build, GitHub Actions.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the Supabase URL and publishable key
npm start                    # scan the QR code with Expo Go
```

`npm run check` runs the type check, lint, format check and tests, the same as CI.
