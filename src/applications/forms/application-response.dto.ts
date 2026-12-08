import { ApiProperty } from "@nestjs/swagger";
import { APPLICATION_STATUSES, Application } from "../application.types.js";  

export class ApplicationResponseDto {    
  @ApiProperty() id!: string;
  @ApiProperty() offerId!: string;
  @ApiProperty() applicantId!: string;
  @ApiProperty({ nullable: true, type: String }) message!: string | null;
  @ApiProperty({ enum: APPLICATION_STATUSES }) status!: string;
  @ApiProperty() createdAt!: Date;
}

export function toApplicationResponse(application: Application): ApplicationResponseDto {
  return {
    id: application.id,
    offerId: application.offerId,
    applicantId: application.applicantId,
    message: application.message,
    status: application.status,
    createdAt: application.createdAt,
  };
}