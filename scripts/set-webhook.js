// Usage: node scripts/set-webhook.js https://your-domain.example
const { loadEnvConfig } = require('@next/env');
loadEnvConfig(process.cwd());

const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_WEBHOOK_SECRET: secret } = process.env;
const site = process.argv[2];
if (!token || !secret || !site) {
  console.error('Need TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and the site URL.');
  process.exit(1);
}

fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: new URL('/api/telegram', site).href, secret_token: secret }),
}).then(async (res) => console.log(await res.json()));
