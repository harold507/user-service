import { Injectable } from "@nestjs/common";
import { OfferForbiddenError, OfferNotFoundError } from "./offer.errors.js";
import { Offer } from "./offer.types.js";
import { OffersRepository } from "./offers.repository.js";
import { CreateOfferDto } from "./dto/create-offer.dto.js";
import { UpdateOfferDto } from "./dto/update-offer.dto.js";

@Injectable()
export class OffersService {
  constructor(private readonly offers: OffersRepository) {}

  create(ownerId: string, dto: CreateOfferDto): Promise<Offer> {
    return this.offers.create({
      ownerId,
      title: dto.title.trim(),
      description: dto.description.trim(),
    });
  }

  list(): Promise<Offer[]> {
    return this.offers.list();
  }

  async getById(id: string): Promise<Offer> {
    const offer = await this.offers.findById(id);
    if (!offer) throw new OfferNotFoundError();
    return offer;
  }

  async update(id: string, userId: string, dto: UpdateOfferDto): Promise<Offer> {
    await this.getOwned(id, userId);
    return this.offers.update(id, {
      title: dto.title?.trim(),
      description: dto.description?.trim(),
      status: dto.status,
    });
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.getOwned(id, userId);
    await this.offers.delete(id);
  }

  // Vérifie que l'offre existe ET appartient à l'utilisateur connecté
  private async getOwned(id: string, userId: string): Promise<Offer> {
    const offer = await this.getById(id);
    if (offer.ownerId !== userId) throw new OfferForbiddenError();
    return offer;
  }
}