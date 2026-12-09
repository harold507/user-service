import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsIn, IsString, Matches, MaxLength, MinLength } from "class-validator";
import { USER_ROLES, type UserRole } from "../user.types.js";

export class CreateUserDto {
  @ApiProperty({ example: "Kone" })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  lastName!: string;

  @ApiProperty({ example: "Awa" })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  firstName!: string;

  @ApiProperty({ example: "+22961234567" })
  @IsString()
  @Matches(/^\+?[0-9]{8,15}$/, { message: "phone must contain 8 to 15 digits" })
  phone!: string;

  @ApiProperty({ example: "awa.kone@example.com" })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ minLength: 8, example: "MotDePasse2026" })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @Matches(/(?=.*[A-Za-z])(?=.*\d)/, { message: "password must contain letters and digits" })
  password!: string;

  @ApiProperty({ enum: USER_ROLES, example: "delegator" })
  @IsIn(USER_ROLES)
  role!: UserRole;
}