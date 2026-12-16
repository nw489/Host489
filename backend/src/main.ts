import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as session from 'express-session';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ← ГЛАВНОЕ ИСПРАВЛЕНИЕ: доверяем прокси Render,
  // чтобы express-session видел HTTPS и ставил Secure-cookie
  app.set('trust proxy', 1);

  app.enableCors({
    origin: 'https://host489.onrender.com',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cache-Control', 'Pragma'],
  });

  app.use((req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  });

  app.use(
    session({
      name: 'fitplan.sid',
      secret: process.env.SESSION_SECRET || 'development-secret-change-this',
      resave: false,
      saveUninitialized: false,
      proxy: true, // ← тоже полезно: явно говорим express-session про прокси
      cookie: {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`Backend started on port ${port}`);
}
bootstrap();
