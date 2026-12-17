# Figma flow verification

The downloaded `Assignment.fig` has 45 named application frames across **Creator Registration & Login** and **Bookings**. The checklist covers those frames and their interactive states. The canvas also contains annotation frames and prototype arrows.

| Figma frames | Local browser coverage |
| --- | --- |
| Landing Page, 3a email, filled email, invalid email | Opened sign-in from the landing page. Checked the empty form, filled CTA, validation error, and visibility of both OAuth buttons. |
| 3b existing email, filled password, incorrect password | Entered a password, observed the server rejection, and signed in successfully with the test account. |
| 3c new email, filled password, weak password | Checked weak-password validation, created a new account, and opened the locally delivered verification link. The verified session opened profile onboarding. |
| 3a phone, filled phone, 3e OTP, filled OTP, incorrect OTP | Switched to mobile, chose the country code, requested a code, observed the incorrect-code error, and used the locally delivered code to open profile onboarding. |
| 3b-recovery-1, 3b-recovery-2 | Opened password recovery, reached the inbox screen, used the locally delivered reset link, and signed in with the new password. |
| 3f PRO-001, filled profile, username taken | Checked the initial form, populated profile details, observed a real username conflict, and saved another username. |
| 3f oversized upload, missing photo, crop preview, crop failure, PRO-002 | Tested the 5 MB limit and required-photo message. Opened the crop preview, forced a browser image-encoding error, retried, and verified the saved photo was present after sign-in. |
| 3g website, C0 first-time bookings | Changed site color and font, saved, and followed the setup entry point. |
| C1 fans, C23 request details, C36 decline, C32 after decline, C49 upcoming menu | Opened a stored fan request, declined it, checked the confirmation and Undo, and opened the upcoming call menu. No payment provider is connected. |
| C48 join window, C50 call started, C51 upcoming notification, C51b started notification | Used a stored booking and moved the browser clock across its start time. Checked notification actions, lobby controls, and the call preview. No live media provider is connected. |
| C5 availability, C25 inline edit, C26 copy, C26b matching days | Opened Availability, added an inline time slot, copied the hours to another day, and checked the matching-days message. |
| C40 saving, C40b saved, C41 unsaved exit, C42 unsaved tab switch, C27 unavailable days | Observed the saving and saved states around a real write, checked both unsaved-change dialogs, selected a blocked date with a confirmed booking, and confirmed the saved date after reload. |

This pass tested browser behavior and persisted data against local PostgreSQL. The sign-in dialog fit a 390 px viewport with both OAuth buttons visible. Email and SMS used development delivery and Google and Apple were disabled pending credentials. The pass did not include a pixel-by-pixel comparison of all 45 frames. See [live auth on staging](../README.md#live-auth-on-staging) for the provider setup and remaining live checks.
