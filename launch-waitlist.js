

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://usecorefinance.com';
const LAUNCH_TOKEN = process.env.WAITLIST_LAUNCH_TOKEN || '';
const SIGNUP_URL = `${APP_URL}/auth`;

async function launchWaitlist() {
  console.log('🚀 Launching waitlist emails...\n');
  console.log(`📧 Signup URL: ${SIGNUP_URL}`);
  console.log(`🔐 Using token: ${LAUNCH_TOKEN ? 'Yes' : 'No (not required)'}\n`);

  try {
    const headers = {
      'Content-Type': 'application/json',
    };

    if (LAUNCH_TOKEN) {
      headers['Authorization'] = `Bearer ${LAUNCH_TOKEN}`;
    }

    const response = await fetch(`${APP_URL}/api/waitlist/launch`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        signupUrl: SIGNUP_URL,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ Error:', data.error);
      process.exit(1);
    }

    console.log('✅ Success!\n');
    console.log(`📊 Results:`);
    console.log(`   Total waitlist members: ${data.total}`);
    console.log(`   ✅ Emails sent: ${data.sent}`);
    console.log(`   ❌ Failed: ${data.failed}`);
    console.log(`\n🎉 Launch emails sent! Your waitlist members have been notified.`);

  } catch (error) {
    console.error('❌ Failed to send launch emails:', error.message);
    process.exit(1);
  }
}

launchWaitlist();
