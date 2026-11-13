import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

export class LoginDto {
  @ApiProperty({ example: "awa.kone@example.com" })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: "MotDePasse2026" })
  @IsString()
  @MinLength(1)
  @MaxLength(128)
  password!: string;
}

export class LoginResponseDto {
  @ApiProperty() accessToken!: string;
  @ApiProperty({ example: "Bearer" }) tokenType!: "Bearer";
  @ApiProperty({ description: "Durée de validité en secondes", example: 900 }) expiresIn!: number;
}