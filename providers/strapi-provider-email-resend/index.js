'use strict';

const https = require('https');

const RESEND_HOST = 'api.resend.com';
const RESEND_PATH = '/emails';

/**
 * Format an address or address object ({ email, name }) into an RFC-style string.
 */
function formatAddress(address) {
  if (!address) {
    return undefined;
  }

  if (typeof address === 'string') {
    const trimmed = address.trim();
    return trimmed || undefined;
  }

  if (typeof address === 'object' && address.email) {
    return address.name ? `${address.name} <${address.email}>` : address.email;
  }

  return undefined;
}

/**
 * Normalize a recipient field (string, object, or array) into an array of strings.
 */
function normalizeAddressList(addresses) {
  if (!addresses) {
    return undefined;
  }

  const list = Array.isArray(addresses) ? addresses : [addresses];
  const formatted = list.map(formatAddress).filter(Boolean);
  return formatted.length > 0 ? formatted : undefined;
}

/**
 * Send a JSON POST request to Resend's REST API over HTTPS (port 443).
 */
function postToResend(apiKey, payload) {
  const body = JSON.stringify(payload);

  const requestOptions = {
    hostname: RESEND_HOST,
    port: 443,
    path: RESEND_PATH,
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
      'User-Agent': 'simpsonbay-heritage-strapi/1.0',
    },
  };

  return new Promise((resolve, reject) => {
    const req = https.request(requestOptions, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        let parsed = raw;
        try {
          parsed = raw ? JSON.parse(raw) : {};
        } catch (parseErr) {
          // Keep raw string when response is not JSON.
        }

        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(parsed);
          return;
        }

        const detail =
          parsed && typeof parsed === 'object' && parsed.message
            ? parsed.message
            : raw || `HTTP ${res.statusCode}`;
        const err = new Error(`Resend API error (${res.statusCode}): ${detail}`);
        err.statusCode = res.statusCode;
        err.response = {
          status: res.statusCode,
          body: parsed,
        };
        reject(err);
      });
    });

    req.on('error', (err) => reject(err));
    req.write(body);
    req.end();
  });
}

module.exports = {
  init(providerOptions = {}, settings = {}) {
    const apiKey = providerOptions.apiKey;

    return {
      async send(options = {}) {
        if (!apiKey) {
          throw new Error(
            'Resend API key is not configured. Set RESEND_API_KEY in your environment.'
          );
        }

        const from = formatAddress(options.from || settings.defaultFrom);
        const to = normalizeAddressList(options.to);
        const cc = normalizeAddressList(options.cc);
        const bcc = normalizeAddressList(options.bcc);
        const replyTo = normalizeAddressList(
          options.replyTo || options.reply_to || settings.defaultReplyTo
        );

        const payload = {
          from,
          to,
          subject: options.subject,
        };

        if (cc) payload.cc = cc;
        if (bcc) payload.bcc = bcc;
        if (replyTo) payload.reply_to = replyTo;
        if (options.text) payload.text = options.text;
        if (options.html) payload.html = options.html;
        if (options.attachments) payload.attachments = options.attachments;
        if (options.headers) payload.headers = options.headers;
        if (options.tags) payload.tags = options.tags;

        return postToResend(apiKey, payload);
      },
    };
  },
};

