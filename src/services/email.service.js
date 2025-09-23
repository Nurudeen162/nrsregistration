import { config } from '../config/index.js';

export async function sendTinEmail(to, subject, template_id, data) {
  console.log(data)
  try {
    const payload = {
      to: [to],
      subject: subject,
      template_id, // adjust if your TIN has a different template
      data
    };
    console.log(payload)
    const response = await fetch(`${config.notification_ip}/send/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.SMS_API_KEY}` // if your API requires authentication
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to send email: ${response.status} ${errorText}`);
    }

    console.log(`✅ Email sent successfully to ${to}`);
    return true;
  } catch (err) {
    console.error("❌ Error sending email:", err.message);
    throw err;
  }
}