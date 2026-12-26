import { resolveSettingKey, validateSettingValue } from './setting-registry';

describe('website setting registry', () => {
  it('rejects unregistered keys and validates supported value types', () => {
    expect(() => resolveSettingKey('SMTP_PASSWORD')).toThrow();
    expect(validateSettingValue('company_name', '  Approved Company  ')).toBe('Approved Company');
    expect(validateSettingValue('contact_email', 'INFO@example.test')).toBe('info@example.test');
    expect(validateSettingValue('contact_phone', '+1 (415) 555-0100')).toBe('+14155550100');
    expect(
      validateSettingValue('social_links', {
        linkedin: 'https://www.linkedin.com/company/example',
      }),
    ).toEqual({ linkedin: 'https://www.linkedin.com/company/example' });
  });

  it('rejects invalid email, phone, unsupported social platforms and unsafe URLs', () => {
    expect(() => validateSettingValue('contact_email', 'not-an-email')).toThrow();
    expect(() => validateSettingValue('contact_phone', '123')).toThrow();
    expect(() =>
      validateSettingValue('social_links', { unknown: 'https://example.test' }),
    ).toThrow();
    expect(() =>
      validateSettingValue('social_links', { linkedin: 'javascript:alert(1)' }),
    ).toThrow();
  });

  it('requires company logos to use a UUID and permits clearing the setting', () => {
    expect(() =>
      validateSettingValue('company_logo_media_id', 'not-a-uuid'),
    ).toThrow();
    expect(validateSettingValue('company_logo_media_id', null)).toBeNull();
    expect(validateSettingValue('company_logo_media_id', 'A0B1C2D3-1234-4ABC-8DEF-1234567890AB')).toBe(
      'a0b1c2d3-1234-4abc-8def-1234567890ab',
    );
  });
});
