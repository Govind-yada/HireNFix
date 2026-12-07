const User = require("../../models/userModel.js");
const { comparePassword } = require("../../utils/auth/hashpassword.js");
const generateToken = require("../../utils/token/generatewebtoken.js");
const { getCookieOptions } = require("../../utils/auth/cookies.js");

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

const loginHandler = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    email = email.toLowerCase().trim();
    password = password.trim();

    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Invalid email format." });
    }

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        error:
          "Password must be at least 8 characters long, include an uppercase letter, a number, and a special character.",
      });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ error: "Invalid Email or Password" });
    }

    if (!user.isEmailVerified) {
      return res
        .status(403)
        .json({ error: "Please verify your email before logging in." });
    }

    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid Email or Password" });
    }

    const accessToken = generateToken(user, "7d");

    res.cookie("accessToken", accessToken, getCookieOptions(req));

    res.status(200).json({ message: "Login successful", role: user.role });
  } catch (err) {
    console.error("Login Error:", err);
    res
      .status(err.statusCode || 500)
      .json({ error: err.message || "Internal Server Error" });
  }
};

module.exports = loginHandler;
