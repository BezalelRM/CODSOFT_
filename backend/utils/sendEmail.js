/**
 * Mock Email Service
 * ─────────────────────────────────────────────────────────────
 * Does NOT use SMTP or any external mail provider.
 * EMAIL_MODE=log   → prints formatted email to terminal console
 * EMAIL_MODE=file  → saves email as .html file in /emails/ folder
 *
 * Perfect for development and demos without needing any mail config.
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config();

const MODE = process.env.EMAIL_MODE || 'log';

// Ensure emails directory exists for file mode
const EMAILS_DIR = path.join(__dirname, '..', 'emails');
if (MODE === 'file' && !fs.existsSync(EMAILS_DIR)) {
  fs.mkdirSync(EMAILS_DIR, { recursive: true });
}

/**
 * @param {Object} options
 * @param {string} options.to       - Recipient email address
 * @param {string} options.subject  - Email subject
 * @param {string} options.html     - Email body (HTML string)
 * @returns {Promise<Object>}       - Mock result object
 */
const sendEmail = async ({ to, subject, html }) => {
  const timestamp = new Date().toISOString();
  const msgId = `mock-${Date.now()}`;

  if (MODE === 'file') {
    // ── Save as HTML file ──────────────────────────────────
    const safeName = subject.replace(/[^a-z0-9]/gi, '_').substring(0, 40);
    const fileName = `${Date.now()}_${safeName}.html`;
    const filePath = path.join(EMAILS_DIR, fileName);

    const fileContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5; }
    .envelope { background: white; max-width: 700px; margin: 0 auto; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .meta { background: #1e3a5f; color: white; padding: 16px 24px; font-size: 13px; }
    .meta p { margin: 4px 0; }
    .meta strong { opacity: 0.75; display: inline-block; width: 80px; }
    .body { padding: 24px; }
  </style>
</head>
<body>
  <div class="envelope">
    <div class="meta">
      <p><strong>To:</strong> ${to}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Sent:</strong> ${timestamp}</p>
      <p><strong>ID:</strong> ${msgId}</p>
    </div>
    <div class="body">${html}</div>
  </div>
</body>
</html>`;

    fs.writeFileSync(filePath, fileContent, 'utf8');

    console.log(`\n📧 [MOCK EMAIL → FILE]`);
    console.log(`   To:      ${to}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Saved:   emails/${fileName}\n`);

  } else {
    // ── Log to console ─────────────────────────────────────
    const separator = '─'.repeat(60);
    console.log(`\n${separator}`);
    console.log(`📧  MOCK EMAIL  [${timestamp}]`);
    console.log(separator);
    console.log(`  To:      ${to}`);
    console.log(`  Subject: ${subject}`);
    console.log(`  ID:      ${msgId}`);
    console.log(separator);
    // Strip HTML tags for console readability
    const plainText = html.replace(/<[^>]+>/g, '').replace(/\s{2,}/g, ' ').trim();
    console.log(`  Body:    ${plainText.substring(0, 300)}${plainText.length > 300 ? '...' : ''}`);
    console.log(`${separator}\n`);
  }

  return { messageId: msgId, accepted: [to], rejected: [], mode: MODE };
};

module.exports = sendEmail;
