import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module.js";  
import { configureApp } from "./configure-app.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  if (process.env.NODE_ENV !== "production") {
    const config = new DocumentBuilder().setTitle("user-service").setVersion("1.0").addBearerAuth().build();
    SwaggerModule.setup("api/docs", app, SwaggerModule.createDocument(app, config));
  }

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0'); 
  
}
bootstrap();  