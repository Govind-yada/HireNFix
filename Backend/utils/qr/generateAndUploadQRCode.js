const QRCode = require("qrcode");
const uploadToCloudinary = require("./cloudinary");

const generateAndUploadQRCode = async (data) => {
  const qrData = typeof data === "object" ? JSON.stringify(data) : data;
  const hasCloudinary =
    Boolean(process.env.CLOUD_NAME) &&
    Boolean(process.env.API_KEY) &&
    Boolean(process.env.API_SECRET);

  if (hasCloudinary) {
    try {
      const buffer = await QRCode.toBuffer(qrData);
      const result = await uploadToCloudinary(buffer, "qr_codes");
      return result.secure_url;
    } catch (err) {
      console.error("QR Cloudinary Upload Error (falling back to data URL):", err.message);
    }
  }

  return await QRCode.toDataURL(qrData);
};

module.exports = generateAndUploadQRCode;
