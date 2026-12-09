import {
  Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, StreamableFile,
  UploadedFile, UseGuards, UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { createReadStream } from "node:fs";
import { CurrentUser, type AuthenticatedUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { MAX_FILE_BYTES } from "./attachment.rules.js";
import type { Attachment, UploadedFileLike } from "./attachment.types.js";
import { AttachmentsService } from "./attachments.service.js";

// Réponse publique : jamais le nom de stockage interne
const toResponse = (a: Attachment) => ({
  id: a.id,
  offerId: a.offerId,
  name: a.originalName,
  mime: a.mime,
  size: a.size,
  createdAt: a.createdAt,
});

@ApiTags("attachments")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class AttachmentsController {
  constructor(private readonly attachments: AttachmentsService) {}

  // POST /api/v1/offers/:offerId/attachments : envoyer un fichier (champ « file », propriétaire)
  @Post("offers/:offerId/attachments")
  @HttpCode(201)
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(FileInterceptor("file", { limits: { fileSize: MAX_FILE_BYTES, files: 1 } }))
  async upload(
    @Param("offerId", ParseUUIDPipe) offerId: string,
    @UploadedFile() file: UploadedFileLike | undefined,
    @CurrentUser() current: AuthenticatedUser,
  ) {
    return toResponse(await this.attachments.upload(offerId, current.sub, file));
  }

  // GET /api/v1/offers/:offerId/attachments : liste des pièces jointes
  @Get("offers/:offerId/attachments")
  async list(@Param("offerId", ParseUUIDPipe) offerId: string) {
    const items = await this.attachments.list(offerId);
    return items.map(toResponse);
  }

  // GET /api/v1/attachments/:id/download : téléchargement (utilisateur connecté)
  @Get("attachments/:id/download")
  async download(@Param("id", ParseUUIDPipe) id: string) {
    const file = await this.attachments.getForDownload(id);
    return new StreamableFile(createReadStream(file.path), {
      type: file.mime,
      disposition: `attachment; filename="${encodeURIComponent(file.name)}"`,
    });
  }

  // DELETE /api/v1/offers/:offerId/attachments/:id : supprimer (propriétaire)
  @Delete("offers/:offerId/attachments/:id")
  @HttpCode(204)
  async remove(
    @Param("offerId", ParseUUIDPipe) offerId: string,
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() current: AuthenticatedUser,
  ): Promise<void> {
    await this.attachments.remove(offerId, id, current.sub);
  }
}