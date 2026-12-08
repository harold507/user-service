import { Module } from "@nestjs/common";
import { ProfileController, SkillsController } from "./profile.controller.js";
import { ProfileRepository } from "./profile.repository.js";
import { ProfileService } from "./profile.service.js";
import { PublicProfileController } from "./public-profile.controller.js";
import { PublicProfileRepository } from "./public-profile.repository.js";
import { PublicProfileService } from "./public-profile.service.js";

@Module({
  controllers: [ProfileController, SkillsController, PublicProfileController],
  providers: [ProfileService, ProfileRepository, PublicProfileService, PublicProfileRepository],
})
export class ProfileModule {} 