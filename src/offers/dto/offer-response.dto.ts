import { ApiProperty } from "@nestjs/swagger";
import { Offer, OFFER_STATUSES } from "../offer.types.js";

export class OfferResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() ownerId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() description!: string;
  @ApiProperty({ enum: OFFER_STATUSES }) status!: string;
  @ApiProperty({ nullable: true, type: Number }) budget!: number | null;
  @ApiProperty({ nullable: true, type: String, example: "2027-01-31" }) deadline!: string | null;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;
}

export function toOfferResponse(offer: Offer): OfferResponseDto {
  return {
    id: offer.id,
    ownerId: offer.ownerId,
    title: offer.title,
    description: offer.description,
    status: offer.status,
    budget: offer.budget,
    deadline: offer.deadline,
    createdAt: offer.createdAt,
    updatedAt: offer.updatedAt,
  };
}