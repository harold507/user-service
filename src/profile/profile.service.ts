import { Injectable } from "@nestjs/common";
import { CvDto, CvExperienceDto } from "./forms/cv.dto.js";
import {
  DuplicateCvSkillError,
  InvalidExperienceDatesError,
  JobProfileLimitError,
  UnknownSkillError,
} from "./profile.errors.js";
import { CvInput, ProfileRepository } from "./profile.repository.js";
import { Cv, CvExperience, JobProfile, ProfileView, Skill } from "./profile.types.js";

const MAX_JOB_PROFILES = 5;

// Convertit une date (année, mois) en nombre de mois, pour comparer facilement
const toMonthIndex = (year: number, month: number) => year * 12 + (month - 1);

function normalizeExperience(e: CvExperienceDto): CvExperience {
  const now = new Date();
  const today = toMonthIndex(now.getFullYear(), now.getMonth() + 1);
  const start = toMonthIndex(e.startYear, e.startMonth);

  const hasEnd = e.endMonth != null || e.endYear != null;
  // Une fin doit donner à la fois le mois et l'année
  if (hasEnd && (e.endMonth == null || e.endYear == null)) throw new InvalidExperienceDatesError();

  if (start > today) throw new InvalidExperienceDatesError();
  if (hasEnd) {
    const end = toMonthIndex(e.endYear!, e.endMonth!);
    if (end < start || end > today) throw new InvalidExperienceDatesError();
  }

  return {
    name: e.name.trim(),
    startMonth: e.startMonth,
    startYear: e.startYear,
    endMonth: hasEnd ? e.endMonth! : null,
    endYear: hasEnd ? e.endYear! : null,
    activity: (e.activity ?? "").trim(),
  };
}

@Injectable()
export class ProfileService {
  constructor(private readonly repo: ProfileRepository) {}

  listSkills(): Promise<Skill[]> {
    return this.repo.listSkills();
  }

  async getMyProfile(userId: string): Promise<ProfileView> {
    const [jobProfiles, cv] = await Promise.all([
      this.repo.listJobProfiles(userId),
      this.repo.findCv(userId),
    ]);
    return { jobProfiles, cv };
  }

  async addJobProfile(userId: string, title: string): Promise<JobProfile> {
    const count = await this.repo.countJobProfiles(userId);
    if (count >= MAX_JOB_PROFILES) throw new JobProfileLimitError();
    return this.repo.addJobProfile(userId, title.trim());
  }

  renameJobProfile(userId: string, id: string, title: string): Promise<JobProfile> {
    return this.repo.renameJobProfile(id, userId, title.trim());
  }

  deleteJobProfile(userId: string, id: string): Promise<void> {
    return this.repo.deleteJobProfile(id, userId);
  }

  async saveCv(userId: string, dto: CvDto): Promise<Cv> {
    const skillIds = dto.skills.map((s) => s.skillId);
    if (new Set(skillIds).size !== skillIds.length) throw new DuplicateCvSkillError();
    if ((await this.repo.countActiveSkills(skillIds)) !== skillIds.length) throw new UnknownSkillError();

    const input: CvInput = {
      jobTitle: dto.jobTitle.trim(),
      biography: (dto.biography ?? "").trim(),
      experiences: dto.experiences.map(normalizeExperience),
      skills: dto.skills.map((s) => ({ skillId: s.skillId, context: (s.context ?? "").trim() })),
    };
    await this.repo.saveCv(userId, input);
    return (await this.repo.findCv(userId))!;
  }
}