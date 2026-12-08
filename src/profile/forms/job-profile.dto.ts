import { ApiProperty } from "@nestjs/swagger";
import { IsString, Length } from "class-validator";

export class JobProfileDto {
  @ApiProperty({ example: "Designer graphique", minLength: 3, maxLength: 80 })
  @IsString()
  @Length(3, 80)
  title!: string;
}