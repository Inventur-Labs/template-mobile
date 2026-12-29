// Health check for UptimeRobot: 200 when the database answers, 503 when it does
// not. Anyone can open it, so it says nothing more; the reason is in the logs.
import { Client } from 'jsr:@db/postgres@0.19.5';

import { createHealthCheck } from './check.ts';

const databaseAnswers = createHealthCheck(async () => {
  const client = new Client(Deno.env.get('SUPABASE_DB_URL'));
  try {
    await client.connect();
    await client.queryArray('select 1');
  } finally {
    await client.end();
  }
});

Deno.serve(async () => {
  const ok = await databaseAnswers();
  return Response.json(
    { status: ok ? 'ok' : 'error' },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
});
