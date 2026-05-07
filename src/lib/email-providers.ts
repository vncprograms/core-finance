export const EMAIL_PROVIDERS = {
  gmail: {
    name: 'Gmail',
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    freeLimit: '500 emails/day',
    cost: 'Free',
    setup: 'Use App Password (not regular password)',
    pros: ['Free', 'Reliable', 'Easy setup'],
    cons: ['Low limit', 'Google dependency']
  },

  sendgrid: {
    name: 'SendGrid',
    host: 'smtp.sendgrid.net',
    port: 587,
    secure: false,
    freeLimit: '100 emails/day forever',
    cost: '$15/month for 40k emails',
    setup: 'Use API key as password',
    pros: ['Good free tier', 'Reliable', 'Analytics'],
    cons: ['Paid after free tier']
  },

  mailgun: {
    name: 'Mailgun',
    host: 'smtp.mailgun.org',
    port: 587,
    secure: false,
    freeLimit: '5,000 emails/month for 3 months',
    cost: '$35/month for 50k emails',
    setup: 'Use API key as password',
    pros: ['High free limit', 'Good for testing'],
    cons: ['Limited free period']
  },

  aws_ses: {
    name: 'AWS SES',
    host: 'email-smtp.us-east-1.amazonaws.com',
    port: 587,
    secure: false,
    freeLimit: '62,000 emails/month (first 12 months)',
    cost: '$0.10 per 1,000 emails',
    setup: 'Use AWS credentials',
    pros: ['Very high free tier', 'Scalable', 'Reliable'],
    cons: ['Complex setup', 'AWS dependency']
  },

  resend: {
    name: 'Resend',
    host: 'smtp.resend.com',
    port: 587,
    secure: false,
    freeLimit: '3,000 emails/month',
    cost: '$20/month for 50k emails',
    setup: 'Use API key',
    pros: ['Modern API', 'Great deliverability', 'React components'],
    cons: ['Newer service']
  },

  postmark: {
    name: 'Postmark',
    host: 'smtp.postmarkapp.com',
    port: 587,
    secure: false,
    freeLimit: '100 emails/month',
    cost: '$15/month for 10k emails',
    setup: 'Use API key',
    pros: ['99.9% deliverability', 'Professional'],
    cons: ['Low free tier']
  },

  mailjet: {
    name: 'Mailjet',
    host: 'in-v3.mailjet.com',
    port: 587,
    secure: false,
    freeLimit: '6,000 emails/month',
    cost: '$15/month for 15k emails',
    setup: 'Use API key and secret',
    pros: ['Good free tier', 'European servers'],
    cons: ['Less popular']
  },

  brevo: {
    name: 'Brevo (Sendinblue)',
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    freeLimit: '300 emails/day',
    cost: '$25/month for 20k emails',
    setup: 'Use API key',
    pros: ['Marketing + transactional', 'Good free tier'],
    cons: ['More complex features']
  }
};

export const AUTH_PROVIDERS = {
  clerk: {
    name: 'Clerk',
    freeLimit: '10,000 monthly active users',
    emailLimit: undefined,
    cost: '$25/month after free tier',
    features: ['Built-in UI', 'Social logins', 'User management', 'No email limits'],
    pros: ['Modern', 'Beautiful components', 'No rate limits'],
    cons: ['Paid after free tier']
  },

  auth0: {
    name: 'Auth0',
    freeLimit: '7,000 active users',
    emailLimit: undefined,
    cost: '$23/month after free tier',
    features: ['Enterprise features', 'SSO', 'MFA', 'No email limits'],
    pros: ['Very professional', 'Enterprise grade'],
    cons: ['Complex', 'Paid after free tier']
  },

  firebase: {
    name: 'Firebase Auth',
    freeLimit: 'Unlimited users',
    emailLimit: '10,000 emails/day',
    cost: 'Free for auth, pay for emails',
    features: ['Google integration', 'Social logins', 'Easy setup'],
    pros: ['Very reliable', 'Google backed'],
    cons: ['Google dependency', 'Email limits']
  },

  supabase: {
    name: 'Supabase Auth',
    freeLimit: '50,000 monthly active users',
    emailLimit: '3 emails/hour',
    cost: 'Free',
    features: ['Open source', 'PostgreSQL', 'Real-time'],
    pros: ['Open source', 'Good free tier'],
    cons: ['Email rate limits', 'Newer service']
  }
};

export function getEmailProvider(provider: keyof typeof EMAIL_PROVIDERS) {
  return EMAIL_PROVIDERS[provider];
}

export function getAuthProvider(provider: keyof typeof AUTH_PROVIDERS) {
  return AUTH_PROVIDERS[provider];
}

export function getAllEmailProviders() {
  return Object.entries(EMAIL_PROVIDERS).map(([key, value]) => ({
    key,
    ...value
  }));
}

export function getAllAuthProviders() {
  return Object.entries(AUTH_PROVIDERS).map(([key, value]) => ({
    key,
    ...value
  }));
}
