
require('dotenv').config({ path: '.env.local' });
const nodemailer = require('nodemailer');

async function testEmail() {
  console.log('📧 Testing IONOS SMTP Configuration...\n');

  const smtpHost = process.env.SMTP_HOST || 'smtp.ionos.com';
  const smtpPort = parseInt(process.env.SMTP_PORT || '465');
  const smtpSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;
  const smtpUser = process.env.SMTP_USER || 'noreply@usecorefinance.com';
  const smtpPass = process.env.SMTP_PASS || '';
  const smtpFrom = process.env.SMTP_FROM || 'noreply@usecorefinance.com';

  console.log('Configuration:');
  console.log(`  Host: ${smtpHost}`);
  console.log(`  Port: ${smtpPort}`);
  console.log(`  Secure: ${smtpSecure}`);
  console.log(`  User: ${smtpUser}`);
  console.log(`  From: ${smtpFrom}`);
  console.log(`  Password: ${smtpPass ? '***' + smtpPass.slice(-4) : 'NOT SET'}\n`);

  if (!smtpPass) {
    console.error('❌ ERROR: SMTP_PASS is not set in .env.local');
    console.error('   Please add: SMTP_PASS=your_smtp_password_here');
    process.exit(1);
  }

  const recipientEmail = process.argv[2] || 'student@example.com';
  console.log(`Sending test email to: ${recipientEmail}\n`);

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpSecure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  try {
    console.log('🔌 Testing SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection successful!\n');
  } catch (error) {
    console.error('❌ SMTP connection failed:', error.message);
    if (error.code) {
      console.error('   Error code:', error.code);
    }
    process.exit(1);
  }

  const mailOptions = {
    from: smtpFrom,
    to: recipientEmail,
    subject: '✅ Core Finance - Email Test',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
            margin: 0;
            padding: 20px;
            color: #ffffff;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: rgba(15, 23, 42, 0.8);
            border-radius: 16px;
            padding: 32px;
            border: 1px solid rgba(255, 255, 255, 0.1);
          }
          .logo {
            font-size: 48px;
            font-weight: bold;
            background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            text-align: center;
            margin-bottom: 16px;
          }
          .success-badge {
            display: inline-block;
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            text-align: center;
            display: block;
            margin: 0 auto 24px;
            width: fit-content;
          }
          h1 {
            color: #ffffff;
            font-size: 28px;
            text-align: center;
            margin: 0 0 16px 0;
          }
          .message {
            color: #cbd5e1;
            font-size: 16px;
            line-height: 1.6;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">CF</div>
          <div class="success-badge">✅ Email Test Successful</div>
          <h1>Your Email Configuration is Working!</h1>
          <div class="message">
            <p>Congratulations! Your IONOS SMTP email configuration is working correctly.</p>
            <p>This test email confirms that all email features will work properly.</p>
            <p><strong>Test Time:</strong> ${new Date().toLocaleString()}</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Core Finance - Email Test Successful

Congratulations! Your IONOS SMTP email configuration is working correctly.

Test Time: ${new Date().toLocaleString()}

This test email confirms that:
✅ Budget alert emails will work
✅ Password reset emails will work
✅ Email verification will work
✅ All notification emails will work

This is an automated test email from Core Finance.
    `,
  };

  try {
    console.log('📤 Sending test email...');
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully!');
    console.log(`   Message ID: ${result.messageId}`);
    console.log(`   Response: ${result.response}`);
    console.log(`\n📬 Check your inbox at: ${recipientEmail}`);
    console.log('   (Also check spam folder if not in inbox)');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to send email:', error.message);
    if (error.code) {
      console.error('   Error code:', error.code);
    }
    if (error.response) {
      console.error('   SMTP response:', error.response);
    }
    process.exit(1);
  }
}

testEmail().catch(console.error);
