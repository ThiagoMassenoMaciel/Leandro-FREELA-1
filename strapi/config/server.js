module.exports = ({ env }) => ({
  host: env("HOST", "0.0.0.0"),
  port: env.int("PORT", 1337),
  // endereço público do Strapi (no seu PC continua localhost)
  url: env("PUBLIC_URL", "http://localhost:1337"),
  // Strapi 5: confia nos cabeçalhos X-Forwarded-* do Nginx (sem isso o login do painel falha em HTTPS)
  proxy: { koa: env.bool("IS_PROXIED", false) },
  app: {
    keys: env.array("APP_KEYS"),
  },
  webhooks: {
    populateRelations: env.bool("WEBHOOKS_POPULATE_RELATIONS", false),
  },
});
