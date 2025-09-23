import { OtpToken } from '../db/models/index.js';
import { config } from '../config/index.js';
import axios from 'axios';

function random6() { return Math.floor(100000 + Math.random()*900000).toString(); }

// export async function sendOtp(registrationId, phone) {
//   const code = random6();
//   const expiresAt = new Date(Date.now() + config.otpTtlSec*1000);
//   await OtpToken.create({ registrationId, phone, code, expiresAt });
//   // TODO: integrate SMS gateway here
//   console.log(`[SMS] Sending OTP ${code} to ${phone}`);
//   return true;
// }

export async function sendOtp(registrationId, phone, full_name) {
  const code = random6();
  const expiresAt = new Date(Date.now() + config.otpTtlSec*1000);
  await OtpToken.create({ registrationId, phone, code, expiresAt });

  try {
    // 🔹 Call external SMS API here
    console.log(config.notification_ip)
    const response = await axios.post(`${config.notification_ip}/send/message`, {
      to: phone,
      template_id: "sms-otp", // depends on provider
      data: {
        otp: code,
        full_name,
        expiry_minutes: "10",
        support_url: "https://docroa.com/support"
      }, // depends on provider
    }, {
      headers: {
        "Authorization": `Bearer ${process.env.SMS_API_KEY}`, // if required
        "Content-Type": "application/json"
      }
    });

    console.log("SMS API response:", response.data);
    return true;
  } catch (error) {
    console.error("Failed to send OTP via SMS API:", error);
    return false;
  }
}

export async function verifyOtp(registrationId, code) {
  console.log(code)
  const token = await OtpToken.findOne({ where: { registrationId, code } });
  
  if (!token) return false;
  if (token.consumedAt || token.expiresAt < new Date()) return false;
  token.consumedAt = new Date();
  await token.save();
  return true;
}