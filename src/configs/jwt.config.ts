export const jwtConfig = () => ({
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-here',
    // Access token lifetime (short-lived)
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    // Optional separate secret for refresh tokens, falls back to JWT_SECRET
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    // Refresh token lifetime (longer-lived)
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
});
