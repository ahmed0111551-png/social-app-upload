export const env = process.env as Record<string, string>;
for (const k of ['MONGO_URI', 'ACCESS_SECRET', 'REFRESH_SECRET'])
  if (!env[k]) throw new Error(`Missing ${k}`);
