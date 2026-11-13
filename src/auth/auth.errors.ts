import { DomainError } from "../common/domain-error.js";

// Même message que l'e-mail soit inconnu ou le mot de passe faux :
// on ne révèle pas quels comptes existent.
export class InvalidCredentialsError extends DomainError {
  readonly code = "INVALID_CREDENTIALS";
  constructor() {
    super("E-mail ou mot de passe incorrect.");
  }
}