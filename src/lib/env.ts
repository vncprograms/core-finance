export const getEnvVar = (key: string): string | undefined => {
  if (typeof window !== 'undefined') {
    return process.env[key];
  } else {
    return process.env[key];
  }
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (process.env.NODE_ENV === 'production') {
  if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceKey) {
    throw new Error(
      'Missing required Supabase environment variables in production: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY must be set'
    );
  }
}

export const SUPABASE_CONFIG = {
  url: supabaseUrl || '',
  anonKey: supabaseAnonKey || '',
  serviceRoleKey: supabaseServiceKey || ''
};

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'Smart Personal Finance',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  isProduction: process.env.NODE_ENV === 'production',
  environment: process.env.NODE_ENV || 'development',
};

export const EMAIL_CONFIG = {
  from: process.env.SMTP_FROM || 'noreply@example.com',
  replyTo: process.env.SMTP_REPLY_TO || 'support@example.com',
  support: process.env.SMTP_REPLY_TO || 'support@example.com',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER || '',
      pass: process.env.SMTP_PASS || '',
    },
  },
};

export const PLAID_CONFIG = {
  clientId: process.env.PLAID_CLIENT_ID || '',
  secret: process.env.PLAID_SECRET || '',
  environment: process.env.PLAID_ENV || 'production',
};

console.log('Environment config loaded:', {
  url: SUPABASE_CONFIG.url ? 'present' : 'missing',
  anonKey: SUPABASE_CONFIG.anonKey ? 'present' : 'missing',
  serviceRoleKey: SUPABASE_CONFIG.serviceRoleKey ? 'present' : 'missing',
  appUrl: APP_CONFIG.url,
  environment: APP_CONFIG.environment,
  isProduction: APP_CONFIG.isProduction
});
