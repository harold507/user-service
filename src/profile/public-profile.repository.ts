import { Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";
import { PG_POOL } from "../database/database.module.js";

@Injectable()
export class PublicProfileRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async findIdentity(userId: string) {
    const { rows } = await this.pool.query(
      `SELECT id, first_name, last_name, email, phone FROM identity.users WHERE id = $1`,
      [userId],
    );
    return rows[0] ?? null;
  }

  async findMainTitle(userId: string): Promise<string | null> {
    const { rows } = await this.pool.query(
      `SELECT title FROM profile.job_profiles WHERE user_id = $1 ORDER BY position LIMIT 1`,
      [userId],
    );
    return rows[0]?.title ?? null;
  }

  // Tâches réalisées : candidatures acceptées sur des offres clôturées
  async countCompletedTasks(userId: string): Promise<number> {
    const { rows } = await this.pool.query(
      `SELECT count(*)::int AS n
         FROM offer.applications a
         JOIN offer.offers o ON o.id = a.offer_id
        WHERE a.applicant_id = $1 AND a.status = 'accepted' AND o.status = 'closed'`,
      [userId],
    );
    return rows[0].n;
  }

  // Coordonnées visibles seulement si le délégueur a reçu une candidature de ce collaborateur
  async hasApplicationFrom(ownerId: string, applicantId: string): Promise<boolean> {
    const { rows } = await this.pool.query(
      `SELECT EXISTS (
         SELECT 1
           FROM offer.applications a
           JOIN offer.offers o ON o.id = a.offer_id
          WHERE o.owner_id = $1 AND a.applicant_id = $2
       ) AS ok`,
      [ownerId, applicantId],
    );
    return rows[0].ok;
  }
}