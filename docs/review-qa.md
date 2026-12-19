# Purple Meet review QA

## Current release

- Live app is on [Vercel staging](https://purple-meet-assignment-staging.vercel.app/auth). The staging database is Neon PostgreSQL. All three migrations, the overlap exclusion constraint, and the required app tables were verified against Neon.
- The [production website](https://purple-meet-assignment.vercel.app/auth) uses the same hosted backend through a same-origin API rewrite. The frontend sets `NEXT_PUBLIC_CREATORS_API_ORIGIN` to the backend HTTPS origin. The backend allows the exact production site via `CREATORS_WEB_ORIGIN`. Leave both unset for a standalone installation. The visual audit targets the full-stack deployment.
- The 45 rows below were inventoried from the original downloaded `Assignment.fig` using its native frame dimensions. IDs identify frames in the local FigCraft import. The earlier [Figma behavior pass](figma-qa.md) records functional coverage against local PostgreSQL. Visual parity and live coverage are recorded separately here.

## December 19 visual and functional review

- Compared all 45 original frame sizes with individual browser screenshots. The local review used controlled data for repeatable dates, errors, loading states and the call window. Measurements use the decoded frame geometry and component text from the original file. Imported reference images have fallback labels and misplaced icons in some instances.
- Verified sign-up, account recovery, profile creation, image cropping, website customization, availability, prices, publishing and unpublishing with two disposable users on local PostgreSQL. Reset now preserves fields filled before hydration. The guest signed in via a development OTP and returned to the booking link.
- Verified video and voice requests, private decline notes, Undo, rebooking, acceptance, brand scheduling and both cancellation paths. The bulk action is beside the Upcoming heading so the decline notice cannot obscure it. The single-call menu stays anchored to the selected row.
- The 15 automated API tests passed, including concurrency, privacy, password recovery and provider error handling. The provider evidence below includes earlier staging runs. The latest local run used development delivery and simulated call times.

## Live end-to-end evidence

| Flow | Result | Evidence |
| --- | --- | --- |
| Email signup and verification | Passed | One real Resend message showed Delivered. Redeeming its staging link created a session and opened profile onboarding. |
| Existing email and password | Passed | A clean 390 px browser opened a protected route, signed in, and reached profile onboarding. |
| Email session and sign-out | Passed on staging at 390 px | A wrong password was rejected. A verified reviewer account signed in, retained its session on the dashboard after reload, and signed out through the mobile account menu. The workspace returned to its sign-in gate and the bookings API returned HTTP 401. |
| Required avatar, invalid file, crop, save and reload | Passed | Staging rejected the missing and unsupported image, accepted a 320 px PNG, showed the crop preview, and returned the persisted avatar after reload. |
| New profile avatar required by the API | Passed against local PostgreSQL | The API returned HTTP 422 for a new profile without a photo and left the account unprofiled. A JPEG created the profile and remained visible after a profile update that supplied no new photo. |
| Creator website and booking setup | Passed | Changed theme and font, saved, then opened the first-time booking screen and followed its setup link to availability. |
| Mobile sign-in | Passed on an approved trial number | The first attempt expired. A subsequent live verification returned HTTP 200. The session and profile requests succeeded and onboarding opened. |
| Google sign-in | Passed for the owner account | The staging callback completed. Reload preserved the signed-in profile and avatar. |
| Apple sign-in | Unavailable | The button stays disabled pending Apple Developer credentials. |
| Reset email | Delivered on staging | Resend reported delivery to the permitted inbox. The link reached both password fields on the staging domain. The live password was left unchanged. |
| Password change | Passed locally | The form rejected a weak password and a mismatch. After changing the test password, the link could not be reused, the old password failed and the new password returned the saved profile. |
| Avatar input and recovery | Passed locally | Validated file selection, drag and drop, paste, crop zoom, encoding failure, retry, save and reload. |
| Authentication startup failure | Passed locally | A delayed methods response showed the skeleton at 320 px. After two simulated failures, Try again reloaded the available methods. |
| Guest-to-creator booking lifecycle | Passed | A signed-in guest returned to the published booking page, sent a request, and the creator opened its details, declined, undid the decline and accepted it. The confirmed call was still present after a browser reload. |
| Private guest decision and rebooking | Passed on staging | A guest submitted a request and saw the creator’s decline note and rebooking link after reload. A different signed-in actor could not read it. Undo removed the note and reopened the request. A second decline with link sharing turned off hid the rebooking option. Local API tests also checked HTTP 401 for a signed-out request and expiry handling. |
| Availability and pricing | Passed for saved settings | Both unsaved-change dialogs opened. Timezone and price edits each survived a reload against Neon, then the test restored the initial values. Blackout, inline hours and copy behavior have earlier local coverage. |
| Inline hours, copy and unavailable dates | Passed on staging | A late-hours fixture proved the Add hours default avoids overlap. The real staging flow copied hours, marked matching days, showed the confirmed-call conflict, saved the hours and blackout date, and persisted both after reload. The confirmed call stayed booked and the test restored the original settings. |
| Reviewer entry | Passed | Both preverified staging logins work, and the guest can open the published booking form. Credentials are stored outside Git. |
| Auth fallback and filled email geometry | Passed on staging for these checks | At 1440 × 960, empty and filled email cards have source top offsets of 174.5 px and 223 px, each 560 px wide. A mocked SMS response on the live build reached the OTP form, and Use email instead returned to the email form at 390 px with no horizontal overflow. |
| Auth error handling and recovery | Passed locally | The real HTTP suite confirmed that a wrong local OTP is rejected, a valid OTP creates a PostgreSQL-backed session, and per-number limits apply. The Google redirect and simulated OAuth cancellation preserved the guest destination. Password recovery preserved that destination, revoked the prior session, and rejected a reused link. The Google test used placeholder OAuth credentials and the local OTP test used development delivery. |
| Sign-in loading and failure states | Passed on staging at 390 px | Delaying the real capabilities response showed the loading skeleton. The browser checked OAuth cancellation copy, SMS rate limiting, the exact normalized number used to send and verify, incorrect-code feedback, and the email fallback. SMS responses were intercepted. |
| Call reminder and lobby | Passed on staging | At 1440 × 1024 the dashboard reminder was at x1056, y24 and measured 360 × 137 px. The CTA opened the lobby from Bookings and Availability. Keep editing retained the availability draft, and Discard continued to the lobby. The five-minute snooze and live-stage dismissal survived navigation. |
| Payments, refunds and live call | Prototype only | Declines change booking state, and the call lobby opens a preview. Live payment/refund and media integrations are absent. |

## Design frame checklist

### 01 — Creator Registration & Login

| Frame ID | Figma frame | Implemented browser behavior | Remaining evidence or difference |
| --- | --- | --- | --- |
| 4 | 3a — Sign In or Sign Up (Creator) — ACC-001 | Sign-in entry, email and provider controls | Email and Google work on staging. Apple is disabled until its credentials are configured. |
| 37 | 3b — Continue with Email (Existing Account) — ACC-001 | Password form for an existing account | The empty password card matches the reference bounds. Reveal and hide work. |
| 60 | 3c — Continue with Email (New Account) — ACC-001 | New-account password form | The new-account form matches the reference bounds. Local verification reached onboarding. |
| 82 | 3f — Profile Completion (Creator) — PRO-001 | Profile completion | The no-photo card measures 440 × 602 px at x500, y222 on staging and in Figma at 1440 × 960. |
| 109 | Landing Page — Lo-Fi (Dummy) | Landing page and sign-in entry | At 1440 × 1396 the header is 65 px high. The heading starts at y196, actions at y396 and the 1000 × 460 image at y459. The eyebrow text is about 2 px wider than the export. |
| 133 | 3e — OTP Verification — ACC-004 | SMS code entry | A real trial SMS was redeemed on staging. On the 320 px viewport the code fields and loading state fit inside the dialog. |
| 155 | 3a — Sign In or Sign Up via Phone (Creator) — ACC-001a | Country code and phone input | Verified the calling code selector, pasted international numbers, and the email fallback. |
| 272 | 3f — Profile Completion (Creator) — Upload Error (Invalid File) | Invalid type and size messages | Staging rejected an oversized JPEG and an unsupported file type. The oversized-file state matches the source card geometry at x500, y222, 440 × 642 px. |
| 304 | 3f — Profile Completion (Creator) — Upload Error (Invalid File) | Photo required message | A browser fixture for a new profile showed the required-photo error. Card geometry matches at x500, y222, 440 × 642 px. |
| 336 | 3f — Profile Completion (Creator) — Crop Photo (Upload Failed) | Crop error and retry | Forcing an image-encoding failure opened a 440 × 591 px dialog at x500, y160 on staging, matching Figma. The failure state shows Cancel and Try again below the preview. Retry recovered after the encoder was restored. |
| 391 | 3a — Sign In or Sign Up (Creator) — Filled (Active) | Filled email and enabled button | At 1440 × 960, the card measures 560 × 611 at x440, y223. The centered Continue with Email label follows the supplied screenshot. |
| 424 | 3a — Sign In or Sign Up via Phone (Creator) — Filled (Active) | Filled phone and enabled send | The active card matches the source bounds. The normalized number was identical on request and verification. |
| 444 | 3b — Continue with Email (Existing Account) — Filled (Active) | Filled existing password | The filled card retains the empty form’s bounds. An incorrect password was rejected and a correct password started a session. |
| 467 | 3c — Continue with Email (New Account) — Filled (Active) | Filled new password | The filled form retains its size. Verified signup and resend destinations with intercepted responses. |
| 489 | 3f — Profile Completion (Creator) — Filled (Active) | Filled profile details | The card matched frame 82 and the Continue button matched the source coordinates at x541, y727, 358 × 48 px. |
| 516 | 3e — OTP Verification — Filled (Active) | Filled SMS code | Verified formatted paste, six digits and the enabled button. An accepted local OTP returned a guest to the correct booking page. |
| 544 | 3f — Profile Completion (Creator) — PRO-002 | Saved avatar and replacement control | Cropping a browser sample showed the Replace Photo control at x675, y370, 90 × 112 px and a card at x500, y222, 440 × 624 px, both matching the design. The test left the reviewer’s saved profile intact. |
| 571 | 3g — Your Website (Preview + Customize) — New | Website theme and font settings | At 1440 × 1168 the preview measures 800 × 763 at x48, y140. The panel is 512 × 574 at x871, y144. Both actions match the design bounds. Live button labels replace the source placeholders. Saved color and font survived login. |
| 1240 | 3f — Profile Completion (Creator) — Crop Photo (After Upload) | Image crop and zoom | Staging matches the source positions and sizes for the 440 × 647 px crop dialog and the 440 × 580 px profile behind it. Upload, keyboard zoom, and applying the crop were tested with a 320 px PNG. |
| 1321 | 3b-recovery-1 — Reset Password (Request) — ACC-006 | Reset request form | The reset request matches the reference bounds. Editing the email preserves the recovery flow. |
| 1336 | 3b-recovery-2 — Check Your Inbox — ACC-006 | Reset inbox confirmation | The inbox matches the reference bounds. Resend retains the booking destination. Real staging delivery was checked separately. |
| 1352 | 3c — Continue with Email (New Account) — Error (Weak Password) | Weak password feedback | Inline guidance changes to validation feedback without moving the form. A weak password was blocked before signup. |
| 1380 | 3b — Continue with Email (Existing Account) — Error (Incorrect Password) | Wrong password rejected | The error card matches the reference bounds. Old credentials failed after a local reset. |
| 1408 | 3e — OTP Verification — Error (Incorrect Code) | Incorrect SMS code rejected | Invalid code, replacement selection and resend passed locally. No horizontal scroll at 320 or 390 px. |
| 1441 | 3f — Profile Completion (Creator) — Error (Username Taken) | Username conflict and suggestions | The real reserved-name response produced a 440 × 652 px card at x500, y222. A suggestion replaced the input. A longer duplicate caused the suggestions to wrap without horizontal overflow. |
| 1481 | 3a — Sign In or Sign Up (Creator) — Error (Invalid Email) | Invalid email rejected | Invalid input showed an inline error and preserved the top position. |

### Bookings

| Frame ID | Figma frame | Implemented browser behavior | Remaining evidence or difference |
| --- | --- | --- | --- |
| 1554 | C1 — Calls: Landing (Fans) | Fans tab and persisted bookings | At 1440 × 1024 the statistics section measured 1093 × 158 at x300, y119. The next-call card measured 340 × 191 at x1060, y309. Counts use confirmed bookings, including brand calls in place of live streams. The Fans and Brands switch remains. The 340 × 60 brand card reports the AI agent is off. |
| 1949 | C23 — Calls: View details · Fan request (Side panel) | Request details drawer | The live drawer matched the 500 × 1024 px source at x940, y0, including with a visible page scrollbar. It opened the decline form and showed an accurate count in a two-conflict fixture. The price copy describes payments handled directly with the guest. |
| 2355 | C32 — Calls: After Decline (Priya refunded) | Decline confirmation and Undo | At 1440 × 1024, the decline toast matched the source geometry at x535, y951, 370 × 41 px. Undo reopened the request and cleared the guest’s decision. The summary shows pending counts, upcoming calls and the confirmed booking value for the current month. Refunds remain external to the app. |
| 2725 | C36 — Calls: Decline · Fan (Modal) | Decline reason and note | Staging verified the reason radio, note and share checkbox on a real request. The desktop dialog matched the source at x440, y245, 560 × 542 px, and the 390 px viewport had no horizontal overflow. The note is delivered privately on the booking page. |
| 3099 | C49 — Calls: Upcoming call · More menu (⋯) | Upcoming call actions | The staging menu matches the 200 × 49 px source. Escape closed it and restored focus. Keep call preserved the selected test call. Cancel call changed only that call to canceled on the server and preserved the other confirmed calls. |
| 3407 | C48 — Calls: Join window open (10 min before) | Lobby opens ten minutes before start | A staged booking with the browser clock set to eight minutes before its start showed Join call and opened the lobby preview. The preview is an interactive prototype and does not connect live media. |
| 3785 | C50 — Calls: Call has started (Join now) | Started state and join preview | The staging clock passed the booked start and showed Started 2 min ago and Join now. The app uses the real scheduled time and has no guest presence or live media connection. |
| 4161 | C51 — Any page: Upcoming call notification (10 min before) | Reminder, snooze and lobby link across the workspace | The 360 × 137 px notification matches the home frame at 1440 × 1024. Four counts and two call lists fill the dashboard placeholders with live booking data. On other pages with header actions the card sits lower so those actions remain clickable. |
| 4304 | C51b — Any page: Call started notification | Call-start reminder with Join now and Dismiss across the workspace | With a simulated start, the dashboard notification measured 360 × 157 at x1056, y24. Dismiss and Join now worked. On pages with header actions the notification sits lower. The service has no guest presence signal. |
| 4451 | C26 — Availability: Copy hours (Popover) | Copy hours popover | Staging copied hours to another day. The revised Monday popover measures 280 × 363 px in the desktop fixture. Its vertical position follows the edited day and the current row heights. |
| 4758 | C25 — Availability: + Add hours (inline edit) | Inline time editor | The dropdown shows six choices at a time and disables overlapping intervals. Tested keyboard selection, Escape, focus return, and a saved 7–9 PM slot. At 320 px the publishing panel no longer covers the time editor. Touching times remain selectable under the server rules. |
| 5060 | C0 (alt) — Bookings: First-time intro (Hero + Get started) | First-time bookings introduction | At 1440 × 1024 the hero measured 1094 × 404 at x306, y118. Progress tracks saved settings and publication, and reached 2 of 2. The optional AI card is informational. Font weights and illustration offsets can differ. |
| 5224 | C5 — Calls: Availability & pricing · Availability tab | Availability settings | Moved the Availability and Pricing switch into the header. The weekly panel starts at x300, y148 on desktop. The selector is an additional control. Settings and prices persisted after reload. |
| 5510 | C26b — Availability: Copy again (days already match) | Copy to matching days | After copying, reopening the popover identified the matching weekday and disabled its checkbox. The revised desktop fixture measures 280 × 421 px with matching weekdays. |
| 5830 | C40 — Availability: Save · Saving… | Saving state | A delayed real staging write showed the disabled Saving… button. After the spacing fix, a delayed browser fixture measured 92 × 40 px, matching Figma. |
| 6095 | C40b — Availability: Save · Changes saved (Toast) | Saved confirmation | The real staging write showed the success message. After the spacing fix, a browser fixture measured the toast at x529, y951, 382 × 41 px, matching Figma. The toast dismissed after six seconds. The toast uses the source fill `#2e9260`. |
| 6354 | C41 — Availability: Unsaved changes (Modal) | Unsaved exit dialog | The exit prompt measured 440 × 214 px at x500, y405, matching Figma. Keep editing retained the draft, and earlier staging coverage confirmed Discard and exit. |
| 6650 | C42 — Availability: Switching tab with unsaved changes (Modal) | Unsaved tab switch dialog | The tab-switch prompt measured 440 × 214 px at x500, y405, matching Figma. Discard switched tabs without saving. |
| 7020 | C27 — Availability: Add unavailable days (Modal) | Blackout date range and conflict | The desktop modal starts at x440, y60 and measures 560 px wide. Its height depends on the conflict count. The reference includes two calls and a calendar blackout note. A real save persisted the unavailable date and preserved the confirmed call. The test restored the original availability. |

## Release checks and limits

- The local HTTP and utility suite passed 15 tests against isolated PostgreSQL, including concurrent decisions, overlap rules, private guest data, verification throttles and password-reset replay. Production build, lint, type checking and npm audit passed.
- Browser checks used one Playwright Chrome window. Tests switched accounts sequentially. The dashboard, bookings, setup, availability, website, guest booking and profile pages had no horizontal document overflow at 320, 390, 768 and 1440 px.
- A local guest signed in by SMS from a published booking link. A wrong code was rejected, resend cleared the old code and the new one returned the guest to the original page. A blocked date was rejected. A valid request persisted on reload. Guest sign-out removed the private history.
- The creator declined, undid and accepted the request. A second, separately scheduled brand call was canceled without affecting the accepted request. Simulated start times exercised the two notifications, snoozing, dismissal and the preview lobby.
- [Resend test senders](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) can deliver only to the account inbox. Without a verified domain, the staging server rejects other signup, resend and reset destinations before queuing mail. The browser confirmed HTTP 422 and the Google alternative for an unsupported address. Existing verified accounts can sign in.
- [Twilio trial delivery](https://www.twilio.com/docs/usage/trials/try-out-verify) requires an approved destination. The original request expired. The approved retry reached a verified session. The app uses Verify’s code check directly. A separate delivery-report lookup returned 401 and was removed.
- The Google app is in testing. The configured owner account completed consent and returned to the saved profile. Other Google accounts were not tested. Apple credentials are absent.
- The local full-image comparison covers 45 frames. Differences remain in text rasterization, sample content, active controls, icons and overlays. The app uses the saved booking data and avoids promising automatic refunds, guest presence or live media. A matching panel size alone does not establish pixel equality.

## Desktop auth geometry

Measured in CSS pixels at 1440 × 960. All 16 cards measured 560 px wide at x440. The browser intercepted delivery and rejection responses for these measurements to avoid additional external messages. The separate real-provider checks appear above.

| Figma frames | Figma top / height | Browser top / height |
| --- | --- | --- |
| Empty email (4) | 174.5 / 611 | 174.5 / 611 |
| Filled email (391) | 223 / 611 | 223 / 611 |
| Existing password (37, 444) | 251 / 458 | 251 / 458 |
| Incorrect password (1380) | 251 / 481 | 251 / 481 |
| New password (60, 467) | 267 / 453 | 267 / 453 |
| Weak password (1352) | 267 / 453 | 267 / 453 |
| Phone (155, 424) | 262 / 435 | 262 / 435 |
| OTP (133, 516) | 287 / 386 | 287 / 386 |
| Incorrect OTP (1408) | 287 / 425 | 287 / 425 |
| Reset request (1321) | 251 / 346 | 251 / 346 |
| Recovery inbox (1336) | 251 / 386 | 251 / 386 |
| Invalid email (1481) | 174.5 / 650 | 174.5 / 650 |
