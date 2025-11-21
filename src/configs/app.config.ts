export const appConfig = () => ({
  app: {
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    sessionSecret: process.env.SESSION_SECRET || 'change-me',
    clientAppUrl: process.env.CLIENT_APP_URL || 'http://localhost:4000',
  },
});
