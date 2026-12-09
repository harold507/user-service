export type Attachment = {
  id: string;
  offerId: string;
  originalName: string;
  storedName: string;
  mime: string;
  size: number;
  createdAt: Date;
};

// Fichier reçu d'un formulaire multipart (forme utilisée par le projet)
export type UploadedFileLike = {
  originalname: string;
  size: number;
  buffer: Buffer;
};