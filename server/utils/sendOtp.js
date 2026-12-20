export async function sendOtpEmail(toEmail, otp) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': process.env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: 'Tailorsume', email: process.env.BREVO_SENDER_EMAIL },
      to: [{ email: toEmail }],
      subject: 'Your Tailorsume verification code',
      htmlContent: `
        <p>Your verification code is:</p>
        <h2 style="letter-spacing: 4px;">${otp}</h2>
        <p>This code expires in 10 minutes.</p>
      `,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Brevo error: ${err}`)
  }
}