require('pg');
const { NestFactory } = require('@nestjs/core');
const { ValidationPipe } = require('@nestjs/common');
const { ExpressAdapter } = require('@nestjs/platform-express');
const { AppModule } = require('../dist/app.module');
const { buildCorsOptions, applyCorsHeaders } = require('../dist/cors.config');
const express = require('express');

let serverPromise = null;

async function bootstrap() {
  if (!serverPromise) {
    serverPromise = (async () => {
      const expressApp = express();
      const app = await NestFactory.create(
        AppModule,
        new ExpressAdapter(expressApp),
        { rawBody: true },
      );
      app.enableCors(buildCorsOptions());
      app.useGlobalPipes(new ValidationPipe({ transform: true }));
      await app.init();
      return expressApp;
    })().catch((err) => {
      serverPromise = null;
      throw err;
    });
  }
  return serverPromise;
}

module.exports = async (req, res) => {
  applyCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    return res.end();
  }

  try {
    const appInstance = await bootstrap();
    return appInstance(req, res);
  } catch (err) {
    console.error('Serverless bootstrap error:', err);
    if (!res.headersSent) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          status: 'paused',
          message: 'Backend service is waking up or temporarily unavailable. Please retry shortly.',
        }),
      );
    }
  }
};
