import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Put, UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CvDto } from "./forms/cv.dto.js";
import { JobProfileDto } from "./forms/job-profile.dto.js";
import { ProfileService } from "./profile.service.js";

@ApiTags("profile")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("me")
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  // GET /api/v1/me/profile : profils métier et CV
  @Get("profile")
  get(@CurrentUser() current: AuthenticatedUser) {
    return this.profile.getMyProfile(current.sub);
  }

  // POST /api/v1/me/job-profiles : ajouter un profil métier
  @Post("job-profiles")
  @HttpCode(201)
  addJobProfile(@Body() dto: JobProfileDto, @CurrentUser() current: AuthenticatedUser) {
    return this.profile.addJobProfile(current.sub, dto.title);
  }

  // PATCH /api/v1/me/job-profiles/:id : modifier un profil métier
  @Patch("job-profiles/:id")
  renameJobProfile(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: JobProfileDto,
    @CurrentUser() current: AuthenticatedUser,
  ) {
    return this.profile.renameJobProfile(current.sub, id, dto.title);
  }

  // DELETE /api/v1/me/job-profiles/:id : supprimer un profil métier
  @Delete("job-profiles/:id")
  @HttpCode(204)
  async deleteJobProfile(@Param("id", ParseUUIDPipe) id: string, @CurrentUser() current: AuthenticatedUser) {
    await this.profile.deleteJobProfile(current.sub, id);
  }

  // PUT /api/v1/me/cv : enregistrer tout le CV (remplacement complet)
  @Put("cv")
  @HttpCode(200)
  saveCv(@Body() dto: CvDto, @CurrentUser() current: AuthenticatedUser) {
    return this.profile.saveCv(current.sub, dto);
  }
}

@ApiTags("skills")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("skills")
export class SkillsController {
  constructor(private readonly profile: ProfileService) {}

  // GET /api/v1/skills : référentiel des compétences actives
  @Get()
  list() {
    return this.profile.listSkills();
  }
}