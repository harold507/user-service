import { Inject, Injectable } from "@nestjs/common";
import { DatabaseError, Pool } from "pg";
import { PG_POOL } from "../database/database.module.js";
import { EmailAlreadyUsedError } from "./user.errors.js";
import { NewUser, User, UserRole } from "./user.types.js";

type UserRow = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
  role: string;
  password_hash: string;
  created_at: Date;
};

const COLUMNS = "id, email, first_name, last_name, phone, role, password_hash, created_at";

@Injectable()
export class UsersRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async findByEmail(email: string): Promise<User | null> {
    const { rows } = await this.pool.query<UserRow>(
      `SELECT ${COLUMNS} FROM identity.users WHERE email = $1`,
      [email],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }

  async findById(id: string): Promise<User | null> {
    const { rows } = await this.pool.query<UserRow>(
      `SELECT ${COLUMNS} FROM identity.users WHERE id = $1`,
      [id],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }

  async create(input: NewUser): Promise<User> {
    try {
      const { rows } = await this.pool.query<UserRow>(
        `INSERT INTO identity.users (email, first_name, last_name, phone, password_hash, role)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING ${COLUMNS}`,
        [input.email, input.firstName, input.lastName, input.phone, input.passwordHash, input.role],
      );
      return toUser(rows[0]!);
    } catch (error) {
      // 23505 = contrainte UNIQUE violée : email déjà utilisé
      if (error instanceof DatabaseError && error.code === "23505") throw new EmailAlreadyUsedError();
      throw error;
    }
  }
}

function toUser(row: UserRow): User {
  return {
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
    role: row.role as UserRole,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}