export type JobProfile = { id: string; title: string; position: number };

export type Skill = { id: string; name: string; category: string };

export type CvExperience = {
  name: string;
  startMonth: number;
  startYear: number;
  endMonth: number | null;
  endYear: number | null;
  activity: string;
};

export type CvSkill = { skillId: string; name: string; context: string };

export type Cv = {
  jobTitle: string;
  biography: string;
  experiences: CvExperience[];
  skills: CvSkill[];
  updatedAt: Date;
};

export type ProfileView = { jobProfiles: JobProfile[]; cv: Cv | null };