import { DomainError } from "../common/domain-error.js";

export class EmailAlreadyUsedError extends DomainError {
  readonly code = "EMAIL_ALREADY_USED";
  constructor() {
    super("Cette adresse e-mail est déjà utilisée.");
  }
}

export class UserNotFoundError extends DomainError {
  readonly code = "USER_NOT_FOUND";
  constructor() {
    super("Utilisateur introuvable.");
  }
}

export class RoleForbiddenError extends DomainError {
  readonly code = "ROLE_FORBIDDEN";
  constructor() {
    super("Cette action est réservée à un autre type de compte.");
  }
}