import { AttachmentTypeError } from "./attachment.errors.js";

export const MAX_FILE_BYTES = 30 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 100 * 1024 * 1024;
export const MAX_ATTACHMENTS_PER_OFFER = 10;

export type FileFormat = { mime: string; magics: number[][] };

// Signature (« magic bytes ») : les premiers octets réels du fichier
const FORMATS: Record<string, FileFormat> = {
  ".jpg": { mime: "image/jpeg", magics: [[0xff, 0xd8, 0xff]] },
  ".jpeg": { mime: "image/jpeg", magics: [[0xff, 0xd8, 0xff]] },
  ".png": { mime: "image/png", magics: [[0x89, 0x50, 0x4e, 0x47]] },
  ".pdf": { mime: "application/pdf", magics: [[0x25, 0x50, 0x44, 0x46]] },
  ".docx": {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    magics: [[0x50, 0x4b, 0x03, 0x04]],
  },
  ".pptx": {
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    magics: [[0x50, 0x4b, 0x03, 0x04]],
  },
  ".ppt": { mime: "application/vnd.ms-powerpoint", magics: [[0xd0, 0xcf, 0x11, 0xe0]] },
};

// Vérifie l'extension ET le contenu réel : un fichier renommé en .pdf est refusé
export function detectFormat(extension: string, content: Buffer): FileFormat {
  const format = FORMATS[extension];
  if (!format) throw new AttachmentTypeError();
  const matches = format.magics.some((magic) => magic.every((byte, i) => content[i] === byte));
  if (!matches) throw new AttachmentTypeError();
  return format;
}