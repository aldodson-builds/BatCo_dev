export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Missing RESEND_API_KEY in Vercel Environment Variables' });
  }

  const { name, phone, email, borough, service, details } = req.body || {};

  if (!name || !phone || !details) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Batco Website Leads <notifications@batcoconstruction.com>',
        to:['batcoconstruction@yahoo.com'], // <-- Replace with the owner's actual email
        reply_to: email || undefined,
        subject: `[NEW QUOTE LEAD] ${service || 'Welding Inquiry'} — ${borough || 'NYC'}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #f59e0b; color: #0f172a; padding: 14px 20px; font-weight: bold; font-size: 15px;">
              ⚡ NEW WEBSITE QUOTE REQUEST — BATCO CONSTRUCTION
            </div>
            <div style="padding: 20px; background-color: #ffffff; color: #1e293b; font-size: 14px; line-height: 1.6;">
              <p style="margin-top: 0;"><strong>Client:</strong> ${name}</p>
              <p><strong>Phone:</strong> <a href="tel:${phone}" style="color: #d97706; font-weight: bold;">${phone}</a></p>
              <p><strong>Email:</strong> ${email || 'Not provided'}</p>
              <p><strong>Location:</strong> ${borough || 'Not specified'}</p>
              <p><strong>Service:</strong> ${service || 'General Welding'}</p>
              <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
              <p><strong>Project Scope:</strong><br/>${details.replace(/\n/g, '<br/>')}</p>
            </div>
            <div style="background-color: #f8fafc; padding: 12px 20px; font-size: 12px; color: #64748b;">
              ${email ? `Hit <strong>Reply</strong> to respond directly to ${name}.` : `Call ${phone} to follow up with ${name}.`}
            </div>
          </div>
        `
      })
    });

    const data = await resendRes.json();

    if (!resendRes.ok) {
      return res.status(resendRes.status).json({ error: data.message || data });
    }

    return res.status(200).json({ success: true, id: data.id });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to send email' });
  }
}