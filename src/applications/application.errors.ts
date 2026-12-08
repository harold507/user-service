import { DomainError } from '../common/domain-error.js';

export class OfferNotOpenError extends DomainError {
  readonly code = 'OFFER_NOT_OPEN';
  constructor() {
    super("Cette offre n'accepte plus de candidatures.");
  }
}

export class AlreadyAppliedError extends DomainError {
  readonly code = 'ALREADY_APPLIED';
  constructor() {
    super('Vous avez déjà candidaté à cette offre.');
  }
}

export class CannotApplyToOwnOfferError extends DomainError {
  readonly code = 'CANNOT_APPLY_TO_OWN_OFFER';
  constructor() {
    super('Vous ne pouvez pas candidater à votre propre offre.');
  }
}

export class ApplicationNotFoundError extends DomainError {
  readonly code = 'APPLICATION_NOT_FOUND';
  constructor() {
    super('Candidature introuvable.');
  }
}

export class ApplicationNotPendingError extends DomainError {
  readonly code = 'APPLICATION_NOT_PENDING';
  constructor() {
    super('Cette candidature a déjà été traitée.');
  }
}
