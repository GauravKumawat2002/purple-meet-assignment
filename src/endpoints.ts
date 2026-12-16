export const endpoints = {
  auth: {
    capabilities: "/api/auth-capabilities",
    session: "/api/auth/get-session",
    signIn: "/api/auth/sign-in/email",
    signUp: "/api/auth/sign-up/email",
    signOut: "/api/auth/sign-out",
    social: "/api/auth/sign-in/social",
    requestReset: "/api/auth/request-password-reset",
    resetPassword: "/api/auth/reset-password",
    sendCode: "/api/auth/phone-number/send-otp",
    verifyCode: "/api/auth/phone-number/verify",
  },
  profile: "/api/profile",
  website: "/api/website",
  bookingLink: "/api/website/booking-link",
  publicBooking: (username: string) => "/api/creators/" + encodeURIComponent(username) + "/booking",
  bookings: {
    list: "/api/bookings",
    action: (bookingId: string) => "/api/bookings/" + encodeURIComponent(bookingId),
    cancelUpcoming: "/api/bookings/cancel-upcoming",
    availability: "/api/availability",
  },
} as const;
