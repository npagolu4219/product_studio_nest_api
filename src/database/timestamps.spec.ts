import { localNow, toLocalDateTime } from './timestamps';

describe('toLocalDateTime', () => {
  it('turns Postgres timestamp text into Jackson LocalDateTime format, without zone conversion', () => {
    expect(toLocalDateTime('2026-12-04 09:58:12.12345')).toBe('2026-12-04T09:58:12.12345');
    expect(toLocalDateTime('2026-12-04 00:00:00')).toBe('2026-12-04T00:00:00');
    expect(toLocalDateTime(null)).toBeNull();
  });
});

describe('localNow', () => {
  it('formats a local date-time without a zone', () => {
    expect(localNow(new Date(2026, 11, 6, 9, 5, 7, 42))).toBe('2026-12-06T09:05:07.042');
  });
});
