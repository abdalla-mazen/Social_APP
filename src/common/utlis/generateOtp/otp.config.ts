export const OTP_CONFIG = {
  OTP_TTL: 600,       // OTP expires after 10 minutes
  COOLDOWN: 30,       // Wait 30 seconds between requests
  MAX_TRIALS: 3,      // Maximum OTP sending requests
  MAX_ATTEMPTS: 5,    // Maximum wrong OTP attempts
  BAN_DURATION: 600,  // Ban for 10 minutes
};