import { Injectable } from '@nestjs/common';
import {
  OfferForbiddenError,
  OfferNotFoundError,
} from '../offers/offer.errors.js';
import { OffersRepository } from '../offers/offers.repository.js';
import {
  ApplicationNotFoundError,
  CannotApplyToOwnOfferError,
  OfferNotOpenError,
} from './application.errors.js';
import { Application } from './application.types.js';
import { ApplicationsRepository } from './applications.repository.js';
import { CreateApplicationDto } from './forms/create-application.dto.js';

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly applications: ApplicationsRepository,
    private readonly offers: OffersRepository,
  ) {}

  async apply(
    offerId: string,
    applicantId: string,
    dto: CreateApplicationDto,
  ): Promise<Application> {
    const offer = await this.offers.findById(offerId);
    if (!offer) throw new OfferNotFoundError();
    if (offer.ownerId === applicantId) throw new CannotApplyToOwnOfferError();
    if (offer.status !== 'open') throw new OfferNotOpenError();

    return this.applications.create({
      offerId,
      applicantId,
      message: dto.message?.trim() ?? null,
    });
  }

  // Seul le propriétaire de l'offre voit les candidatures reçues
  async listForOffer(offerId: string, userId: string): Promise<Application[]> {
    const offer = await this.offers.findById(offerId);
    if (!offer) throw new OfferNotFoundError();
    if (offer.ownerId !== userId) throw new OfferForbiddenError();
    return this.applications.listByOffer(offerId);
  }

  // Seul le propriétaire de l'offre peut accepter une candidature
  async accept(
    offerId: string,
    applicationId: string,
    userId: string,
  ): Promise<Application> {
    const offer = await this.offers.findById(offerId);
    if (!offer) throw new OfferNotFoundError();
    if (offer.ownerId !== userId) throw new OfferForbiddenError();

    const application = await this.applications.findById(applicationId);
    if (!application || application.offerId !== offerId)
      throw new ApplicationNotFoundError();

    return this.applications.acceptAndCloseOffer(offerId, applicationId);
  }
}
