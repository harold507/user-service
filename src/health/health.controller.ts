import { Controller, Get, Inject } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Pool } from "pg";
import { PG_POOL } from "../database/database.module.js";

@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  @Get()
  async check(): Promise<{ status: string }> {
    await this.pool.query("SELECT 1");
    return { status: "ok" };
  }
}