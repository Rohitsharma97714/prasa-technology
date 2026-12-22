import { ApiException } from '../../common/exceptions/api.exception';
import {
  ensureUniqueIds,
  hasReadableText,
  normalizeName,
  normalizeSlug,
  paginationMeta,
  paginationValues,
  sanitizePlainText,
  sanitizeRichText,
  validateHttpUrl,
} from './content.utils';

describe('content utilities', () => {
  it('normalizes names and slugs and rejects reserved or excessive slugs', () => {
    expect(normalizeName('  Café   Projects  ')).toBe('Café Projects');
    expect(normalizeSlug('Café & Cloud Services', 80)).toBe(
      'cafe-and-cloud-services',
    );
    expect(() => normalizeSlug('admin', 80)).toThrow(ApiException);
    expect(() => normalizeSlug('a'.repeat(81), 80)).toThrow(ApiException);
  });

  it('sanitizes rich HTML and strips active or unsafe URL content', () => {
    const output = sanitizeRichText(
      '<p onclick="run()" style="background:url(javascript:bad())">Safe <strong>text</strong></p><script>bad()</script><svg><script>bad()</script></svg><math><mtext><img src=x onerror=bad()></mtext></math><iframe src="javascript:bad()"></iframe><a href="java&#x73;cript:bad()">link</a>',
    );

    expect(output).toContain('<strong>text</strong>');
    expect(output).not.toContain('onclick');
    expect(output).not.toContain('style');
    expect(output).not.toContain('<svg');
    expect(output).not.toContain('<math');
    expect(output).not.toContain('<iframe');
    expect(output).not.toContain('<script');
    expect(output).not.toContain('javascript:');
    expect(sanitizePlainText('<img src=x onerror=run()>Title')).toBe('Title');
    expect(hasReadableText('<script>only-code</script>')).toBe(false);
  });

  it('validates HTTP URLs and rejects executable URL schemes', () => {
    expect(validateHttpUrl('https://example.test/path', 'url')).toBe(
      'https://example.test/path',
    );
    expect(() => validateHttpUrl('javascript:alert(1)', 'url')).toThrow(
      ApiException,
    );
    expect(() => validateHttpUrl('https://user:pass@example.test', 'url')).toThrow(
      ApiException,
    );
  });

  it('uses bounded pagination values and deterministic metadata', () => {
    expect(paginationValues({})).toEqual({ page: 1, limit: 10, skip: 0 });
    expect(paginationValues({ page: 3, limit: 20 })).toEqual({
      page: 3,
      limit: 20,
      skip: 40,
    });
    expect(paginationMeta(41, 3, 20)).toEqual({
      page: 3,
      limit: 20,
      total: 41,
      totalPages: 3,
    });
  });

  it('rejects duplicate relationship identifiers', () => {
    expect(() => ensureUniqueIds(['first', 'second'], 'tagIds')).not.toThrow();
    expect(() => ensureUniqueIds(['same', 'same'], 'tagIds')).toThrow(
      ApiException,
    );
  });
});
