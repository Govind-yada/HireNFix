const checkoutNodeJssdk = require("@paypal/checkout-server-sdk");

let cachedClient = null;

function getPayPalClient() {
  if (cachedClient) return cachedClient;

  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("PayPal credentials (PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET) are not configured.");
  }

  const isLive = process.env.PAYPAL_MODE === "live";
  const environment = isLive
    ? new checkoutNodeJssdk.core.LiveEnvironment(clientId, clientSecret)
    : new checkoutNodeJssdk.core.SandboxEnvironment(clientId, clientSecret);

  cachedClient = new checkoutNodeJssdk.core.PayPalHttpClient(environment);
  return cachedClient;
}

module.exports = {
  execute: (request) => getPayPalClient().execute(request),
};