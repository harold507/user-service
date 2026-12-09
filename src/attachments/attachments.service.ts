import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { OfferForbiddenError, OfferNotFoundError } from "../offers/offer.errors.js";
import { OffersRepository } from "../offers/offers.repository.js";
import {
  AttachmentLimitError,
  AttachmentNotFoundError,
  AttachmentTooLargeError,
  MissingFileError,
} from "./attachment.errors.js";
import {
  detectFormat,
  MAX_ATTACHMENTS_PER_OFFER,
  MAX_FILE_BYTES,
  MAX_TOTAL_BYTES,
} from "./attachment.rules.js";
import type { Attachment, UploadedFileLike } from "./attachment.types.js";
import { AttachmentsRepository } from "./attachments.repository.js";

// Les fichiers sont stockés hors de la base : la base ne garde que leurs métadonnées
export const UPLOAD_DIR = join(process.cwd(), "uploads");

// Nom affiché : on garde seulement le nom de fichier, sans chemin ni caractères dangereux
const cleanName = (name: string) =>
  basename(name).replace(/[\\/:*?"<>|]/g, "_").slice(0, 200);

@Injectable()
export class AttachmentsService {
  constructor(
    private readonly attachments: AttachmentsRepository,
    private readonly offers: OffersRepository,
  ) {}

  async upload(offerId: string, userId: string, file: UploadedFileLike | undefined): Promise<Attachment> {
    const offer = await this.offers.findById(offerId);
    if (!offer) throw new OfferNotFoundError();
    if (offer.ownerId !== userId) throw new OfferForbiddenError();
    if (!file) throw new MissingFileError();
    if (file.size > MAX_FILE_BYTES) throw new AttachmentTooLargeError();

    const extension = extname(file.originalname).toLowerCase();
    const format = detectFormat(extension, file.buffer);

    if ((await this.attachments.countByOffer(offerId)) >= MAX_ATTACHMENTS_PER_OFFER) {
      throw new AttachmentLimitError();
    }
    if ((await this.attachments.totalSize(offerId)) + file.size > MAX_TOTAL_BYTES) {
      throw new AttachmentTooLargeError();
    }

    await mkdir(UPLOAD_DIR, { recursive: true });
    const storedName = `${randomUUID()}${extension}`;
    await writeFile(join(UPLOAD_DIR, storedName), file.buffer);

    try {
      return await this.attachments.create({
        offerId,
        originalName: cleanName(file.originalname),
        storedName,
        mime: format.mime,
        size: file.size,
      });
    } catch (error) {
      // Si l'enregistrement échoue, on supprime le fichier pour ne pas laisser de déchet
      await unlink(join(UPLOAD_DIR, storedName)).catch(() => undefined);
      throw error;
    }
  }

  async list(offerId: string): Promise<Attachment[]> {
    const offer = await this.offers.findById(offerId);
    if (!offer) throw new OfferNotFoundError();
    return this.attachments.listByOffer(offerId);
  }

  // Téléchargement : réservé aux utilisateurs connectés (le garde de la route le vérifie)
  async getForDownload(id: string): Promise<{ path: string; name: string; mime: string }> {
    const attachment = await this.attachments.findById(id);
    if (!attachment) throw new AttachmentNotFoundError();
    return {
      path: join(UPLOAD_DIR, attachment.storedName),
      name: attachment.originalName,
      mime: attachment.mime,
    };
  }

  async remove(offerId: string, id: string, userId: string): Promise<void> {
    const offer = await this.offers.findById(offerId);
    if (!offer) throw new OfferNotFoundError();
    if (offer.ownerId !== userId) throw new OfferForbiddenError();

    const attachment = await this.attachments.findById(id);
    if (!attachment || attachment.offerId !== offerId) throw new AttachmentNotFoundError();

    await this.attachments.delete(id);
    await unlink(join(UPLOAD_DIR, attachment.storedName)).catch(() => undefined);
  }
}