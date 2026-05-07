import nodemailer from 'nodemailer';

const isServer = typeof window === 'undefined';

export class CustomEmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    if (!isServer) {
      throw new Error('CustomEmailService can only be used on the server-side');
    }
    
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendConfirmationEmail(email: string, confirmationLink: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || 'Core Finance <noreply@usecorefinance.com>',
        to: email,
        subject: 'Confirm Your Core Finance Account',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0a0a0a; color: #ffffff;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
              <h1 style="color: white; margin: 0; font-size: 28px;">Confirm Your Core Finance Account</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your intelligent financial companion</p>
            </div>
            
            <div style="background: #1a1a1a; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
              <h2 style="color: #ffffff; margin-top: 0;">Welcome to Core Finance!</h2>
              <p style="color: #cccccc; line-height: 1.6;">Thank you for joining Core Finance. Please click the button below to confirm your email address and activate your account:</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${confirmationLink}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                  Confirm Email
                </a>
              </div>
              
              <p style="color: #cccccc; font-size: 14px;">If you did not sign up for Core Finance, please ignore this email.</p>
            </div>
            
            <div style="text-align: center; color: #666666; font-size: 12px; margin-top: 30px;">
              <p>© 2025 Core Finance. All rights reserved.</p>
            </div>
          </div>
        `,
        text: `
          Welcome to Core Finance!
          Thank you for joining Core Finance. Please confirm your email address by clicking the link below:
          ${confirmationLink}
          If you did not sign up for Core Finance, please ignore this email.
          © 2025 Core Finance. All rights reserved.
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Custom confirmation email sent to ${email}`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to send custom confirmation email to ${email}:`, error);
      return false;
    }
  }

  async sendPasswordResetEmail(email: string, resetLink: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || 'Core Finance <noreply@usecorefinance.com>',
        to: email,
        subject: 'Reset Your Core Finance Password',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0a0a0a; color: #ffffff;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;">
              <h1 style="color: white; margin: 0; font-size: 28px;">Reset Your Password</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Core Finance - Financial Management</p>
            </div>
            
            <div style="background: #1a1a1a; padding: 30px; border-radius: 10px; margin-bottom: 20px;">
              <h2 style="color: #ffffff; margin-top: 0;">Password Reset Request</h2>
              <p style="color: #cccccc; line-height: 1.6;">You requested to reset your password for your Core Finance account. Click the button below to create a new password:</p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetLink}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; display: inline-block;">
                  Reset Password
                </a>
              </div>
              
              <p style="color: #cccccc; font-size: 14px;">If you did not request this password reset, please ignore this email.</p>
            </div>
            
            <div style="text-align: center; color: #666666; font-size: 12px; margin-top: 30px;">
              <p>© 2025 Core Finance. All rights reserved.</p>
            </div>
          </div>
        `,
        text: `
          Reset Your Core Finance Password
          You requested to reset your password. Click the link below to create a new password:
          ${resetLink}
          If you did not request this password reset, please ignore this email.
          © 2025 Core Finance. All rights reserved.
        `,
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`✅ Custom password reset email sent to ${email}`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to send custom password reset email to ${email}:`, error);
      return false;
    }
  }
}

export const customEmailService = new CustomEmailService();
