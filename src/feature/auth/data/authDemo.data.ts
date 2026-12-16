export const demoAccount = {
  email: "aanya@example.com",
  password: "Creator123!",
  code: "123456",
  reservedUsernames: ["aanya", "admin", "creators"],
  suggestions: ["aanya.kapoor", "aanya_k", "itsaanya"],
};

export const creatorProfileKey = "creators.profile";

export type CreatorProfile = {
  firstName: string;
  lastName: string;
  username: string;
  avatar: string;
};
