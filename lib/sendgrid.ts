import sgMail from '@sendgrid/mail';

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export async function sendRecoveryEmail(
  to: string,
  subject: string,
  htmlBody: string,
  fromEmail?: string
): Promise<boolean> {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.error('SendGrid API key not configured');
      return false;
    }

    await sgMail.send({
      to,
      from: fromEmail || process.env.SENDGRID_FROM_EMAIL || 'noreply@example.com',
      subject,
      html: htmlBody,
    });

    return true;
  } catch (error) {
    console.error('SendGrid error:', error);
    return false;
  }
}

