import { ValidationPipe } from '@nestjs/common';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';

class SampleRequestDto {
  @Type(() => Number)
  @IsInt()
  count!: number;
}

describe('global request validation configuration', () => {
  const pipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  it('rejects unknown request properties', async () => {
    await expect(
      pipe.transform(
        { count: 1, unexpected: true },
        { type: 'body', metatype: SampleRequestDto },
      ),
    ).rejects.toThrow();
  });

  it('transforms validated primitive values into DTO types', async () => {
    const result = await pipe.transform(
      { count: '2' },
      { type: 'body', metatype: SampleRequestDto },
    );

    expect(result).toBeInstanceOf(SampleRequestDto);
    expect(result.count).toBe(2);
  });
});
