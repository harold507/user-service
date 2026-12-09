import { Injectable } from "@nestjs/common";
import { CreateOfferDto } from "./dto/create-offer.dto.js";
import { UpdateOfferDto } from "./dto/update-offer.dto.js";
import { InvalidDeadlineError, OfferForbiddenError, OfferNotFoundError } from "./offer.errors.js";
import { Offer } from "./offer.types.js";
import { OffersRepository } from "./offers.repository.js";

// Date du jour au format AAAA-MM-JJ, comparable directement aux dates saisies
const today = () => new Date().toISOString().slice(0, 10);

function checkDeadline(deadline: string | undefined): void {
  if (deadline !== undefined && deadline < today()) throw new InvalidDeadlineError();
}

@Injectable()
export class OffersService {
  constructor(private readonly offers: OffersRepository) {}

  create(ownerId: string, dto: CreateOfferDto): Promise<Offer> {
    checkDeadline(dto.deadline);
    return this.offers.create({
      ownerId,
      title: dto.title.trim(),
      description: dto.description.trim(),
      budget: dto.budget ?? null,
      deadline: dto.deadline ?? null,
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
    checkDeadline(dto.deadline);
    return this.offers.update(id, {
      title: dto.title?.trim(),
      description: dto.description?.trim(),
      status: dto.status,
      budget: dto.budget,
      deadline: dto.deadline,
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