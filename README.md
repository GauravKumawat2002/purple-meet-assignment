# Creators.app · PurpleMerit frontend assignment

A Next.js, React, TypeScript, and Tailwind CSS implementation of the creator login and booking flows in the supplied Figma file.

## Review the flows

| Flow | Route | What to try |
| --- | --- | --- |
| Creator login and signup | `/auth` | Use `aanya@example.com` with `Creator123!` to try existing-account sign-in, or use a different email and create a password. For mobile sign-in, use `123456` on the verification screen. |
| Profile and website | `/auth`, `/website` | Complete the profile, optionally upload and crop a PNG or JPG, then change the sample website’s color and font. |
| Booking setup | `/bookings/setup` | Open weekly hours and pricing from the first-time booking screen. |
| Booking requests | `/bookings` | Open Priya’s details, decline and undo, or accept and check Upcoming. Open **Brands & Work** for the sample brand requests. |
| Availability and pricing | `/bookings/availability` | Add Monday hours, copy them to other days, and select Oct 20–22 as unavailable to see the booking-conflict state. Switch to Pricing with unsaved changes to see the confirmation. |
| Call timing | `/bookings?stage=soon`, `/bookings?stage=live` | Try the join window and live states. `/dashboard?stage=soon` also shows the upcoming call notification. |

The login, email, SMS, call, and refund interactions use demo data. Profile, website, booking, and availability changes persist in this browser’s local storage.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run lint` and `npm run build` to verify the app.

## Source layout

Next.js route files live in `src/app/` and render screens from `src/feature/`. Each feature repeats the applicable root-level folders. Feature-specific files belong under their feature. Shared code belongs in the corresponding folder directly under `src/`.

| File role | Example |
| --- | --- |
| Component | `authForm.tsx` |
| Skeleton | `authForm.skeleton.tsx` |
| Hook | `useAuth.hook.ts` |
| Atomic utility | `formatName.utils.ts` or `formatName.utils.js` |
| Data | `authOptions.data.ts` |
| Store | `auth.store.ts` |
| Slice | `auth.slice.ts` |
| Service | `auth.service.ts` |
| Test | `authForm.skeleton.test.ts` |

Give each utility one responsibility and put it in a `utils/` folder. For tests, keep the source basename and its role suffix, then add `.test` before the test file extension. Next.js entry points keep their required names, such as `page.tsx` and `layout.tsx`.

The app uses individual assets exported from the local Figma file. The original design source stays outside Git and deployment uploads.
