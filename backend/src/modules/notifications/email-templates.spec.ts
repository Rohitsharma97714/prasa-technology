import { renderEnquiryEmail, renderPasswordResetEmail } from './email-templates';

describe('Email templates', () => {
  it('escapes enquiry HTML values and strips header line breaks', () => {
    const message = renderEnquiryEmail({
      id: 'id',
      fullName: '<b>Customer</b>',
      email: 'customer@example.test',
      phone: '+910000000000',
      companyName: '<script>bad</script>',
      serviceName: 'Web & App',
      subject: 'Need\r\nBCC: attacker@example.test',
      message: '<img src=x onerror=bad()>',
      budget: '',
      source: 'CONTACT_FORM',
      createdAt: '2026-12-22T12:00:00Z',
    });
    expect(message.subject).not.toContain('\r');
    expect(message.subject).not.toContain('\n');
    expect(message.html).not.toContain('<b>Customer</b>');
    expect(message.html).not.toContain('<script>');
    expect(message.html).not.toContain('<img');
  });

  it('renders reset links as escaped HTML with a plain-text fallback', () => {
    const message = renderPasswordResetEmail('https://example.test/reset?token=abc');
    expect(message.text).toContain('token=abc');
    expect(message.html).toContain('href="https://');
  });
});
