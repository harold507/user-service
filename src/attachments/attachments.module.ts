import { Module } from "@nestjs/common";
import { OffersModule } from "../offers/offers.module.js";
import { AttachmentsController } from "./attachments.controller.js";
import { AttachmentsRepository } from "./attachments.repository.js";
import { AttachmentsService } from "./attachments.service.js";

@Module({
  imports: [OffersModule],
  controllers: [AttachmentsController],
  providers: [AttachmentsService, AttachmentsRepository],
})
export class AttachmentsModule {}