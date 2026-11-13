import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from "@nestjs/common";
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse,
  ApiOkResponse, ApiTags, ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import type { Response } from "express";
import { CurrentUser, type AuthenticatedUser } from "../auth/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/jwt-auth.guard.js";
import { CreateUserDto } from "./dto/create-user.dto.js";
import { toUserResponse, UserResponseDto } from "./dto/user-response.dto.js";
import { UsersService } from "./users.service.js";

@ApiTags("users")
@Controller("users")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // POST /api/v1/users : création de compte
  @Post()
  @HttpCode(201)
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiBadRequestResponse({ description: "Invalid data" })
  @ApiConflictResponse({ description: "Email already used" })
  async register(
    @Body() dto: CreateUserDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<UserResponseDto> {
    const user = await this.usersService.register(dto);
    res.location(`/api/v1/users/${user.id}`);
    return toUserResponse(user);
  }

  // GET /api/v1/users/me : profil de l'utilisateur connecté
  @Get("me")
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOkResponse({ type: UserResponseDto })
  @ApiUnauthorizedResponse({ description: "Missing or invalid token" })
  async me(@CurrentUser() current: AuthenticatedUser): Promise<UserResponseDto> {
    return toUserResponse(await this.usersService.getById(current.sub));
  }
}