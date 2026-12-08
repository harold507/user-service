import { Inject, Injectable } from '@nestjs/common';
import { DatabaseError, Pool } from 'pg';
import { PG_POOL } from '../database/database.module.js';
import {
  AlreadyAppliedError,
  ApplicationNotPendingError,
} from './application.errors.js';
import { Application, ApplicationStatus } from './application.types.js';

type ApplicationRow = {
  id: string;
  offer_id: string;
  applicant_id: string;
  message: string | null;
  status: string;
  created_at: Date;
};

const COLUMNS = 'id, offer_id, applicant_id, message, status, created_at';

function toApplication(row: ApplicationRow): Application {
  return {
    id: row.id,
    offerId: row.offer_id,
    applicantId: row.applicant_id,
    message: row.message,
    status: row.status as ApplicationStatus,
    createdAt: row.created_at,
  };
}

@Injectable()
export class ApplicationsRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async create(input: {
    offerId: string;
    applicantId: string;
    message: string | null;
  }): Promise<Application> {
    try {
      const { rows } = await this.pool.query<ApplicationRow>(
        `INSERT INTO offer.applications (offer_id, applicant_id, message)
         VALUES ($1, $2, $3)
         RETURNING ${COLUMNS}`,
        [input.offerId, input.applicantId, input.message],
      );
      return toApplication(rows[0]!);
    } catch (error) {
      // 23505 = contrainte UNIQUE violée : déjà candidaté
      if (error instanceof DatabaseError && error.code === '23505')
        throw new AlreadyAppliedError();
      throw error;
    }
  }

  async listByOffer(offerId: string): Promise<Application[]> {
    const { rows } = await this.pool.query<ApplicationRow>(
      `SELECT ${COLUMNS} FROM offer.applications WHERE offer_id = $1 ORDER BY created_at DESC`,
      [offerId],
    );
    return rows.map(toApplication);
  }

  async findById(id: string): Promise<Application | null> {
    const { rows } = await this.pool.query<ApplicationRow>(
      `SELECT ${COLUMNS} FROM offer.applications WHERE id = $1`,
      [id],
    );
    return rows[0] ? toApplication(rows[0]) : null;
  }

  // Accepte une candidature, rejette les autres et ferme l'offre : tout ou rien
  async acceptAndCloseOffer(
    offerId: string,
    applicationId: string,
  ): Promise<Application> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Ne réussit que si la candidature est encore en attente
      const { rows } = await client.query<ApplicationRow>(
        `UPDATE offer.applications
            SET status = 'accepted'
          WHERE id = $1 AND offer_id = $2 AND status = 'pending'
         RETURNING ${COLUMNS}`,
        [applicationId, offerId],
      );
      if (rows.length === 0) throw new ApplicationNotPendingError();

      await client.query(
        `UPDATE offer.applications
            SET status = 'rejected'
          WHERE offer_id = $1 AND id <> $2 AND status = 'pending'`,
        [offerId, applicationId],
      );

      await client.query(
        `UPDATE offer.offers SET status = 'closed', updated_at = now() WHERE id = $1`,
        [offerId],
      );

      await client.query('COMMIT');
      return toApplication(rows[0]!);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
