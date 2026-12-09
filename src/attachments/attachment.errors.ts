import { DomainError } from "../common/domain-error.js";

export class AttachmentTypeError extends DomainError {
  readonly code = "ATTACHMENT_TYPE_INVALID";
  constructor() {
    super("Format non accepté. Formats autorisés : jpg, png, pdf, docx, ppt, pptx (contenu vérifié).");
  }
}

export class AttachmentTooLargeError extends DomainError {
  readonly code = "ATTACHMENT_TOO_LARGE";
  constructor() {
    super("Taille maximale dépassée (30 Mo par fichier, 100 Mo par tâche).");
  }
}

export class AttachmentLimitError extends DomainError {
  readonly code = "ATTACHMENT_LIMIT";
  constructor() {
    super("Une tâche accepte au maximum 10 pièces jointes.");
  }
}

export class AttachmentNotFoundError extends DomainError {
  readonly code = "ATTACHMENT_NOT_FOUND";
  constructor() {
    super("Pièce jointe introuvable.");
  }
}

export class MissingFileError extends DomainError {
  readonly code = "ATTACHMENT_MISSING";
  constructor() {
    super("Aucun fichier envoyé. Le champ doit s'appeler « file ».");
  }
}