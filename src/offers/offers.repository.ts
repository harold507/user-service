import { Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";
import { PG_POOL } from "../database/database.module.js";
import { Offer, OfferStatus } from "./offer.types.js";

type OfferRow = {
  id: string;
  owner_id: string;
  title: string;
  description: string;
  status: string;
  created_at: Date;
  updated_at: Date;
};

const COLUMNS = "id, owner_id, title, description, status, created_at, updated_at";

function toOffer(row: OfferRow): Offer {
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    description: row.description,
    status: row.status as OfferStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

@Injectable()
export class OffersRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async create(input: { ownerId: string; title: string; description: string }): Promise<Offer> {
    const { rows } = await this.pool.query<OfferRow>(
      `INSERT INTO offer.offers (owner_id, title, description)
       VALUES ($1, $2, $3)
       RETURNING ${COLUMNS}`,
      [input.ownerId, input.title, input.description],
    );
    return toOffer(rows[0]!);
  }

  async list(): Promise<Offer[]> {
    const { rows } = await this.pool.query<OfferRow>(
      `SELECT ${COLUMNS} FROM offer.offers ORDER BY created_at DESC`,
    );
    return rows.map(toOffer);
  }

  async findById(id: string): Promise<Offer | null> {
    const { rows } = await this.pool.query<OfferRow>(
      `SELECT ${COLUMNS} FROM offer.offers WHERE id = $1`,
      [id],
    );
    return rows[0] ? toOffer(rows[0]) : null;
  }

  async update(
    id: string,
    patch: { title?: string; description?: string; status?: OfferStatus },
  ): Promise<Offer> {
    // COALESCE garde l'ancienne valeur quand le champ n'est pas envoyé
    const { rows } = await this.pool.query<OfferRow>(
      `UPDATE offer.offers
         SET title = COALESCE($2, title),
             description = COALESCE($3, description),
             status = COALESCE($4, status),
             updated_at = now()
       WHERE id = $1
       RETURNING ${COLUMNS}`,
      [id, patch.title ?? null, patch.description ?? null, patch.status ?? null],
    );
    return toOffer(rows[0]!);
  }

  async delete(id: string): Promise<void> {
    await this.pool.query(`DELETE FROM offer.offers WHERE id = $1`, [id]);
  }
}