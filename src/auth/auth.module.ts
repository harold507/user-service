import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { UsersModule } from "../users/users.module.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { JwtAuthGuard } from "./jwt-auth.guard.js";

const pem = (value: string) => value.replace(/\\n/g, "\n"); // clés PEM stockées sur une ligne dans .env

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      global: true, // JwtService disponible pour JwtAuthGuard dans tous les modules
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        privateKey: pem(config.getOrThrow<string>("JWT_PRIVATE_KEY")),
        publicKey: pem(config.getOrThrow<string>("JWT_PUBLIC_KEY")),
        signOptions: { algorithm: "RS256", expiresIn: config.getOrThrow<number>("JWT_EXPIRES_IN") },
        verifyOptions: { algorithms: ["RS256"] },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard],
  exports: [JwtAuthGuard],
})
export class AuthModule {}