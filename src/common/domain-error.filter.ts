import { ArgumentsHost, Catch, ExceptionFilter } from "@nestjs/common";
import type { Request, Response } from "express";
import { DomainError } from "./domain-error.js";

const statusByCode: Record<string, number> = {
  EMAIL_ALREADY_USED: 409,
  INVALID_CREDENTIALS: 401,
  USER_NOT_FOUND: 404,
  OFFER_NOT_FOUND: 404,
  OFFER_FORBIDDEN: 403,
  OFFER_NOT_OPEN: 409,
  ALREADY_APPLIED: 409,
  CANNOT_APPLY_TO_OWN_OFFER: 403,
  APPLICATION_NOT_FOUND: 404,
  APPLICATION_NOT_PENDING: 409,
  JOB_PROFILE_LIMIT: 409,
  JOB_PROFILE_DUPLICATE: 409,
  JOB_PROFILE_NOT_FOUND: 404,
  INVALID_EXPERIENCE_DATES: 400,
  UNKNOWN_SKILL: 400,
  DUPLICATE_CV_SKILL: 400,
};

@Catch(DomainError)
export class DomainErrorFilter implements ExceptionFilter {
  catch(error: DomainError, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const request = http.getRequest<Request>();
    const status = statusByCode[error.code] ?? 400;
    response.status(status).json({
      type: `https://taskd.example/errors/${error.code.toLowerCase().replaceAll("_", "-")}`,
      title: error.message,
      status,
      instance: request.url,
    });
  }
}