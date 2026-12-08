import { Module } from "@nestjs/common";
import { OffersController } from "./offers.controller.js";
import { OffersRepository } from "./offers.repository.js";
import { OffersService } from "./offers.service.js";

@Module({
  controllers: [OffersController],
  providers: [OffersService, OffersRepository],
  exports: [OffersRepository],
})
export class OffersModule {}