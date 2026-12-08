import { Inject, Injectable } from "@nestjs/common";
import { DatabaseError, Pool } from "pg";
import { PG_POOL } from "../database/database.module.js";
import { JobProfileDuplicateError, JobProfileNotFoundError } from "./profile.errors.js";
import { Cv, CvExperience, CvSkill, JobProfile, Skill } from "./profile.types.js";

export type CvInput = {
  jobTitle: string;
  biography: string;
  experiences: CvExperience[];
  skills: { skillId: string; context: string }[];
};

// 23505 = contrainte UNIQUE violée : le profil existe déjà
function translateDuplicate(error: unknown): unknown {
  if (error instanceof DatabaseError && error.code === "23505") return new JobProfileDuplicateError();
  return error;
}

@Injectable()
export class ProfileRepository {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async listSkills(): Promise<Skill[]> {
    const { rows } = await this.pool.query(
      `SELECT s.id, s.name, c.name AS category
         FROM profile.skills s
         JOIN profile.skill_categories c ON c.id = s.category_id
        WHERE s.active AND c.active
        ORDER BY c.name, s.name`,
    );
    return rows;
  }

  async countActiveSkills(ids: string[]): Promise<number> {
    const { rows } = await this.pool.query(
      `SELECT count(*)::int AS n FROM profile.skills WHERE id = ANY($1::uuid[]) AND active`,
      [ids],
    );
    return rows[0].n;
  }

  async listJobProfiles(userId: string): Promise<JobProfile[]> {
    const { rows } = await this.pool.query(
      `SELECT id, title, position FROM profile.job_profiles WHERE user_id = $1 ORDER BY position`,
      [userId],
    );
    return rows;
  }

  async countJobProfiles(userId: string): Promise<number> {
    const { rows } = await this.pool.query(
      `SELECT count(*)::int AS n FROM profile.job_profiles WHERE user_id = $1`,
      [userId],
    );
    return rows[0].n;
  }

  async addJobProfile(userId: string, title: string): Promise<JobProfile> {
    try {
      const { rows } = await this.pool.query(
        `INSERT INTO profile.job_profiles (user_id, title, position)
         VALUES ($1, $2, (SELECT COALESCE(MAX(position), 0) + 1 FROM profile.job_profiles WHERE user_id = $1))
         RETURNING id, title, position`,
        [userId, title],
      );
      return rows[0];
    } catch (error) {
      throw translateDuplicate(error);
    }
  }

  async renameJobProfile(id: string, userId: string, title: string): Promise<JobProfile> {
    try {
      const { rows } = await this.pool.query(
        `UPDATE profile.job_profiles SET title = $3
          WHERE id = $1 AND user_id = $2
         RETURNING id, title, position`,
        [id, userId, title],
      );
      if (rows.length === 0) throw new JobProfileNotFoundError();
      return rows[0];
    } catch (error) {
      throw translateDuplicate(error);
    }
  }

  async deleteJobProfile(id: string, userId: string): Promise<void> {
    const result = await this.pool.query(
      `DELETE FROM profile.job_profiles WHERE id = $1 AND user_id = $2`,
      [id, userId],
    );
    if (result.rowCount === 0) throw new JobProfileNotFoundError();
  }

  async findCv(userId: string): Promise<Cv | null> {
    const head = await this.pool.query(
      `SELECT job_title, biography, updated_at FROM profile.cvs WHERE user_id = $1`,
      [userId],
    );
    if (head.rows.length === 0) return null;

    // Les expériences : la plus récente d'abord
    const exp = await this.pool.query(
      `SELECT name, start_month, start_year, end_month, end_year, activity
         FROM profile.cv_experiences
        WHERE user_id = $1
        ORDER BY start_year DESC, start_month DESC`,
      [userId],
    );
    const sk = await this.pool.query(
      `SELECT cs.skill_id, s.name, cs.context
         FROM profile.cv_skills cs
         JOIN profile.skills s ON s.id = cs.skill_id
        WHERE cs.user_id = $1
        ORDER BY s.name`,
      [userId],
    );

    const experiences: CvExperience[] = exp.rows.map((r) => ({
      name: r.name,
      startMonth: r.start_month,
      startYear: r.start_year,
      endMonth: r.end_month,
      endYear: r.end_year,
      activity: r.activity,
    }));
    const skills: CvSkill[] = sk.rows.map((r) => ({
      skillId: r.skill_id,
      name: r.name,
      context: r.context,
    }));

    return {
      jobTitle: head.rows[0].job_title,
      biography: head.rows[0].biography,
      experiences,
      skills,
      updatedAt: head.rows[0].updated_at,
    };
  }

  // Remplace tout le CV dans une seule transaction : tout ou rien
  async saveCv(userId: string, input: CvInput): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      await client.query(
        `INSERT INTO profile.cvs (user_id, job_title, biography, updated_at)
         VALUES ($1, $2, $3, now())
         ON CONFLICT (user_id)
         DO UPDATE SET job_title = EXCLUDED.job_title, biography = EXCLUDED.biography, updated_at = now()`,
        [userId, input.jobTitle, input.biography],
      );

      await client.query(`DELETE FROM profile.cv_experiences WHERE user_id = $1`, [userId]);
      for (const e of input.experiences) {
        await client.query(
          `INSERT INTO profile.cv_experiences
             (user_id, name, start_month, start_year, end_month, end_year, activity)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [userId, e.name, e.startMonth, e.startYear, e.endMonth, e.endYear, e.activity],
        );
      }

      await client.query(`DELETE FROM profile.cv_skills WHERE user_id = $1`, [userId]);
      for (const s of input.skills) {
        await client.query(
          `INSERT INTO profile.cv_skills (user_id, skill_id, context) VALUES ($1, $2, $3)`,
          [userId, s.skillId, s.context],
        );
      }

      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
}  