import { Injectable } from "@nestjs/common";
import { UserNotFoundError } from "../users/user.errors.js";
import { ProfileRepository } from "./profile.repository.js";
import { PublicProfileRepository } from "./public-profile.repository.js";

@Injectable()
export class PublicProfileService {
  constructor(
    private readonly repo: PublicProfileRepository,
    private readonly profiles: ProfileRepository,
  ) {}

  async getPublicProfile(viewerId: string, userId: string) {
    const user = await this.repo.findIdentity(userId);
    if (!user) throw new UserNotFoundError();

    const [title, completedTasks, cv] = await Promise.all([
      this.repo.findMainTitle(userId),
      this.repo.countCompletedTasks(userId),
      this.profiles.findCv(userId),
    ]);

    // Les coordonnées ne sont visibles que par un délégueur ayant reçu une candidature
    const canSeeContact = viewerId !== userId && (await this.repo.hasApplicationFrom(viewerId, userId));

    return {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      title,
      completedTasks,
      // Les avis (US-36) ne sont pas encore implémentés
      rating: { average: null, count: 0 },
      cv,
      contact: canSeeContact ? { email: user.email, phone: user.phone } : null,
    };
  }
}