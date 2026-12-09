import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min, MinLength } from "class-validator";
import { OFFER_STATUSES, type OfferStatus } from "../offer.types.js";

export class UpdateOfferDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional({ enum: OFFER_STATUSES })
  @IsOptional()
  @IsIn(OFFER_STATUSES)
  status?: OfferStatus;

  @ApiPropertyOptional({ example: 60000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100000000)
  budget?: number;

  @ApiPropertyOptional({ example: "2027-02-28" })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "deadline must be YYYY-MM-DD" })
  deadline?: string;
}