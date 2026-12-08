// backend/utils/whatsappCloudApi.js
// WhatsApp Cloud API integration — sends template messages directly to
// customers without requiring any manual "click to open chat" step.
//
// Required environment variables (add to your .env file):
//   WHATSAPP_PHONE_NUMBER_ID   -> from Meta App Dashboard > WhatsApp > API Setup
//   WHATSAPP_ACCESS_TOKEN      -> permanent System User token (or temporary for testing)
//   WHATSAPP_API_VERSION       -> optional, defaults to v23.0
//
// Required Meta setup:
//   - A message template named "restock_notification" (Utility category),
//     approved by Meta, with 4 body variables: {{1}} name, {{2}} product,
//     {{3}} code, {{4}} price.

const https = require('https');

const API_VERSION = process.env.WHATSAPP_API_VERSION || 'v23.0';
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const TEMPLATE_NAME = process.env.WHATSAPP_TEMPLATE_NAME || 'restock_notification';
const TEMPLATE_LANG = process.env.WHATSAPP_TEMPLATE_LANG || 'en_US';

/**
 * Normalizes a phone number to E.164-ish digits-only format that the
 * Cloud API expects (no +, no spaces, no leading zeros issues).
 * NOTE: Adjust the country code logic below to match your customer base.
 * Currently assumes Egyptian numbers (+20) when a local 0-prefixed
 * number is provided, since your store's phone numbers look like
 * "01005566757". Change EGYPT_COUNTRY_CODE logic if you serve other countries.
 */
function normalizePhone(rawPhone) {
  if (!rawPhone) return null;

  let digits = rawPhone.toString().replace(/[^\d]/g, '');

  // If it already starts with a country code (e.g. 20...), leave as-is.
  // If it starts with a local trunk prefix "0" (Egyptian mobile format),
  // strip the leading 0 and prepend the country code 20.
  if (digits.startsWith('0')) {
    digits = '20' + digits.substring(1);
  }

  // If somehow it's missing the country code entirely (11 digits, starts with 1),
  // also prepend 20 as a fallback.
  if (digits.length === 10 && digits.startsWith('1')) {
    digits = '20' + digits;
  }

  return digits;
}

/**
 * Sends a "restock_notification" template message directly to a customer
 * via the WhatsApp Cloud API. This actually delivers the message —
 * no manual click-to-send step required.
 *
 * @param {Object} params
 * @param {string} params.phone - Customer's phone number (any format; will be normalized)
 * @param {string} params.customerName
 * @param {string} params.productName
 * @param {string} params.productCode
 * @param {string|number} params.productPrice
 * @returns {Promise<Object>} Meta API response
 */
function sendRestockTemplateMessage({ phone, customerName, productName, productCode, productPrice }) {
  return new Promise((resolve, reject) => {
    if (!PHONE_NUMBER_ID || !ACCESS_TOKEN) {
      return reject(new Error(
        'WhatsApp Cloud API is not configured. Set WHATSAPP_PHONE_NUMBER_ID and WHATSAPP_ACCESS_TOKEN in your .env file.'
      ));
    }

    const toNumber = normalizePhone(phone);
    if (!toNumber) {
      return reject(new Error('Invalid or missing customer phone number'));
    }

    const payload = JSON.stringify({
      messaging_product: 'whatsapp',
      to: toNumber,
      type: 'template',
      template: {
        name: TEMPLATE_NAME,
        language: { code: TEMPLATE_LANG },
        components: [
          {
            type: 'body',
            parameters: [
              { type: 'text', text: String(customerName || 'Customer') },
              { type: 'text', text: String(productName || 'Product') },
              { type: 'text', text: String(productCode || '') },
              { type: 'text', text: `$${productPrice}` }
            ]
          }
        ]
      }
    });

    const options = {
      hostname: 'graph.facebook.com',
      path: `/${API_VERSION}/${PHONE_NUMBER_ID}/messages`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        let parsed;
        try {
          parsed = JSON.parse(data);
        } catch (e) {
          return reject(new Error(`Invalid response from WhatsApp API: ${data}`));
        }

        if (res.statusCode >= 200 && res.statusCode < 300) {
          console.log(`  ✓ WhatsApp Cloud API message sent to ${toNumber} (msg id: ${parsed.messages?.[0]?.id})`);
          resolve(parsed);
        } else {
          const errMsg = parsed.error?.message || `WhatsApp API error (status ${res.statusCode})`;
          console.error(`  ✗ WhatsApp Cloud API error for ${toNumber}:`, parsed.error || data);
          reject(new Error(errMsg));
        }
      });
    });

    req.on('error', (err) => {
      reject(new Error(`WhatsApp API request failed: ${err.message}`));
    });

    req.write(payload);
    req.end();
  });
}

module.exports = {
  sendRestockTemplateMessage,
  normalizePhone
};
