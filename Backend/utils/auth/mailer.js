const nodemailer = require("nodemailer");

function parseSender(rawFrom) {
  const match = rawFrom.match(/^(.*)<([^>]+)>$/);
  if (match) {
    return {
      name: match[1].trim().replace(/^"|"$/g, "") || "HireNFix",
      email: match[2].trim(),
    };
  }
  return { name: "HireNFix", email: rawFrom.trim() };
}

async function sendViaBrevo({ to, subject, html, from }) {
  const sender = parseSender(from);
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender,
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo API error (${res.status}): ${body}`);
  }
}

async function sendViaResend({ to, subject, html, from }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API error (${res.status}): ${body}`);
  }
}

async function sendViaSmtp({ to, subject, html, from }) {
  const transportConfig = process.env.SMTP_HOST
    ? {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      }
    : {
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      };

  const transporter = nodemailer.createTransport(transportConfig);

  try {
    await transporter.sendMail({ from, to, subject, html });
  } catch (err) {
    const isTimeout =
      err?.code === "ETIMEDOUT" ||
      /connection timeout/i.test(err?.message || "");
    if (isTimeout && process.env.RENDER) {
      throw new Error(
        "SMTP connection timed out because Render free web services block outbound SMTP ports (25, 465, 587). Add BREVO_API_KEY or RESEND_API_KEY in Render Environment Variables to send emails over HTTPS."
      );
    }
    throw err;
  }
}

async function sendEmail({ to, subject, html }) {
  if (process.env.BREVO_API_KEY) {
    const fromEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER;
    if (!fromEmail) {
      throw new Error("EMAIL_FROM or EMAIL_USER must be set to send via Brevo.");
    }
    return await sendViaBrevo({ to, subject, html, from: fromEmail });
  }

  if (process.env.RESEND_API_KEY) {
    const from = process.env.EMAIL_FROM || "HireNFix <onboarding@resend.dev>";
    return await sendViaResend({ to, subject, html, from });
  }

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error(
      "Email service is not configured. Set BREVO_API_KEY / RESEND_API_KEY (recommended on Render free tier) or EMAIL_USER & EMAIL_PASS."
    );
  }

  const from = process.env.EMAIL_FROM || `"HireNFix" <${process.env.EMAIL_USER}>`;
  return await sendViaSmtp({ to, subject, html, from });
}

module.exports = { sendEmail };
