import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from "class-validator";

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

  @ApiPropertyOptional({ example: 50000, description: "Budget de la tâche (montant entier)" })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100000000)
  budget?: number;

  @ApiPropertyOptional({ example: "2027-01-31", description: "Date limite au format AAAA-MM-JJ" })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "deadline must be YYYY-MM-DD" })
  deadline?: string;
}  