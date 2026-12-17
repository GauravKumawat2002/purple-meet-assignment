# Purple Meet review QA

## Current release

- Live app is on [Vercel staging](https://purple-meet-assignment-staging.vercel.app/auth). The staging database is Neon PostgreSQL. All three migrations, the overlap exclusion constraint, and the required app tables were verified against Neon.
- The production demo and full-stack staging deployment use separate Vercel projects. This audit targets staging.
- The 45 rows below were inventoried from the original downloaded `Assignment.fig` using its native frame dimensions. IDs identify frames in the local FigCraft import. The earlier [Figma behavior pass](figma-qa.md) records functional coverage against local PostgreSQL. Visual parity and live coverage are recorded separately here.

## Live end-to-end evidence

| Flow | Result | Evidence |
| --- | --- | --- |
| Email signup and verification | Passed | One real Resend message showed Delivered. Redeeming its staging link created a session and opened profile onboarding. |
| Existing email and password | Passed | A clean 390 px browser opened a protected route, signed in, and reached profile onboarding. |
| Email session and sign-out | Passed on staging at 390 px | A wrong password was rejected. A verified reviewer account signed in, retained its session on the dashboard after reload, and signed out through the mobile account menu. The workspace returned to its sign-in gate and the bookings API returned HTTP 401. |
| Required avatar, invalid file, crop, save and reload | Passed | Staging rejected the missing and unsupported image, accepted a 320 px PNG, showed the crop preview, and returned the persisted avatar after reload. |
| New profile avatar required by the API | Passed against local PostgreSQL | The API returned HTTP 422 for a new profile without a photo and left the account unprofiled. A JPEG created the profile and remained visible after a profile update that supplied no new photo. |
| Creator website and booking setup | Passed | Changed theme and font, saved, then opened the first-time booking screen and followed its setup link to availability. |
| Phone request | Partial | Staging exposed the phone option, accepted a request for the verified Twilio trial number, and showed the OTP form. The tester reported no SMS. There is no confirmed delivery or live OTP session. |
| Google and Apple sign-in | Open | Staging currently reports both disabled. Google branding was started. Apple credentials are pending. |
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
| 4 | 3a — Sign In or Sign Up (Creator) — ACC-001 | Sign-in entry, email and provider controls | Google and Apple require provider setup. Email is live. |
| 37 | 3b — Continue with Email (Existing Account) — ACC-001 | Password form for an existing account | Visual parity remains to be checked. |
| 60 | 3c — Continue with Email (New Account) — ACC-001 | New-account password form | Visual parity remains to be checked. |
| 82 | 3f — Profile Completion (Creator) — PRO-001 | Profile completion | The no-photo card measures 440 × 602 px at x500, y222 on staging and in Figma at 1440 × 960. |
| 109 | Landing Page — Lo-Fi (Dummy) | Landing page and sign-in entry | Visual parity remains to be checked. |
| 133 | 3e — OTP Verification — ACC-004 | SMS code entry | Staging accepted the live request. The tester did not receive the SMS. |
| 155 | 3a — Sign In or Sign Up via Phone (Creator) — ACC-001a | Country code and phone input | Staging phone form is enabled; handset delivery remains open. |
| 272 | 3f — Profile Completion (Creator) — Upload Error (Invalid File) | Invalid type and size messages | Staging rejected an oversized JPEG and an unsupported file type. The oversized-file state matches the source card geometry at x500, y222, 440 × 642 px. |
| 304 | 3f — Profile Completion (Creator) — Upload Error (Invalid File) | Photo required message | A browser fixture for a new profile showed the required-photo error. Card geometry matches at x500, y222, 440 × 642 px. |
| 336 | 3f — Profile Completion (Creator) — Crop Photo (Upload Failed) | Crop error and retry | Forcing an image-encoding failure opened a 440 × 591 px dialog at x500, y160 on staging, matching Figma. The failure state shows Cancel and Try again below the preview. Retry recovered after the encoder was restored. |
| 391 | 3a — Sign In or Sign Up (Creator) — Filled (Active) | Filled email and enabled button | At 1440 × 960, the source card is 560 × 611 px, left 440 px and top 223 px. Live staging was 48.5 px high. The desktop position was corrected locally. Font weight and CTA alignment still differ from the local Figma export. |
| 424 | 3a — Sign In or Sign Up via Phone (Creator) — Filled (Active) | Filled phone and enabled send | Visual parity remains to be checked. |
| 444 | 3b — Continue with Email (Existing Account) — Filled (Active) | Filled existing password | Visual parity remains to be checked. |
| 467 | 3c — Continue with Email (New Account) — Filled (Active) | Filled new password | Visual parity remains to be checked. |
| 489 | 3f — Profile Completion (Creator) — Filled (Active) | Filled profile details | The card matched frame 82 and the Continue button matched the source coordinates at x541, y727, 358 × 48 px. |
| 516 | 3e — OTP Verification — Filled (Active) | Filled SMS code | Visual parity remains to be checked. |
| 544 | 3f — Profile Completion (Creator) — PRO-002 | Saved avatar and replacement control | Cropping a browser sample showed the Replace Photo control at x675, y370, 90 × 112 px and a card at x500, y222, 440 × 624 px, both matching the design. The test left the reviewer’s saved profile intact. |
| 571 | 3g — Your Website (Preview + Customize) — New | Website theme and font settings | Desktop comparison confirmed the two-pane settings and preview layout. The action label and type still differ from the reference. |
| 1240 | 3f — Profile Completion (Creator) — Crop Photo (After Upload) | Image crop and zoom | Staging matches the source positions and sizes for the 440 × 647 px crop dialog and the 440 × 580 px profile behind it. Upload, keyboard zoom, and applying the crop were tested with a 320 px PNG. |
| 1321 | 3b-recovery-1 — Reset Password (Request) — ACC-006 | Reset request form | Visual parity remains to be checked. |
| 1336 | 3b-recovery-2 — Check Your Inbox — ACC-006 | Reset inbox confirmation | Visual parity remains to be checked. |
| 1352 | 3c — Continue with Email (New Account) — Error (Weak Password) | Weak password feedback | Visual parity remains to be checked. |
| 1380 | 3b — Continue with Email (Existing Account) — Error (Incorrect Password) | Wrong password rejected | Visual parity remains to be checked. |
| 1408 | 3e — OTP Verification — Error (Incorrect Code) | Incorrect SMS code rejected | Visual parity remains to be checked. |
| 1441 | 3f — Profile Completion (Creator) — Error (Username Taken) | Username conflict and suggestions | An intercepted HTTP 409 with the source’s short username produced a 440 × 652 px card at x500, y222, matching Figma. Longer suggestions wrap. Selecting a suggestion updated the field, and a real username conflict passed against local PostgreSQL. |
| 1481 | 3a — Sign In or Sign Up (Creator) — Error (Invalid Email) | Invalid email rejected | Visual parity remains to be checked. |

### Bookings

| Frame ID | Figma frame | Implemented browser behavior | Remaining evidence or difference |
| --- | --- | --- | --- |
| 1554 | C1 — Calls: Landing (Fans) | Fans tab and persisted bookings | Compared at 1440 × 1024. The broad layout matches. Staging displays measured booking counts and a Fans/Brands switch, and lacks the design's AI agent summary. A long live username exposed a sidebar overflow. |
| 1949 | C23 — Calls: View details · Fan request (Side panel) | Request details drawer | The live drawer matched the 500 × 1024 px source at x940, y0, including with a visible page scrollbar. It opened the decline form and showed an accurate count in a two-conflict fixture. The price copy describes payments handled directly with the guest. |
| 2355 | C32 — Calls: After Decline (Priya refunded) | Decline confirmation and Undo | At 1440 × 1024, the decline toast matched the source geometry at x535, y951, 370 × 41 px. Undo reopened the request and cleared the guest’s decision. Refunds remain external to the app. |
| 2725 | C36 — Calls: Decline · Fan (Modal) | Decline reason and note | Staging verified the reason radio, note and share checkbox on a real request. The desktop dialog matched the source at x440, y245, 560 × 542 px, and the 390 px viewport had no horizontal overflow. The note is delivered privately on the booking page. |
| 3099 | C49 — Calls: Upcoming call · More menu (⋯) | Upcoming call actions | The staging menu matches the 200 × 49 px source. Escape closed it and restored focus. Keep call preserved the selected test call. Cancel call changed only that call to canceled on the server and preserved the other confirmed calls. |
| 3407 | C48 — Calls: Join window open (10 min before) | Lobby opens ten minutes before start | A staged booking with the browser clock set to eight minutes before its start showed Join call and opened the lobby preview. The preview is an interactive prototype and does not connect live media. |
| 3785 | C50 — Calls: Call has started (Join now) | Started state and join preview | The staging clock passed the booked start and showed Started 2 min ago and Join now. The app uses the real scheduled time and has no guest presence or live media connection. |
| 4161 | C51 — Any page: Upcoming call notification (10 min before) | Reminder, snooze and lobby link across the workspace | Home card geometry matches at 1440 × 1024. On workspace pages with header actions the card sits lower so those actions remain clickable. |
| 4304 | C51b — Any page: Call started notification | Call-start reminder with Join now and Dismiss across the workspace | The transition and dismissal were verified on staging. Bookings shows the 360 × 137 px card at x1056, y96 to clear its header. The 360 × 157 px Figma card is at x1056, y24. The app reports the scheduled start and has no guest presence signal. |
| 4451 | C26 — Availability: Copy hours (Popover) | Copy hours popover | Staging copied hours to another day. The updated desktop copy popover measured 280 × 362 px versus the source’s 280 × 363 px. Its vertical position follows the edited day and the current row heights. |
| 4758 | C25 — Availability: + Add hours (inline edit) | Inline time editor | The late-slot fixture opened a conflict-free 10:30–12:30 range in an earlier gap. Figma shows an occupied-times dropdown, while the app uses native time fields and validates overlaps on save. |
| 5060 | C0 (alt) — Bookings: First-time intro (Hero + Get started) | First-time bookings introduction | At 1440 × 1024 the hero measured 1094 × 404 px at x306, y118, matching the reference. Font weights, action widths and the mockup offset differ. Setup progress remains static and the optional AI card is informational. |
| 5224 | C5 — Calls: Availability & pricing · Availability tab | Availability settings | Compared at 1440 × 1024. The live two-column layout is present. The explicit Availability/Pricing control adds vertical space above the weekly hours panel compared with the local reference. |
| 5510 | C26b — Availability: Copy again (days already match) | Copy to matching days | After copying, reopening the popover identified the matching weekday and disabled its checkbox. The staging popover measured 280 × 406 px versus 280 × 421 px in the source sample. |
| 5830 | C40 — Availability: Save · Saving… | Saving state | A delayed real staging write showed the disabled Saving… button. After the spacing fix, a delayed browser fixture measured 92 × 40 px, matching Figma. |
| 6095 | C40b — Availability: Save · Changes saved (Toast) | Saved confirmation | The real staging write showed the success message. After the spacing fix, a browser fixture measured the toast at x529, y951, 382 × 41 px, matching Figma. The toast dismissed after six seconds. The green is darker than the reference for readable white text. |
| 6354 | C41 — Availability: Unsaved changes (Modal) | Unsaved exit dialog | The exit prompt measured 440 × 214 px at x500, y405, matching Figma. Keep editing retained the draft, and earlier staging coverage confirmed Discard and exit. |
| 6650 | C42 — Availability: Switching tab with unsaved changes (Modal) | Unsaved tab switch dialog | The tab-switch prompt measured 440 × 214 px at x500, y405, matching Figma. Discard switched tabs without saving. |
| 7020 | C27 — Availability: Add unavailable days (Modal) | Blackout date range and conflict | The updated staging modal matches the source x440, y60 and 560 px width. It measured 733.5 px high with one confirmed call. The 793 px source example contains two calls and a calendar blackout note. A real save persisted the unavailable date and preserved the confirmed call. The test restored the original availability. |

## Open issues and work in progress

| Issue | Status | Verification needed |
| --- | --- | --- |
| SMS request accepted, SMS absent on the verified handset | Open | The historical request is outside Vercel Hobby runtime-log retention. Open the attempt in [Twilio Verify logs](https://www.twilio.com/docs/verify/viewing-logs-with-twilio-console) for the delivery status and error code. The app logs the verification ID or the provider's numeric rejection code without logging the phone or OTP. Retest on the verified handset after confirming the delivery issue. |
| OTP screen previously implied that carrier delivery had happened | Verified on staging | The screen asks for the code and the email fallback returns to sign-in. The test intercepted the SMS request and did not send another OTP. |
| Filled email modal was positioned like the empty form | Verified on staging | The desktop offset follows frame 391, and the sign-in form fits the 390 px viewport. |
| Long account URLs caused a horizontal scrollbar in the bookings sidebar | Verified on staging | The long reviewer username fits the sidebar without horizontal scrolling at 1440 px and 390 px. |
| Reviewers cannot use their own email for Resend's test sender | Open | A verified sender domain is needed to test self-service signup and resets to outside inboxes. A preverified reviewer login can be supplied separately. |
| Google and Apple buttons cannot complete OAuth | Open | The Google client ID and secret are absent on staging. Register `https://purple-meet-assignment-staging.vercel.app/api/auth/callback/google` with the [Google OAuth Web client](https://developers.google.com/identity/protocols/oauth2/web-server). Apple credentials are also absent. Real provider consent, session creation and guest return still need to be verified. |
| Pasting a full international mobile number duplicated its country code | Verified on staging | The browser confirmed the same normalized number reached both SMS requests and code verification. Simulated errors checked the rate-limit and incorrect-code messages. |
| Incomplete optional provider configuration blocked email sign-in | Fixed | Missing credentials now disable only the affected optional method. Email verification and password recovery remain available when SMTP is configured. |
| Adding hours after a late slot could create an overlap | Fixed | The inline editor now uses an open range and stops adding intervals at the same daily limit as the API. The source frame shows an occupied-times menu. The app uses native time controls and validates manual edits on save. |
| Full 1:1 visual comparison | Open | Capture each frame at its native Figma viewport. Compare type, spacing, assets and interactive overlays and record material differences. |

## Desktop auth geometry

Measured at 1440 × 960. Numbers are top and height in pixels. Captures of the SMS challenge and recovery inbox used mocked delivery responses to avoid sending more messages. All measured cards were 560 px wide at left 440 px. Phone and OTP were remeasured after staging release `6fa5bad`. Other measurements are from `3ca76df`.

| Figma frame | Figma top / height | Staging top / height | Result |
| --- | --- | --- | --- |
| Empty email (4) | 174.5 / 611 | 174.5 / 611 | Geometry matches. |
| Filled email (391) | 223 / 611 | 223 / 611 | Geometry matches after fix. CTA copy follows the supplied screenshot. |
| Existing password (37, 444) | 251 / 458 | 245 / 470 | Desktop form padding reduced locally. |
| New password (60, 467) | 267 / 453 | 233 / 494 | Open. The app's password requirement and account switch affect height. |
| Weak password (1352) | 267 / 453 | 217 / 526 | Open. Measure inline feedback and footer placement. |
| Phone (155, 424) | 262 / 435 | 262.5 / 435 | Phone entry dimensions reverified after padding fix. |
| OTP (133, 516) | 287 / 386 | 287 / 386 | Geometry reverified after moving the email fallback into the resend row. |
| Incorrect OTP (1408) | 287 / 425 | 243.6 / 472.8 | Open. Remeasure after moving the email fallback. |
| Reset request (1321) | 251 / 346 | 271.6 / 344.8 | Open. The staging card is about 21 px lower. |
| Recovery inbox (1336) | 251 / 386 | 239.6 / 408.8 | Open. The staging card is taller with reset guidance. |
| Invalid email (1481) | 174.5 / 650 | 158.5 / 643 | Open. The error increases card height around its center. |
