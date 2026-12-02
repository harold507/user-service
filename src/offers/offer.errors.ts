import { DomainError } from "../common/domain-error.js";

export class OfferNotFoundError extends DomainError {
  readonly code = "OFFER_NOT_FOUND";
  constructor() {
    super("Offre introuvable.");
  }
}

export class OfferForbiddenError extends DomainError {
  readonly code = "OFFER_FORBIDDEN";
  constructor() {
    super("Vous n'êtes pas le propriétaire de cette offre.");
  }
}