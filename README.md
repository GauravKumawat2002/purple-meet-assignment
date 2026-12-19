# Creators.app

A full-stack Next.js App Router implementation of the PurpleMerit creator onboarding and booking assignment.

## Review the app

Open [the deployed application](https://purple-meet-assignment.vercel.app/auth). The production frontend uses the same hosted API and Neon PostgreSQL data as the [full-stack deployment](https://purple-meet-assignment-staging.vercel.app/auth). Google sign-in opens on the registered callback host. The [45-frame review checklist](docs/review-qa.md) records the browser measurements, provider checks and remaining differences.

1. Use **Continue with Email** with the preverified creator login supplied separately. Open [Bookings](https://purple-meet-assignment.vercel.app/bookings) to review requests and availability. The account menu at the bottom of the sidebar opens the profile and sign-out controls.
2. In Availability, check the prices and weekly hours. Copy the published booking link and sign out before opening it as the guest. Sign in with the separate guest login, request a time in the creator’s available hours, then sign out.
3. Sign back in as the creator to accept or decline the request. The guest can read the decision from the same booking link.

Google sign-in was tested with the configured Google account. Twilio is on a trial and only approved numbers can receive codes. The Resend test sender delivers verification and reset emails only to the account inbox. Other inboxes are offered Google sign-in. Apple credentials are pending. To try email registration and recovery with arbitrary test addresses, use the local environment below.

## Run locally

Use Node.js 22 or newer and a PostgreSQL database named `purple_meet_dev`. Install dependencies, copy [.env.example](.env.example) to `.env.local`, and set `DATABASE_URL`, `APP_ORIGIN`, and a randomly generated `BETTER_AUTH_SECRET`. The SQL migrations require permission to create the PostgreSQL `btree_gist` extension.

```sh
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

Open [localhost:3000](http://localhost:3000). The optional seed command creates a local demo creator and sample bookings. Sign in with `aanya@example.com` and `Creator demo passphrase 2026`. The seed checks for a loopback database ending in `_dev` and preserves an existing demo account.

With local console delivery enabled, the development server logs verification links, reset links, and generated SMS codes for test recipients. Sign up with a second test identity and use its verification link to try the guest booking flow.

| Flow | Route | What to try |
| --- | --- | --- |
| Creator sign-in and signup | `/auth`, `/auth/signup` | Sign in, verify a new account, use a generated SMS code, or reset a password. |
| Profile and site preferences | `/auth/profile`, `/website` | Save a name, username, and cropped photo. Change the site color or font. |
| Booking requests | `/bookings` | Open a request, decline and undo, or accept it into Upcoming. The Brands tab supports creating a brand call. |
| Availability and pricing | `/bookings/availability` | Edit or copy weekly hours, add a blackout date, change a price, and publish the booking link. |
| Guest intake | `/book/<username>` | Open a published link and sign in as a separate guest to request a slot. The creator reviews the request on the dashboard. |

The booking calendar and account records persist in PostgreSQL. The call lobby is a UI preview. Payments, refunds, and live media require separate providers.

## Architecture

| Layer | Location | Responsibility |
| --- | --- | --- |
| Routes | `src/app/`, `src/app/api/` | Next.js pages and thin Route Handlers |
| Backend | `src/server/`, `drizzle/` | Better Auth, PostgreSQL repositories and transactions, migration SQL, and session-scoped APIs |
| Frontend features | `src/feature/<name>/` | Components, feature Zod schemas, Axios modules in `service/`, TanStack hooks in `queries/`, and scoped UI state in `store/` |
| Shared contracts | `src/endpoints.ts`, `src/types/api.types.ts`, `src/service/apiClient.service.ts` | API paths, input and response types, and the shared same-origin HTTP client |

TanStack Query caches private data under the current account ID. Zustand is used for transient feature UI state. Use camelCase components such as `authForm.tsx` and role suffixes such as `.schema.ts`, `.service.ts`, `.queries.ts`, `.store.ts`, `.utils.ts`, and `.skeleton.tsx`. A test adds `.test` after the source name and its role suffix. Next.js entry points retain their framework names.

The backend uses Better Auth's persisted sessions, Zod at API boundaries, Drizzle's PostgreSQL driver, and a database exclusion constraint to enforce confirmed booking overlaps. [Next.js authentication guidance](https://nextjs.org/docs/app/guides/authentication) · [Better Auth documentation](https://better-auth.com/docs/concepts/session-management) · [Drizzle PostgreSQL guide](https://orm.drizzle.team/docs/get-started-postgresql) · [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

## Verify

Run `npm run typecheck`, `npm run lint`, `npm run build`, and `npm audit`. To run the HTTP integration suite, create a separate local PostgreSQL database named `purple_meet_test` and set its URL in `TEST_DATABASE_URL`.

```powershell
$env:TEST_DATABASE_URL = 'postgresql://postgres:local-only@127.0.0.1:5432/purple_meet_test'
npm run test:api
```

The integration runner starts an isolated Next.js instance, applies migrations, verifies test identities, and cleans up the user fixtures. Tests exercise origin checks, unauthenticated reads, cross-account isolation, API validation, concurrent saves and bookings, blackout dates, booking expiry, password reset replay, session revocation, and OTP throttling.

The [local Figma flow checklist](docs/figma-qa.md) and [release QA report](docs/review-qa.md) separate browser fixtures from live tests.

## Production environment

Set `DATABASE_URL`, an HTTPS `APP_ORIGIN`, a random `BETTER_AUTH_SECRET`, `SMTP_URL`, `SMTP_FROM`, and `AUTH_TRUSTED_IP_HEADER`. The trusted proxy must overwrite the configured client-IP header and be the only way to reach the app. Use `AUTH_DEV_DELIVERY=false` and run `npm run db:migrate` against the intended database before serving the release. Configure Twilio, Google, or Apple only if enabling those sign-in methods. Provider calls require real account credentials.

## Live auth on staging

The dedicated staging project's assigned host is `https://purple-meet-assignment-staging.vercel.app`. Set `APP_ORIGIN` to that origin and `AUTH_DEV_DELIVERY=false` in the staging project's encrypted environment settings. Use a separate hosted PostgreSQL database and a new `BETTER_AUTH_SECRET` for staging. Never copy `.env.local` or its local console-delivery settings into the deployment.

| Provider | Create or configure | Staging environment variables |
| --- | --- | --- |
| [Resend](https://resend.com/signup) | Verify a sender domain in Resend and set `SMTP_FROM` to a mailbox on that domain. For the `resend.dev` test sender, set `SMTP_TEST_RECIPIENT` privately to the Resend account inbox. | `SMTP_URL=smtps://resend:<API-key>@smtp.resend.com:465`, `SMTP_FROM`, `SMTP_TEST_RECIPIENT` for sandbox use |
| [Twilio](https://www.twilio.com/docs/usage/trials/try-out-verify) | On a trial, use the existing service SID shown on **Try out Verify** and a verified test recipient. For a paid account, use a Verify service configured for six-digit codes. Enter phone numbers in E.164 format. Accounts that support custom Programmable Messaging bodies can use `TWILIO_FROM` instead. | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID` |
| [Google Cloud](https://console.cloud.google.com/) | Set up Google Auth Platform, create a Web OAuth client, and add approved test users if the app is in Testing. Register `https://purple-meet-assignment-staging.vercel.app/api/auth/callback/google` as an authorized redirect URI. | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| [Apple Developer](https://developer.apple.com/programs/enroll/) | Create a Services ID associated with a primary App ID enabled for Sign in with Apple. Register `purple-meet-assignment-staging.vercel.app` and the return URL `https://purple-meet-assignment-staging.vercel.app/api/auth/callback/apple`. Use the Services ID and a signed Apple client-secret JWT. Replace the JWT before expiration. | `APPLE_CLIENT_ID`, `APPLE_CLIENT_SECRET` |

After migration and deployment, open `/auth` with a fresh browser session for each method. For email, sign up with a controlled inbox, open the verification link, sign in, and complete a password reset using the delivered email. For SMS, use an approved test number, enter the delivered code, and check that the session opens the profile. For each social provider, sign in through its consent page, confirm the return to Creators.app, then repeat from a published booking link to check the original destination. Confirm that each session can open its own profile and that signing out returns to protected-route access control.

The downloaded Figma file stays out of Git. The app uses individual design assets under `public/design/`.
