import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { customEmailService } from '@/lib/custom-email';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('Authorization');
    const supabase = createServerSupabaseClient(authHeader);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { budgetName, category, spent, budgetAmount, type } = await request.json();

    if (!budgetName || spent === undefined || budgetAmount === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: budgetName, spent, budgetAmount' },
        { status: 400 }
      );
    }

    const userEmail = user.email;
    if (!userEmail) {
      return NextResponse.json(
        { error: 'User email not found' },
        { status: 400 }
      );
    }

    const overage = Math.max(0, spent - budgetAmount);
    const percentage = Math.round((spent / budgetAmount) * 100);
    const remaining = Math.max(0, budgetAmount - spent);
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://usecorefinance.com';

    let subject: string;
    let htmlBody: string;
    let textBody: string;

    if (type === 'overage' || spent > budgetAmount) {
      subject = `Budget Exceeded: ${budgetName}`;
      
      htmlBody = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #1a1a1a; border-radius: 16px; padding: 32px; border: 1px solid #2a2a2a; }
            .header { text-align: center; margin-bottom: 32px; }
            .logo { font-size: 32px; font-weight: bold; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
            .alert-badge { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 12px 24px; border-radius: 8px; display: inline-block; margin-bottom: 24px; font-weight: 600; }
            .amount { font-size: 36px; font-weight: bold; color: #ef4444; margin: 16px 0; }
            .details { background: #252525; padding: 20px; border-radius: 12px; margin: 24px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2a2a2a; }
            .detail-row:last-child { border-bottom: none; }
            .label { color: #a0a0a0; }
            .value { font-weight: 600; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin-top: 24px; font-weight: 600; }
            .footer { margin-top: 32px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">CF</div>
              <div class="alert-badge">⚠️ Budget Exceeded</div>
            </div>
            
            <h1 style="color: #ffffff; margin: 0 0 16px 0;">Your ${budgetName} budget has been exceeded</h1>
            
            <div style="text-align: center;">
              <div class="amount">$${overage.toFixed(2)} over budget</div>
            </div>

            <div class="details">
              <div class="detail-row">
                <span class="label">Budget Category:</span>
                <span class="value">${category || budgetName}</span>
              </div>
              <div class="detail-row">
                <span class="label">Budget Amount:</span>
                <span class="value">$${budgetAmount.toFixed(2)}</span>
              </div>
              <div class="detail-row">
                <span class="label">Current Spending:</span>
                <span class="value" style="color: #ef4444;">$${spent.toFixed(2)}</span>
              </div>
              <div class="detail-row">
                <span class="label">Overage:</span>
                <span class="value" style="color: #ef4444;">$${overage.toFixed(2)}</span>
              </div>
              <div class="detail-row">
                <span class="label">Percentage Used:</span>
                <span class="value" style="color: #ef4444;">${percentage}%</span>
              </div>
            </div>

            <div style="text-align: center;">
              <a href="${appUrl}/budgets" class="button">View Budgets</a>
            </div>

            <div class="footer">
              <p>This is an automated notification from Core Finance.</p>
              <p>You're receiving this because you have budget alerts enabled.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      textBody = `
Budget Exceeded: ${budgetName}

Your ${budgetName} budget has been exceeded by $${overage.toFixed(2)}.

Budget Details:
- Category: ${category || budgetName}
- Budget Amount: $${budgetAmount.toFixed(2)}
- Current Spending: $${spent.toFixed(2)}
- Overage: $${overage.toFixed(2)}
- Percentage Used: ${percentage}%

View your budgets: ${appUrl}/budgets

This is an automated notification from Core Finance.
      `;
    } else {
      subject = `Budget Alert: ${budgetName}`;
      
      htmlBody = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0a0a0a; color: #ffffff; margin: 0; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #1a1a1a; border-radius: 16px; padding: 32px; border: 1px solid #2a2a2a; }
            .header { text-align: center; margin-bottom: 32px; }
            .logo { font-size: 32px; font-weight: bold; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
            .alert-badge { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 12px 24px; border-radius: 8px; display: inline-block; margin-bottom: 24px; font-weight: 600; }
            .amount { font-size: 36px; font-weight: bold; color: #f59e0b; margin: 16px 0; }
            .details { background: #252525; padding: 20px; border-radius: 12px; margin: 24px 0; }
            .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2a2a2a; }
            .detail-row:last-child { border-bottom: none; }
            .label { color: #a0a0a0; }
            .value { font-weight: 600; }
            .button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin-top: 24px; font-weight: 600; }
            .footer { margin-top: 32px; text-align: center; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">CF</div>
              <div class="alert-badge">⚠️ Budget Alert</div>
            </div>
            
            <h1 style="color: #ffffff; margin: 0 0 16px 0;">You've used ${percentage}% of your ${budgetName} budget</h1>
            
            <div style="text-align: center;">
              <div class="amount">$${remaining.toFixed(2)} remaining</div>
            </div>

            <div class="details">
              <div class="detail-row">
                <span class="label">Budget Category:</span>
                <span class="value">${category || budgetName}</span>
              </div>
              <div class="detail-row">
                <span class="label">Budget Amount:</span>
                <span class="value">$${budgetAmount.toFixed(2)}</span>
              </div>
              <div class="detail-row">
                <span class="label">Current Spending:</span>
                <span class="value" style="color: #f59e0b;">$${spent.toFixed(2)}</span>
              </div>
              <div class="detail-row">
                <span class="label">Remaining:</span>
                <span class="value" style="color: #10b981;">$${remaining.toFixed(2)}</span>
              </div>
              <div class="detail-row">
                <span class="label">Percentage Used:</span>
                <span class="value" style="color: #f59e0b;">${percentage}%</span>
              </div>
            </div>

            <div style="text-align: center;">
              <a href="${appUrl}/budgets" class="button">View Budgets</a>
            </div>

            <div class="footer">
              <p>This is an automated notification from Core Finance.</p>
              <p>You're receiving this because you have budget alerts enabled.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      textBody = `
Budget Alert: ${budgetName}

You've used ${percentage}% of your ${budgetName} budget. You have $${remaining.toFixed(2)} remaining.

Budget Details:
- Category: ${category || budgetName}
- Budget Amount: $${budgetAmount.toFixed(2)}
- Current Spending: $${spent.toFixed(2)}
- Remaining: $${remaining.toFixed(2)}
- Percentage Used: ${percentage}%

View your budgets: ${appUrl}/budgets

This is an automated notification from Core Finance.
      `;
    }

    const emailSent = await customEmailService.sendEmail({
      to: userEmail,
      subject: subject,
      html: htmlBody,
      text: textBody
    });

    if (!emailSent) {
      console.error('Failed to send budget alert email');
      return NextResponse.json(
        { error: 'Failed to send email' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Budget alert email sent successfully'
    });

  } catch (error: any) {
    console.error('Error sending budget alert email:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
