import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";

export class CreateOfferDto {
  @ApiProperty({ example: "Designer graphique pour logo" })
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  title!: string;

  @ApiProperty({ example: "Création d'un logo et de sa charte graphique." })
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description!: string;
} 