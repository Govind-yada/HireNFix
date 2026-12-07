function getCookieOptions(req) {
  const isProd = (process.env.NODE_ENV || "development") === "production";
  const origin = req?.get?.("origin");
  const host = req?.get?.("host");
  const isCrossOrigin = Boolean(
    origin && host && !origin.includes(host)
  );

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd && isCrossOrigin ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

module.exports = { getCookieOptions };
