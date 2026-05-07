import nodemailer from 'nodemailer';

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

interface EmailData {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

class CustomEmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ionos.com',
      port: parseInt(process.env.SMTP_PORT || '465'),
      secure: process.env.SMTP_SECURE === 'true' || process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER || 'noreply@usecorefinance.com',
        pass: process.env.SMTP_PASS || '',
      },
    });
  }

  async sendEmail({ to, subject, html, text, from }: EmailData): Promise<boolean> {
    try {
      const smtpUser = process.env.SMTP_USER;
      const smtpPass = process.env.SMTP_PASS;
      
      if (!smtpUser || !smtpPass) {
        console.error('❌ SMTP not configured! Missing SMTP_USER or SMTP_PASS environment variables.');
        console.error('   Please set SMTP_HOST, SMTP_USER, SMTP_PASS, and SMTP_FROM in your environment variables.');
        return false;
      }

      const defaultFrom = 'Core Finance <noreply@usecorefinance.com>';
      const configuredFrom = (from || process.env.SMTP_FROM || '').trim();
      const mailOptions = {
        from: configuredFrom && configuredFrom.length > 0 ? configuredFrom : defaultFrom,
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ''), // Convert HTML to text
      };

      console.log(`📧 Attempting to send email to ${to}...`);
      const result = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email sent successfully:', result.messageId);
      return true;
    } catch (error: any) {
      console.error('❌ Failed to send email:', error.message || error);
      if (error.code) {
        console.error('   Error code:', error.code);
      }
      if (error.response) {
        console.error('   SMTP response:', error.response);
      }
      return false;
    }
  }

  async sendConfirmationEmail(to: string, confirmationUrl: string, name?: string): Promise<boolean> {
    const subject = 'Confirm Your Email - Core Finance';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Confirm your email address</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to Core Finance</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your intelligent financial companion</p>
          </div>
          
          <div style="background: #1a1a2e; padding: 30px; border-radius: 10px; margin-bottom: 20px; border: 1px solid #333;">
            <h2 style="color: #fff; margin-top: 0;">Confirm Your Email Address</h2>
            <p style="color: #ccc; line-height: 1.6;">Hi ${name || 'there'}, thank you for signing up! Please confirm your email address to activate your account and start managing your finances with powerful insights.</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${confirmationUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                Confirm Email Address
              </a>
            </div>
            
            <p style="color: #999; font-size: 14px; text-align: center;">This link will expire in 24 hours for security reasons.</p>
          </div>
          
          <div style="text-align: center; color: #999; font-size: 14px; margin-top: 30px;">
            <p>If you didn't create an account, please ignore this email.</p>
            <p>© 2025 Core Finance. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({ to, subject, html });
  }

  async sendPasswordResetEmail(to: string, resetUrl: string, name?: string): Promise<boolean> {
    const subject = 'Reset Your Password - Core Finance';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reset your password</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Password Reset</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Core Finance Security</p>
          </div>
          
          <div style="background: #1a1a2e; padding: 30px; border-radius: 10px; margin-bottom: 20px; border: 1px solid #333;">
            <h2 style="color: #fff; margin-top: 0;">Reset Your Password</h2>
            <p style="color: #ccc; line-height: 1.6;">Hi ${name || 'there'}, we received a request to reset your password. Click the button below to create a new password:</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                Reset Password
              </a>
            </div>
            
            <p style="color: #999; font-size: 14px; text-align: center;">This link will expire in 1 hour for security reasons.</p>
          </div>
          
          <div style="text-align: center; color: #999; font-size: 14px; margin-top: 30px;">
            <p>If you didn't request this password reset, please ignore this email.</p>
            <p>© 2025 Core Finance. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return this.sendEmail({ to, subject, html });
  }

  async sendWaitlistConfirmationEmail(to: string, position: number, name?: string): Promise<boolean> {
    const subject = 'You\'re on the Waitlist! 🎉 - Core Finance';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>You're on the waitlist!</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: #0a0a0a; line-height: 1.6;">
        <table role="presentation" style="width: 100%; border-collapse: collapse; background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%); padding: 40px 20px;">
          <tr>
            <td align="center" style="padding: 0;">
              <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
                
                <!-- Header with Gradient -->
                <tr>
                  <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%); padding: 50px 40px; text-align: center; position: relative; overflow: hidden;">
                    <div style="position: absolute; top: -50%; right: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);"></div>
                    <div style="position: relative; z-index: 1;">
                      <div style="font-size: 48px; margin-bottom: 16px;">🎉</div>
                      <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px; text-shadow: 0 2px 10px rgba(0,0,0,0.2);">You're on the List!</h1>
                      <p style="color: rgba(255,255,255,0.95); margin: 12px 0 0 0; font-size: 16px; font-weight: 500;">Core Finance Waitlist</p>
                    </div>
                  </td>
                </tr>
                
                <!-- Main Content -->
                <tr>
                  <td style="padding: 50px 40px; background: #ffffff;">
                    <h2 style="color: #1a1a2e; margin: 0 0 20px 0; font-size: 28px; font-weight: 700; line-height: 1.2;">
                      Thanks for joining, ${name || 'there'}! 👋
                    </h2>
                    
                    <p style="color: #4a5568; margin: 0 0 30px 0; font-size: 16px; line-height: 1.7;">
                      We're thrilled to have you on board! Your interest in Core Finance means the world to us.
                    </p>
                    
                    <!-- Position Badge -->
                    <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 12px; padding: 24px; text-align: center; margin: 30px 0; box-shadow: 0 8px 24px rgba(102, 126, 234, 0.3);">
                      <p style="color: rgba(255,255,255,0.9); margin: 0 0 8px 0; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">Your Position</p>
                      <div style="font-size: 56px; font-weight: 800; color: #ffffff; margin: 0; line-height: 1; text-shadow: 0 2px 10px rgba(0,0,0,0.2);">#${position}</div>
                      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0 0; font-size: 14px;">on the waitlist</p>
                    </div>
                    
                    <!-- What's Next Section -->
                    <div style="background: linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%); border-left: 4px solid #667eea; border-radius: 8px; padding: 24px; margin: 30px 0;">
                      <h3 style="color: #1a1a2e; margin: 0 0 12px 0; font-size: 20px; font-weight: 700;">What's Next?</h3>
                      <p style="color: #4a5568; margin: 0; font-size: 15px; line-height: 1.7;">
                        We'll notify you as soon as we're ready to launch. You'll be among the first to experience our AI-powered financial intelligence platform with exclusive early access features!
                      </p>
                    </div>
                    
                    <!-- Features Preview -->
                    <div style="margin: 30px 0;">
                      <p style="color: #1a1a2e; margin: 0 0 16px 0; font-size: 16px; font-weight: 600;">What to expect:</p>
                      <table role="presentation" style="width: 100%; border-collapse: collapse;">
                        <tr>
                          <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                            <span style="color: #667eea; font-size: 18px; margin-right: 12px;">✨</span>
                            <span style="color: #4a5568; font-size: 15px;">AI-powered financial insights</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 0; border-bottom: 1px solid #e2e8f0;">
                            <span style="color: #667eea; font-size: 18px; margin-right: 12px;">📊</span>
                            <span style="color: #4a5568; font-size: 15px;">Automated budget tracking</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 0;">
                            <span style="color: #667eea; font-size: 18px; margin-right: 12px;">🎯</span>
                            <span style="color: #4a5568; font-size: 15px;">Smart goal setting and tracking</span>
                          </td>
                        </tr>
                      </table>
                    </div>
                    
                    <p style="color: #718096; font-size: 14px; text-align: center; margin: 40px 0 0 0; padding-top: 30px; border-top: 1px solid #e2e8f0;">
                      We'll send you an email when we're ready to launch. Stay tuned! 🚀
                    </p>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="padding: 30px 40px; background: #f7fafc; text-align: center; border-top: 1px solid #e2e8f0;">
                    <p style="color: #718096; margin: 0; font-size: 13px; line-height: 1.6;">
                      © 2025 Core Finance LLC. All rights reserved.<br>
                      <a href="https://usecorefinance.com" style="color: #667eea; text-decoration: none;">usecorefinance.com</a>
                    </p>
                  </td>
                </tr>
                
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return this.sendEmail({ to, subject, html });
  }

  async sendLaunchEmail(to: string, signupUrl: string, name?: string): Promise<boolean> {
    const subject = '🚀 Core Finance is Live! Join Now - Core Finance';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>We're Live!</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background: #0a0a0a; line-height: 1.6;">
        <table role="presentation" style="width: 100%; border-collapse: collapse; background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%); padding: 40px 20px;">
          <tr>
            <td align="center" style="padding: 0;">
              <table role="presentation" style="max-width: 600px; width: 100%; border-collapse: collapse; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.3);">
                
                <!-- Header with Success Gradient -->
                <tr>
                  <td style="background: linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%); padding: 50px 40px; text-align: center; position: relative; overflow: hidden;">
                    <div style="position: absolute; top: -50%; right: -50%; width: 200%; height: 200%; background: radial-gradient(circle, rgba(255,255,255,0.15) 0%, transparent 70%);"></div>
                    <div style="position: relative; z-index: 1;">
                      <div style="font-size: 48px; margin-bottom: 16px;">🚀</div>
                      <h1 style="color: #ffffff; margin: 0; font-size: 32px; font-weight: 700; letter-spacing: -0.5px; text-shadow: 0 2px 10px rgba(0,0,0,0.2);">We're Live!</h1>
                      <p style="color: rgba(255,255,255,0.95); margin: 12px 0 0 0; font-size: 16px; font-weight: 500;">Core Finance is Now Available</p>
                    </div>
                  </td>
                </tr>
                
                <!-- Main Content -->
                <tr>
                  <td style="padding: 50px 40px; background: #ffffff;">
                    <h2 style="color: #1a1a2e; margin: 0 0 20px 0; font-size: 28px; font-weight: 700; line-height: 1.2;">
                      Hi ${name || 'there'}! 👋
                    </h2>
                    
                    <p style="color: #4a5568; margin: 0 0 30px 0; font-size: 16px; line-height: 1.7;">
                      Great news! Core Finance is now <strong style="color: #10b981;">live and ready</strong> for you to use. As a waitlist member, you get <strong>exclusive early access</strong> to all our features.
                    </p>
                    
                    <!-- CTA Button -->
                    <div style="text-align: center; margin: 40px 0;">
                      <a href="${signupUrl}" style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; padding: 18px 40px; text-decoration: none; border-radius: 12px; font-weight: 700; font-size: 16px; box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4); transition: all 0.3s;">
                        Get Started Now →
                      </a>
                    </div>
                    
                    <!-- Features Section -->
                    <div style="background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%); border-radius: 12px; padding: 30px; margin: 40px 0; border: 2px solid #10b981;">
                      <h3 style="color: #065f46; margin: 0 0 20px 0; font-size: 20px; font-weight: 700;">What You Get:</h3>
                      <table role="presentation" style="width: 100%; border-collapse: collapse;">
                        <tr>
                          <td style="padding: 12px 0; border-bottom: 1px solid rgba(16, 185, 129, 0.2);">
                            <span style="color: #10b981; font-size: 20px; margin-right: 12px;">🤖</span>
                            <span style="color: #065f46; font-size: 15px; font-weight: 500;">AI-powered financial insights</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 0; border-bottom: 1px solid rgba(16, 185, 129, 0.2);">
                            <span style="color: #10b981; font-size: 20px; margin-right: 12px;">📊</span>
                            <span style="color: #065f46; font-size: 15px; font-weight: 500;">Automated budget tracking</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 0; border-bottom: 1px solid rgba(16, 185, 129, 0.2);">
                            <span style="color: #10b981; font-size: 20px; margin-right: 12px;">⚡</span>
                            <span style="color: #065f46; font-size: 15px; font-weight: 500;">Real-time transaction monitoring</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 0; border-bottom: 1px solid rgba(16, 185, 129, 0.2);">
                            <span style="color: #10b981; font-size: 20px; margin-right: 12px;">🎯</span>
                            <span style="color: #065f46; font-size: 15px; font-weight: 500;">Smart goal setting and tracking</span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding: 12px 0;">
                            <span style="color: #10b981; font-size: 20px; margin-right: 12px;">🔒</span>
                            <span style="color: #065f46; font-size: 15px; font-weight: 500;">Bank-level security</span>
                          </td>
                        </tr>
                      </table>
                    </div>
                    
                    <!-- Exclusive Badge -->
                    <div style="background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); border-radius: 8px; padding: 16px; text-align: center; margin: 30px 0;">
                      <p style="color: #92400e; margin: 0; font-size: 14px; font-weight: 600;">
                        ⚡ This link is exclusive to waitlist members. Don't wait - join now!
                      </p>
                    </div>
                    
                    <p style="color: #718096; font-size: 14px; text-align: center; margin: 40px 0 0 0; padding-top: 30px; border-top: 1px solid #e2e8f0;">
                      Questions? Reply to this email - we're here to help! 💬
                    </p>
                  </td>
                </tr>
                
                <!-- Footer -->
                <tr>
                  <td style="padding: 30px 40px; background: #f7fafc; text-align: center; border-top: 1px solid #e2e8f0;">
                    <p style="color: #718096; margin: 0; font-size: 13px; line-height: 1.6;">
                      © 2025 Core Finance LLC. All rights reserved.<br>
                      <a href="https://usecorefinance.com" style="color: #10b981; text-decoration: none; font-weight: 500;">usecorefinance.com</a>
                    </p>
                  </td>
                </tr>
                
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    return this.sendEmail({ to, subject, html });
  }
}

export const customEmailService = new CustomEmailService();
