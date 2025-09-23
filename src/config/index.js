import dotenv from 'dotenv';
dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 4008,
  dbUrl: `postgresql://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}/${process.env.DB_NAME}`,
  jwtSecret: process.env.JWT_SECRET,
  otpTtlSec: parseInt(process.env.OTP_TTL_SECONDS || '300', 10),
  uploadMaxBytes: (parseInt(process.env.UPLOAD_MAX_SIZE_MB || '5', 10)) * 1024 * 1024,
  allowedUploadMime: (process.env.ALLOWED_UPLOAD_MIME || '').split(','),
  smsApiKey: process.env.SMS_GATEWAY_API_KEY,
  emailFrom: process.env.EMAIL_FROM,
  notification_ip: process.env.NOTIFICATION_IP,
  document_ip: process.env.DOCUMENT_IP,
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '1025', 10),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  nimc: {
    baseUrl: process.env.NIMC_BASE_URL,
    apiKey: process.env.NIMC_API_KEY,
    clientId: process.env.NIMC_CLIENT_ID,
    clientSecret: process.env.NIMC_CLIENT_SECRET,
    loginBody: process.env.NIMC_LOGIN_BODY ? JSON.parse(process.env.NIMC_LOGIN_BODY) : null,
    tokenTtlSec: parseInt(process.env.NIMC_TOKEN_TTL_SECONDS || '900', 10),
  },
  cac: {
    baseUrl: process.env.CAC_BASE_URL,
    apiKey: process.env.CAC_API_KEY,
    timeoutMs: 15000,
  },
};