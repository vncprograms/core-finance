export interface EmailConfig {
  smtp: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    };
  };
  from: string;
  replyTo?: string;
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export interface EmailData {
  to: string;
  template: EmailTemplate;
  data?: Record<string, unknown>;
}

export const emailTemplates = {
  welcome: {
    subject: 'Welcome to Core Finance - Your Financial Journey Begins',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to Core Finance</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your intelligent financial companion</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Getting Started</h2>
          <p style="color: #666; line-height: 1.6;">Thank you for joining Core Finance! We're excited to help you take control of your finances with our intelligent insights and personalized budgeting.</p>
          
          <div style="margin: 20px 0;">
            <h3 style="color: #333; margin-bottom: 15px;">Next Steps:</h3>
            <ul style="color: #666; line-height: 1.8;">
              <li>Connect your bank accounts securely</li>
              <li>Set up your financial goals</li>
              <li>Explore AI-powered insights</li>
              <li>Customize your dashboard</li>
            </ul>
          </div>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="APP_URL/dashboard" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
            Get Started
          </a>
        </div>
        
        <div style="text-align: center; color: #999; font-size: 14px; margin-top: 30px;">
          <p>If you have any questions, feel free to reach out to our support team.</p>
          <p>© 2025 Core Finance. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `
Welcome to Core Finance - Your Financial Journey Begins

Thank you for joining Core Finance! We're excited to help you take control of your finances with our intelligent insights and personalized budgeting.

Next Steps:
- Connect your bank accounts securely
- Set up your financial goals  
- Explore personalized insights
- Customize your dashboard

Get started: APP_URL/dashboard

If you have any questions, feel free to reach out to our support team.

© 2025 Core Finance. All rights reserved.
    `
  },
  
  passwordReset: {
    subject: 'Reset Your Core Finance Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Password Reset</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Core Finance Security</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">Reset Your Password</h2>
          <p style="color: #666; line-height: 1.6;">We received a request to reset your password. Click the button below to create a new password:</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="RESET_URL" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
              Reset Password
            </a>
          </div>
          
          <p style="color: #666; font-size: 14px;">This link will expire in 1 hour for security reasons.</p>
        </div>
        
        <div style="text-align: center; color: #999; font-size: 14px; margin-top: 30px;">
          <p>If you didn't request this password reset, please ignore this email.</p>
          <p>© 2025 Core Finance. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `
Reset Your Core Finance Password

We received a request to reset your password. Click the link below to create a new password:

RESET_URL

This link will expire in 1 hour for security reasons.

If you didn't request this password reset, please ignore this email.

© 2025 Core Finance. All rights reserved.
    `
  },
  
  budgetAlert: {
    subject: 'Budget Alert - {{category}} Spending Limit',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Budget Alert</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Spending Limit Reached</p>
        </div>
        
        <div style="background: #f8f9fa; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
          <h2 style="color: #333; margin-top: 0;">CATEGORY_NAME Budget Alert</h2>
          <p style="color: #666; line-height: 1.6;">You've reached PERCENTAGE_VALUE% of your CATEGORY_NAME budget for this month.</p>
          
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;"><strong>Budget Details:</strong></p>
            <p style="margin: 5px 0 0 0; color: #856404;">Spent: $SPENT_AMOUNT / $BUDGET_AMOUNT</p>
            <p style="margin: 5px 0 0 0; color: #856404;">Remaining: $REMAINING_AMOUNT</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="APP_URL/budget" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
              View Budget
            </a>
          </div>
        </div>
        
        <div style="text-align: center; color: #999; font-size: 14px; margin-top: 30px;">
          <p>Manage your budget settings in the Core Finance dashboard.</p>
          <p>© 2025 Core Finance. All rights reserved.</p>
        </div>
      </div>
    `,
    text: `
Budget Alert - CATEGORY_NAME Spending Limit

You've reached PERCENTAGE_VALUE% of your CATEGORY_NAME budget for this month.

Budget Details:
Spent: $SPENT_AMOUNT / $BUDGET_AMOUNT
Remaining: $REMAINING_AMOUNT

View your budget: APP_URL/budget

Manage your budget settings in the Core Finance dashboard.

© 2025 Core Finance. All rights reserved.
    `
  }
};

export class EmailService {
  private config: EmailConfig;
  
  constructor(config: EmailConfig) {
    this.config = config;
  }
  
  async sendEmail(emailData: EmailData): Promise<boolean> {
    try {
      console.log('Sending email:', {
        to: emailData.to,
        subject: emailData.template.subject,
        from: this.config.from
      });
      
      console.log('Email content:', emailData.template.html);
      
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }
  
  async sendWelcomeEmail(to: string, _name?: string): Promise<boolean> {
    const template = emailTemplates.welcome;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    
    const html = template.html.replace(/APP_URL/g, appUrl);
    const text = template.text.replace(/APP_URL/g, appUrl);
    
    return this.sendEmail({
      to,
      template: {
        ...template,
        html,
        text
      }
    });
  }
  
  async sendPasswordResetEmail(to: string, resetToken: string): Promise<boolean> {
    const template = emailTemplates.passwordReset;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const resetUrl = `${appUrl}/reset-password-confirm?token=${resetToken}`;
    
    const html = template.html.replace(/RESET_URL/g, resetUrl);
    const text = template.text.replace(/RESET_URL/g, resetUrl);
    
    return this.sendEmail({
      to,
      template: {
        ...template,
        html,
        text
      }
    });
  }
  
  async sendBudgetAlertEmail(to: string, category: string, spent: number, budget: number): Promise<boolean> {
    const template = emailTemplates.budgetAlert;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const percentage = Math.round((spent / budget) * 100);
    const remaining = Math.max(0, budget - spent);
    
    const html = template.html
      .replace(/CATEGORY_NAME/g, category)
      .replace(/PERCENTAGE_VALUE/g, percentage.toString())
      .replace(/\$SPENT_AMOUNT/g, spent.toFixed(2))
      .replace(/\$BUDGET_AMOUNT/g, budget.toFixed(2))
      .replace(/\$REMAINING_AMOUNT/g, remaining.toFixed(2))
      .replace(/APP_URL/g, appUrl);
      
    const text = template.text
      .replace(/CATEGORY_NAME/g, category)
      .replace(/PERCENTAGE_VALUE/g, percentage.toString())
      .replace(/\$SPENT_AMOUNT/g, spent.toFixed(2))
      .replace(/\$BUDGET_AMOUNT/g, budget.toFixed(2))
      .replace(/\$REMAINING_AMOUNT/g, remaining.toFixed(2))
      .replace(/APP_URL/g, appUrl);
    
    return this.sendEmail({
      to,
      template: {
        ...template,
        html,
        text
      }
    });
  }
}

export const defaultEmailConfig: EmailConfig = {
  smtp: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || ''
    }
  },
  from: process.env.SMTP_FROM || 'noreply@coreai.com',
  replyTo: process.env.SMTP_REPLY_TO || 'support@coreai.com'
};

export const emailService = new EmailService(defaultEmailConfig);
