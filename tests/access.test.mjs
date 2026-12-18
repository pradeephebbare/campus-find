import test from "node:test";
import assert from "node:assert";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
for (const t of ["item_private","claims","claim_events","profiles"])
  test(`anonymous users cannot read ${t}`, { skip: !url }, async () => {
    const r = await fetch(`${url}/rest/v1/${t}?select=*`, { headers: { apikey: key } });
    assert.ok([401,403].includes(r.status), `got ${r.status}`);
  });
