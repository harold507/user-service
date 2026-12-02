export const OFFER_STATUSES = ["open", "closed"] as const;
export type OfferStatus = (typeof OFFER_STATUSES)[number];

export type Offer = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  status: OfferStatus;
  createdAt: Date;
  updatedAt: Date;
};
