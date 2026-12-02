import { ApiProperty } from "@nestjs/swagger";
import { Offer, OFFER_STATUSES } from "../offer.types.js";

export class OfferResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() ownerId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() description!: string;
  @ApiProperty({ enum: OFFER_STATUSES }) status!: string;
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
    createdAt: offer.createdAt,
    updatedAt: offer.updatedAt,
  };
}