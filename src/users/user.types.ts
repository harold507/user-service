export const USER_ROLES = ["delegator", "collaborator"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
  passwordHash: string;
  createdAt: Date;
};

export type NewUser = Omit<User, "id" | "createdAt">;