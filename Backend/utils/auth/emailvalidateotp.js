const nodemailer = require("nodemailer");

const generateOTP = function () {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTPEmail = async function (toEmail, otp) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email service is not configured (EMAIL_USER / EMAIL_PASS missing).");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"HireNFix" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Your HireNFix OTP Code",
    html: `
      <h3>Your HireNFix Verification Code</h3>
      <p><strong>${otp}</strong></p>
      <p>This OTP is valid for 15 minutes.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
  console.log(`OTP sent to ${toEmail}`);
};

module.exports = { generateOTP, sendOTPEmail };