import { lastValueFrom, of } from 'rxjs';

import { ApiResponseInterceptor } from './api-response.interceptor';

describe('ApiResponseInterceptor', () => {
  const interceptor = new ApiResponseInterceptor();

  function run(result: unknown, statusCode = 200): Promise<unknown> {
    const executionContext = {
      switchToHttp: () => ({
        getResponse: () => ({ statusCode }),
      }),
    };
    const callHandler = { handle: () => of(result) };

    return lastValueFrom(
      interceptor.intercept(
        executionContext as never,
        callHandler as never,
      ),
    );
  }

  it('wraps unformatted successful results', async () => {
    await expect(run({ status: 'ok' })).resolves.toEqual({
      success: true,
      message: 'Request successful',
      data: { status: 'ok' },
    });
  });

  it('does not double-wrap a paginated result', async () => {
    await expect(
      run({
        data: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      }),
    ).resolves.toEqual({
      success: true,
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    });
  });

  it('serializes BigInt values as decimal strings', async () => {
    await expect(
      run({
        sizeBytes: 9007199254740993n,
        nested: [{ sizeBytes: 42n }],
      }),
    ).resolves.toEqual({
      success: true,
      message: 'Request successful',
      data: {
        sizeBytes: '9007199254740993',
        nested: [{ sizeBytes: '42' }],
      },
    });
  });

  it('does not wrap an HTTP 204 response', async () => {
    await expect(run(undefined, 204)).resolves.toBeUndefined();
  });
});
