import { defineMiddleware } from 'astro:middleware';
import { getSecret } from 'astro:env/server';
import { registerEnvResolver } from './db';

export const onRequest = defineMiddleware((_context, next) => {
  registerEnvResolver((key) => getSecret(key));
  return next();
});
