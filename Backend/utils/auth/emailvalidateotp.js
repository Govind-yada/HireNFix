const { sendEmail } = require("./mailer");

const generateOTP = function () {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const sendOTPEmail = async function (toEmail, otp) {
  await sendEmail({
    to: toEmail,
    subject: "Your HireNFix OTP Code",
    html: `
      <h3>Your HireNFix Verification Code</h3>
      <p><strong>${otp}</strong></p>
      <p>This OTP is valid for 15 minutes.</p>
    `,
  });
  console.log(`OTP sent to ${toEmail}`);
};

module.exports = { generateOTP, sendOTPEmail };