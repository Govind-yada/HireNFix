const crypto = require("crypto");
const ExpressError = require("../../utils/error/expresserror.js");
const nodemailer = require("nodemailer");
const User = require("../../models/userModel.js");

const forgetHandler = async (req, res) => {
  try {
    let { email } = req.body;

    if (!email) {
      throw new ExpressError(400, "Email is required");
    }

    email = email.toLowerCase().trim();

    const user = await User.findOne({ email });
    if (!user) {
      throw new ExpressError(404, "User not found");
    }

    if (!user.isEmailVerified) {
      throw new ExpressError(
        400,
        "Please verify your email to reset password!"
      );
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new ExpressError(
        503,
        "Email service is not configured (EMAIL_USER / EMAIL_PASS missing)."
      );
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
    await user.save();

    const frontendBase = (
      process.env.FRONT_END_URL ||
      process.env.RENDER_EXTERNAL_URL ||
      `${req.protocol}://${req.get("host")}`
    )
      .split(",")[0]
      .trim()
      .replace(/\/+$/, "");

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"HireNFix" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "HireNFix Password Reset",
      html: `
        <p>Click 
          <a href="${frontendBase}/reset-password/${resetToken}">
            here
          </a> 
        to reset your password. This link expires in 15 minutes.</p>
      `,
    };

    await transporter.sendMail(mailOptions);

    return res.status(200).json({
      message: "Reset link sent to email",
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      success: false,
      error: err.message || "Failed to send reset email",
    });
  }
};

module.exports = forgetHandler;
