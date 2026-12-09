import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { UsersRepository } from "../users/users.repository.js";
import { InvalidCredentialsError } from "./auth.errors.js";
import type { AuthenticatedUser } from "./current-user.decorator.js";

export type LoginResult = { accessToken: string; expiresIn: number };

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersRepository,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.users.findByEmail(email.trim().toLowerCase());
    if (!user) throw new InvalidCredentialsError();
    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) throw new InvalidCredentialsError();

    // Le rôle est placé dans le jeton : les contrôles de droits le lisent sans appel à la base
    const payload: AuthenticatedUser = { sub: user.id, email: user.email, role: user.role };
    const accessToken = await this.jwt.signAsync(payload);
    return { accessToken, expiresIn: this.config.getOrThrow<number>("JWT_EXPIRES_IN") };
  }
} 