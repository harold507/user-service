import { Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";
import { PG_POOL } from "../database/database.module.js";
import { Attachment } from "./attachment.types.js";

type AttachmentRow = {
  id: string;
  offer_id: string;
  original_name: string;
  stored_name: string;
  mime: string;
  size: number;
  created_at: Date;
};

const COLUMNS = "id, offer_id, original_name, stored_name, mime, size, created_at";

function toAttachment(row: AttachmentRow): Attachment {
  return {
    id: row.id,
    offerId: row.offer_id,
    originalName: row.original_name,
    storedName: row.stored_name,
    mime: row.mime,
    size: row.size,
    createdAt: row.created_at,
  };
}

@Injectable()
export class AttachmentsRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async countByOffer(offerId: string): Promise<number> {
    const { rows } = await this.pool.query(
      `SELECT count(*)::int AS n FROM offer.attachments WHERE offer_id = $1`,
      [offerId],
    );
    return rows[0].n;
  }

  async totalSize(offerId: string): Promise<number> {
    const { rows } = await this.pool.query(
      `SELECT COALESCE(SUM(size), 0)::int AS total FROM offer.attachments WHERE offer_id = $1`,
      [offerId],
    );
    return rows[0].total;
  }

  async create(input: {
    offerId: string;
    originalName: string;
    storedName: string;
    mime: string;
    size: number;
  }): Promise<Attachment> {
    const { rows } = await this.pool.query<AttachmentRow>(
      `INSERT INTO offer.attachments (offer_id, original_name, stored_name, mime, size)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${COLUMNS}`,
      [input.offerId, input.originalName, input.storedName, input.mime, input.size],
    );
    return toAttachment(rows[0]!);
  }

  async listByOffer(offerId: string): Promise<Attachment[]> {
    const { rows } = await this.pool.query<AttachmentRow>(
      `SELECT ${COLUMNS} FROM offer.attachments WHERE offer_id = $1 ORDER BY created_at`,
      [offerId],
    );
    return rows.map(toAttachment);
  }

  async findById(id: string): Promise<Attachment | null> {
    const { rows } = await this.pool.query<AttachmentRow>(
      `SELECT ${COLUMNS} FROM offer.attachments WHERE id = $1`,
      [id],
    );
    return rows[0] ? toAttachment(rows[0]) : null;
  }

  async delete(id: string): Promise<void> {
    await this.pool.query(`DELETE FROM offer.attachments WHERE id = $1`, [id]);
  }
}