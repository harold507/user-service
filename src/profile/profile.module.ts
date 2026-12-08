import { Module } from "@nestjs/common";
import { ProfileController, SkillsController } from "./profile.controller.js";
import { ProfileRepository } from "./profile.repository.js";
import { ProfileService } from "./profile.service.js";

@Module({
  controllers: [ProfileController, SkillsController],
  providers: [ProfileService, ProfileRepository],
})
export class ProfileModule {}