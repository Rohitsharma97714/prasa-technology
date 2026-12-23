function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface EnquiryEmailData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  serviceName: string;
  subject: string;
  message: string;
  budget: string;
  source: string;
  createdAt: string;
}

export function renderEnquiryEmail(data: EnquiryEmailData) {
  const safeSubject = data.subject.replace(/[\r\n]+/g, ' ').trim();
  const subject = `[PRASA Enquiry] ${safeSubject}`;
  const text = [
    'New PRASA Technology enquiry',
    '',
    `Name: ${data.fullName}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone}`,
    `Company: ${data.companyName || 'Not provided'}`,
    `Service: ${data.serviceName}`,
    `Subject: ${data.subject}`,
    `Budget: ${data.budget || 'Not provided'}`,
    `Source: ${data.source}`,
    `Submitted: ${data.createdAt}`,
    '',
    data.message,
  ].join('\n');
  const html = `
  <div style="font-family:Arial,sans-serif;color:#172033">
    <h1 style="font-size:20px">New PRASA Technology enquiry</h1>
    <table role="presentation" cellpadding="6">
      <tr><td><strong>Name</strong></td><td>${escapeHtml(data.fullName)}</td></tr>
      <tr><td><strong>Email</strong></td><td>${escapeHtml(data.email)}</td></tr>
      <tr><td><strong>Phone</strong></td><td>${escapeHtml(data.phone)}</td></tr>
      <tr><td><strong>Company</strong></td><td>${escapeHtml(data.companyName || 'Not provided')}</td></tr>
      <tr><td><strong>Service</strong></td><td>${escapeHtml(data.serviceName)}</td></tr>
      <tr><td><strong>Subject</strong></td><td>${escapeHtml(data.subject)}</td></tr>
      <tr><td><strong>Budget</strong></td><td>${escapeHtml(data.budget || 'Not provided')}</td></tr>
      <tr><td><strong>Source</strong></td><td>${escapeHtml(data.source)}</td></tr>
    </table>
    <p><strong>Message</strong></p>
    <div>${escapeHtml(data.message).replace(/\n/g, '<br>')}</div>
  </div>`;
  return { subject, text, html };
}

export function renderPasswordResetEmail(resetUrl: string) {
  const subject = 'PRASA Technology administrator password reset';
  const safeUrl = escapeHtml(resetUrl);
  const text = `Reset your PRASA Technology administrator password using this link: ${resetUrl}\n\nThis link expires shortly and can be used once.`;
  const html = `
  <div style="font-family:Arial,sans-serif;color:#172033">
    <h1 style="font-size:20px">PRASA Technology password reset</h1>
    <p>A password-reset request was made for an administrator account.</p>
    <p><a href="${safeUrl}">Reset administrator password</a></p>
    <p>This link expires shortly and can be used once. If you did not request it, ignore this email.</p>
  </div>`;
  return { subject, text, html };
}
