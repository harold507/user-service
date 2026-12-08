import { DomainError } from "../common/domain-error.js";

export class JobProfileLimitError extends DomainError {
  readonly code = "JOB_PROFILE_LIMIT";
  constructor() {
    super("Vous pouvez déclarer au maximum 5 profils métier.");
  }
}

export class JobProfileDuplicateError extends DomainError {
  readonly code = "JOB_PROFILE_DUPLICATE";
  constructor() {
    super("Ce profil métier existe déjà.");
  }
}

export class JobProfileNotFoundError extends DomainError {
  readonly code = "JOB_PROFILE_NOT_FOUND";
  constructor() {
    super("Profil métier introuvable.");
  }
}

export class InvalidExperienceDatesError extends DomainError {
  readonly code = "INVALID_EXPERIENCE_DATES";
  constructor() {
    super("Dates d'expérience invalides : la fin doit être après le début, et ni l'une ni l'autre dans le futur.");
  }
}

export class UnknownSkillError extends DomainError {
  readonly code = "UNKNOWN_SKILL";
  constructor() {
    super("Une compétence est inconnue ou désactivée.");
  }
}

export class DuplicateCvSkillError extends DomainError {
  readonly code = "DUPLICATE_CV_SKILL";
  constructor() {
    super("Une même compétence ne peut figurer qu'une fois dans le CV.");
  }
}