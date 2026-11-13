import { createParamDecorator, ExecutionContext } from "@nestjs/common";

export type AuthenticatedUser = { sub: string; email: string };

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  return context.switchToHttp().getRequest().user as AuthenticatedUser;
});