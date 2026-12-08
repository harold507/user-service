import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize, ArrayMinSize, IsArray, IsInt, IsOptional, IsString, IsUUID,
  Max, MaxLength, Min, MinLength, ValidateNested,
} from "class-validator";

export class CvExperienceDto {
  @ApiProperty({ example: "Designer chez Agence X" })
  @IsString()
  @MinLength(1)
  @MaxLength(150)
  name!: string;

  @ApiProperty({ example: 1, minimum: 1, maximum: 12 })
  @IsInt()
  @Min(1)
  @Max(12)
  startMonth!: number;

  @ApiProperty({ example: 2022 })
  @IsInt()
  @Min(1950)
  @Max(2100)
  startYear!: number;

  @ApiProperty({ required: false, nullable: true, example: 6 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(12)
  endMonth?: number | null;

  @ApiProperty({ required: false, nullable: true, example: 2024 })
  @IsOptional()
  @IsInt()
  @Min(1950)
  @Max(2100)
  endYear?: number | null;

  @ApiProperty({ required: false, example: "Création de logos et chartes" })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  activity?: string;
}

export class CvSkillDto {
  @ApiProperty({ example: "uuid-de-la-competence" })
  @IsUUID()
  skillId!: string;

  @ApiProperty({ required: false, example: "Création de logos pour PME" })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  context?: string;
}

export class CvDto {
  @ApiProperty({ example: "Designer graphique" })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  jobTitle!: string;

  @ApiProperty({ required: false, maxLength: 2000 })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  biography?: string;

  @ApiProperty({ type: [CvExperienceDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => CvExperienceDto)
  experiences!: CvExperienceDto[];

  @ApiProperty({ type: [CvSkillDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => CvSkillDto)
  skills!: CvSkillDto[];
}