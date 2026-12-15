import { expect, it, vi } from 'vitest';
import { intakeReady, recordIntakeFailure } from './intakeHealth';

const query = vi.hoisted(() => vi.fn(async () => ({rows: [{ready:true}]})));
vi.mock('./db', () => ({
  getDb: async () => ({select: () => ({from: () => ({limit: vi.fn()})})}),
  getPool: async () => ({query}),
}));

it('invalidates a cached pass after repeated rejections or a server failure and fails closed on database errors', async () => {
  vi.useFakeTimers();
  try {
    expect(await intakeReady()).toBe(true);
    recordIntakeFailure('leads.createProject','BAD_REQUEST');
    recordIntakeFailure('service.submitCall','BAD_REQUEST');
    expect(await intakeReady()).toBe(true);
    recordIntakeFailure('leads.create','BAD_REQUEST');
    expect(await intakeReady()).toBe(false);
    vi.advanceTimersByTime(25*3600000);
    expect(await intakeReady()).toBe(true);
    recordIntakeFailure('service.submitCall','INTERNAL_SERVER_ERROR');
    expect(await intakeReady()).toBe(false);
    vi.advanceTimersByTime(25*3600000);
    query.mockRejectedValueOnce(new Error('database unavailable'));
    expect(await intakeReady()).toBe(false);
  } finally {
    vi.useRealTimers();
  }
});
