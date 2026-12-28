// Health check for UptimeRobot: 200 when the database answers, 503 when it does
// not. Anyone can open it, so it says nothing more; the reason is in the logs.
import postgres from 'npm:postgres@3.4.7';

import { createHealthCheck } from './check.ts';

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, {
  max: 1,
  idle_timeout: 20,
  connect_timeout: 5,
  prepare: false,
});

const databaseAnswers = createHealthCheck(() => sql`select 1`);

Deno.serve(async () => {
  const ok = await databaseAnswers();
  return Response.json(
    { status: ok ? 'ok' : 'error' },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
});
