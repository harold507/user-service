export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  passwordHash: string;
  createdAt: Date;
};

export type NewUser = Omit<User, "id" | "createdAt">;