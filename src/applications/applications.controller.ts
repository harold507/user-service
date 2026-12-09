import {
  Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RoleForbiddenError } from "../users/user.errors.js";
import { ApplicationsService } from "./applications.service.js";
import { CreateApplicationDto } from "./forms/create-application.dto.js";
import { ApplicationResponseDto, toApplicationResponse } from "./forms/application-response.dto.js";

@ApiTags("applications")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("offers/:offerId/applications")
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  // POST /api/v1/offers/:offerId/applications : réservé aux collaborateurs
  @Post()
  @HttpCode(201)
  async apply(
    @Param("offerId", ParseUUIDPipe) offerId: string,
    @Body() dto: CreateApplicationDto,
    @CurrentUser() current: AuthenticatedUser,
  ): Promise<ApplicationResponseDto> {
    if (current.role !== "collaborator") throw new RoleForbiddenError();
    const application = await this.applicationsService.apply(offerId, current.sub, dto);
    return toApplicationResponse(application);
  }

  // GET /api/v1/offers/:offerId/applications : candidatures reçues (propriétaire seulement)
  @Get()
  async list(
    @Param("offerId", ParseUUIDPipe) offerId: string,
    @CurrentUser() current: AuthenticatedUser,
  ): Promise<ApplicationResponseDto[]> {
    const applications = await this.applicationsService.listForOffer(offerId, current.sub);
    return applications.map(toApplicationResponse);
  }

  // POST /api/v1/offers/:offerId/applications/:applicationId/accept : accepter (propriétaire)
  @Post(":applicationId/accept")
  @HttpCode(200)
  async accept(
    @Param("offerId", ParseUUIDPipe) offerId: string,
    @Param("applicationId", ParseUUIDPipe) applicationId: string,
    @CurrentUser() current: AuthenticatedUser,
  ): Promise<ApplicationResponseDto> {
    const application = await this.applicationsService.accept(offerId, applicationId, current.sub);
    return toApplicationResponse(application);
  }
}