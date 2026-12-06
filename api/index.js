// Vercel serverless entry point. vercel.json routes every request here.
// Runs the compiled app from dist/ (built by `npm run build` during the Vercel build), with the same
// middleware as src/main.ts via configureApp. The Nest app is created once per function instance and reused.
require('reflect-metadata');
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/app.module');
const { configureApp } = require('../dist/bootstrap');

let server;

async function getServer() {
  if (!server) {
    server = (async () => {
      const app = await NestFactory.create(AppModule, { bufferLogs: false });
      configureApp(app);
      await app.init();
      return app.getHttpAdapter().getInstance();
    })().catch((err) => {
      server = undefined; // let the next request retry instead of caching the failure
      throw err;
    });
  }
  return server;
}

module.exports = async (req, res) => {
  const handler = await getServer();
  return handler(req, res);
};
