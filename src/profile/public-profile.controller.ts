import { Controller, Get, Param, ParseUUIDPipe, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { PublicProfileService } from "./public-profile.service.js";

@ApiTags("profiles")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("profiles")
export class PublicProfileController {
  constructor(private readonly service: PublicProfileService) {}

  // GET /api/v1/profiles/:userId : profil public d'un collaborateur (US-09)
  @Get(":userId")
  get(
    @Param("userId", ParseUUIDPipe) userId: string,
    @CurrentUser() current: AuthenticatedUser,
  ) {
    return this.service.getPublicProfile(current.sub, userId);
  }
}