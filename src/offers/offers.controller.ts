import {
  Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser, type AuthenticatedUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { RoleForbiddenError } from "../users/user.errors.js";
import { CreateOfferDto } from "./dto/create-offer.dto.js";
import { UpdateOfferDto } from "./dto/update-offer.dto.js";
import { OfferResponseDto, toOfferResponse } from "./dto/offer-response.dto.js";
import { OffersService } from "./offers.service.js";

@ApiTags("offers")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("offers")
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  // POST /api/v1/offers : réservé aux délégueurs
  @Post()
  @HttpCode(201)
  async create(
    @Body() dto: CreateOfferDto,
    @CurrentUser() current: AuthenticatedUser,
  ): Promise<OfferResponseDto> {
    if (current.role !== "delegator") throw new RoleForbiddenError();
    return toOfferResponse(await this.offersService.create(current.sub, dto));
  }

  // GET /api/v1/offers
  @Get()
  async list(): Promise<OfferResponseDto[]> {
    const offers = await this.offersService.list();
    return offers.map(toOfferResponse);
  }

  // GET /api/v1/offers/:id
  @Get(":id")
  async getOne(@Param("id", ParseUUIDPipe) id: string): Promise<OfferResponseDto> {
    return toOfferResponse(await this.offersService.getById(id));
  }

  // PATCH /api/v1/offers/:id
  @Patch(":id")
  async update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateOfferDto,
    @CurrentUser() current: AuthenticatedUser,
  ): Promise<OfferResponseDto> {
    return toOfferResponse(await this.offersService.update(id, current.sub, dto));
  }

  // DELETE /api/v1/offers/:id
  @Delete(":id")
  @HttpCode(204)
  async remove(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentUser() current: AuthenticatedUser,
  ): Promise<void> {
    await this.offersService.remove(id, current.sub);
  }
}