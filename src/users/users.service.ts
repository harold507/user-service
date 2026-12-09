import { Injectable } from "@nestjs/common";
import * as argon2 from "argon2";
import { EmailAlreadyUsedError, UserNotFoundError } from "./user.errors.js";
import { User, UserRole } from "./user.types.js";
import { UsersRepository } from "./users.repository.js";

export type RegisterInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: UserRole;
};

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  async register(input: RegisterInput): Promise<User> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.users.findByEmail(email);
    if (existing) throw new EmailAlreadyUsedError();
    const passwordHash = await argon2.hash(input.password);
    return this.users.create({
      email,
      firstName: input.firstName.trim(),
      lastName: input.lastName.trim(),
      phone: input.phone.trim(),
      role: input.role,
      passwordHash,
    });
  }

  async getById(id: string): Promise<User> {
    const user = await this.users.findById(id);
    if (!user) throw new UserNotFoundError();
    return user;
  }
}