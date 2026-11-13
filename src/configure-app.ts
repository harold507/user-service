import { INestApplication, ValidationPipe } from "@nestjs/common";
import { DomainErrorFilter } from "./common/domain-error.filter.js";

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix("api/v1");
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new DomainErrorFilter());
}