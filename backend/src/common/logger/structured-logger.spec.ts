import { StructuredLogger } from './structured-logger';

describe('StructuredLogger', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('redacts credentials, bearer tokens, and database URLs', () => {
    const output = jest.spyOn(console, 'log').mockImplementation();

    new StructuredLogger().log(
      '{"password":"p4ss", "DATABASE_URL":"postgresql://user:pass@localhost/db", "authorization":"Bearer token"}',
    );

    expect(output).toHaveBeenCalledTimes(1);
    const logged = output.mock.calls[0]?.[0] ?? '';
    expect(logged).not.toContain('p4ss');
    expect(logged).not.toContain('user:pass');
    expect(logged).not.toContain('Bearer token');
  });
});
