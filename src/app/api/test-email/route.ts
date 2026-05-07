import { NextRequest, NextResponse } from 'next/server';
import { customEmailService } from '@/lib/custom-email';
import { createServerSupabaseClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  const supabase = createServerSupabaseClient(authHeader);
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  if (process.env.NODE_ENV === 'production' && user.email !== process.env.ADMIN_EMAIL) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { to } = body;

    if (!to) {
      return NextResponse.json(
        { success: false, error: 'Email address (to) is required' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(to)) {
      return NextResponse.json(
        { success: false, error: 'Invalid email address format' },
        { status: 400 }
      );
    }

    const subject = '✅ Core Finance - Email Test';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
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
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          }
          .header {
            text-align: center;
            margin-bottom: 32px;
          }
          .logo {
            font-size: 48px;
            font-weight: bold;
            background: linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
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
            margin-bottom: 24px;
          }
          h1 {
            color: #ffffff;
            font-size: 28px;
            margin: 0 0 16px 0;
            font-weight: 700;
          }
          .message {
            color: #cbd5e1;
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 24px;
          }
          .details {
            background: rgba(30, 41, 59, 0.5);
            border-radius: 12px;
            padding: 20px;
            margin: 24px 0;
            border: 1px solid rgba(255, 255, 255, 0.1);
          }
          .detail-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          }
          .detail-row:last-child {
            border-bottom: none;
          }
          .label {
            color: #94a3b8;
            font-weight: 500;
          }
          .value {
            color: #ffffff;
            font-weight: 600;
          }
          .footer {
            text-align: center;
            margin-top: 32px;
            padding-top: 24px;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            color: #64748b;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">CF</div>
            <div class="success-badge">✅ Email Test Successful</div>
            <h1>Your Email Configuration is Working!</h1>
          </div>
          
          <div class="message">
            <p>Congratulations! Your IONOS SMTP email configuration is working correctly.</p>
            <p>This test email confirms that:</p>
          </div>

          <div class="details">
            <div class="detail-row">
              <span class="label">SMTP Provider:</span>
              <span class="value">IONOS</span>
            </div>
            <div class="detail-row">
              <span class="label">SMTP Host:</span>
              <span class="value">smtp.ionos.com</span>
            </div>
            <div class="detail-row">
              <span class="label">From Address:</span>
              <span class="value">noreply@usecorefinance.com</span>
            </div>
            <div class="detail-row">
              <span class="label">Test Time:</span>
              <span class="value">${new Date().toLocaleString()}</span>
            </div>
          </div>

          <div class="message">
            <p><strong>What this means:</strong></p>
            <ul style="color: #cbd5e1; line-height: 1.8;">
              <li>✅ Budget alert emails will work</li>
              <li>✅ Password reset emails will work</li>
              <li>✅ Email verification will work</li>
              <li>✅ All notification emails will work</li>
            </ul>
          </div>

          <div class="footer">
            <p>This is an automated test email from Core Finance.</p>
            <p>If you received this, your email setup is complete! 🎉</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Core Finance - Email Test Successful

Congratulations! Your IONOS SMTP email configuration is working correctly.

Test Details:
- SMTP Provider: IONOS
- SMTP Host: smtp.ionos.com
- From Address: noreply@usecorefinance.com
- Test Time: ${new Date().toLocaleString()}

What this means:
✅ Budget alert emails will work
✅ Password reset emails will work
✅ Email verification will work
✅ All notification emails will work

This is an automated test email from Core Finance.
If you received this, your email setup is complete! 🎉
    `;

    const success = await customEmailService.sendEmail({
      to,
      subject,
      html,
      text,
    });

    if (success) {
      return NextResponse.json({
        success: true,
        message: `Test email sent successfully to ${to}`,
        timestamp: new Date().toISOString(),
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to send test email. Check server logs for details.',
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('❌ Error in test-email endpoint:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to send test email',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const to = searchParams.get('to');

  if (!to) {
    return NextResponse.json(
      {
        success: false,
        error: 'Email address (to) is required as query parameter',
        usage: 'GET /api/test-email?to=your-email@example.com',
      },
      { status: 400 }
    );
  }

  const mockRequest = new NextRequest(request.url, {
    method: 'POST',
    body: JSON.stringify({ to }),
    headers: { 'Content-Type': 'application/json' },
  });

  return POST(mockRequest);
}
