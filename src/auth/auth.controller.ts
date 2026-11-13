import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import { ApiBadRequestResponse, ApiOkResponse, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { AuthService } from "./auth.service.js";
import { LoginDto, LoginResponseDto } from "./dto/login.dto.js";

@ApiTags("auth")
@Controller("sessions")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /api/v1/sessions : connexion
  @Post()
  @HttpCode(200)
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiBadRequestResponse({ description: "Invalid data" })
  @ApiUnauthorizedResponse({ description: "Invalid email or password" })
  async login(@Body() dto: LoginDto): Promise<LoginResponseDto> {
    const { accessToken, expiresIn } = await this.authService.login(dto.email, dto.password);
    return { accessToken, tokenType: "Bearer", expiresIn };
  }
}