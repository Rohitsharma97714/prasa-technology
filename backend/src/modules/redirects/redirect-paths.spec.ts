import { ApiException } from '../../common/exceptions/api.exception';
import {
  normalizeRedirectPath,
  validateRedirectGraph,
} from './redirect-paths';

describe('redirect path validation', () => {
  it('normalizes duplicate slashes, trailing slashes, and safe encoding', () => {
    expect(normalizeRedirectPath('/old//café/')).toBe('/old/caf%C3%A9');
    expect(normalizeRedirectPath('/old%20page')).toBe('/old%20page');
    expect(normalizeRedirectPath('/')).toBe('/');
  });

  it.each([
    'https://example.com/path',
    '//example.com/path',
    '/\\example.com',
    '/a/../b',
    '/%2e%2e/admin',
    '/%252e%252e/admin',
    '/a%2fb',
    '/bad%encoding',
    '/path?query=1',
    '/path%3Fquery=1',
    '/path%23fragment',
    '/_next/static/file',
  ])('rejects unsafe path %s', (path) => {
    expect(() => normalizeRedirectPath(path)).toThrow(ApiException);
  });

  it('rejects deeply encoded traversal', () => {
    let traversal = '%2e%2e';
    for (let depth = 0; depth < 8; depth += 1) {
      traversal = encodeURIComponent(traversal);
    }

    expect(() => normalizeRedirectPath(`/${traversal}/admin`)).toThrow(
      ApiException,
    );
  });

  it.each(['/admin/users', '/api/v1/health', '/auth/login'])(
    'rejects reserved path %s',
    (path) => {
      expect(() => normalizeRedirectPath(path)).toThrow(ApiException);
    },
  );
});

describe('redirect graph validation', () => {
  const entry = (sourcePath: string, destinationPath: string) => ({
    sourcePath,
    destinationPath,
    isActive: true,
  });

  it('rejects self-loops', () => {
    expect(() => validateRedirectGraph([entry('/a', '/a')])).toThrow(
      'cannot point to itself',
    );
  });

  it('rejects duplicate source paths', () => {
    expect(() =>
      validateRedirectGraph([entry('/a', '/b'), entry('/a', '/c')]),
    ).toThrow('already exists');
  });

  it('rejects cycles', () => {
    expect(() =>
      validateRedirectGraph([
        entry('/a', '/b'),
        entry('/b', '/c'),
        entry('/c', '/a'),
      ]),
    ).toThrow('cannot create a cycle');
  });

  it('allows five redirects but rejects a sixth hop', () => {
    const five = Array.from({ length: 5 }, (_, index) =>
      entry(`/p${index}`, `/p${index + 1}`),
    );
    expect(() => validateRedirectGraph(five)).not.toThrow();
    expect(() =>
      validateRedirectGraph([...five, entry('/p5', '/p6')]),
    ).toThrow('cannot exceed 5 redirects');
  });
});
