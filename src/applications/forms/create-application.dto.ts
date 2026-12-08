import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";

export class CreateApplicationDto {
  @ApiPropertyOptional({ example: "Disponible dès lundi, portfolio joint." })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
} 