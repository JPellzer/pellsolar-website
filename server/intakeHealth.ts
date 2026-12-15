import { website_leads } from '../drizzle/schema';
import { getDb, getPool } from './db';

let failureAt = 0;
const recentRejections: number[] = [];
const day = 24 * 60 * 60 * 1000;
let cached: Promise<boolean> | undefined;
let expires = 0;

export function recordIntakeFailure(path: string | undefined, code: string) {
  if (!path || !['leads.createProject','leads.create','service.submitCall','crm.submitLead'].includes(path)) return;
  // Never log the request, database error text, or customer details.
  console.warn('[Intake]', path, code);
  const now = Date.now();
  if (code === 'BAD_REQUEST' || code === 'TOO_MANY_REQUESTS') {
    recentRejections.push(now);
    if (recentRejections.length > 3) recentRejections.shift();
  }
  if (code === 'INTERNAL_SERVER_ERROR' ||
      (recentRejections.length === 3 && now - recentRejections[0] <= 5 * 60000)) {
    failureAt = Date.now();
    cached = undefined;
  }
}

export async function checkIntake() {
  if (process.env.CRM_DELIVERY_ENABLED === 'false' || Date.now() - failureAt < day) return false;
  const db = await getDb();
  if (!db) return false;
  // Resolve exactly the columns used by the form's duplicate lookup without fetching customer data.
  await db.select().from(website_leads).limit(0);
  const pool = await getPool();
  const {rows} = await pool.query(`
    SELECT has_table_privilege('website_leads','INSERT')
       AND has_table_privilege('website_leads','UPDATE')
       AND has_sequence_privilege(pg_get_serial_sequence('website_leads','id'),'USAGE')
       AND has_table_privilege('website_crm_outbox','INSERT')
       AND has_table_privilege('website_crm_outbox','UPDATE')
       AND NOT EXISTS (SELECT 1 FROM website_crm_outbox
         WHERE status='pending' AND created_at < NOW() - INTERVAL '10 minutes')
       AND NOT EXISTS (SELECT 1 FROM website_leads l
         WHERE l."createdAt" BETWEEN NOW() - INTERVAL '2 days' AND NOW() - INTERVAL '10 minutes'
           AND l.source <> 'service' AND l."crmDealId" IS NULL
           AND NOT EXISTS (SELECT 1 FROM website_crm_outbox o WHERE o.lead_id=l.id))
       AS ready`);
  return rows[0]?.ready === true;
}

export function intakeReady() {
  if (!cached || Date.now() >= expires) {
    expires = Date.now() + 30000;
    cached = checkIntake().catch(() => false);
  }
  return cached;
}
