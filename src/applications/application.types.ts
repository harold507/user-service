export const APPLICATION_STATUSES = [
  'pending',
  'accepted',
  'rejected',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type Application = {
  id: string;
  offerId: string;
  applicantId: string;
  message: string | null;
  status: ApplicationStatus;
  createdAt: Date;
};
