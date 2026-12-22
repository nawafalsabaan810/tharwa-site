// Creates, removes and resets team accounts. Paste into Supabase: Edge Functions > Deploy a new function > Via Editor, name it "team".
// The secret key stays here on the server. Every request is checked by the database using the caller's own sign-in.
const URL_ = Deno.env.get('SUPABASE_URL')!;
const SECRET = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function send(path: string, method: string, headers: Record<string, string>, body?: unknown) {
  const r = await fetch(URL_ + path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  const data = text ? JSON.parse(text) : null;
  if (!r.ok) throw Object.assign(new Error(data?.message ?? data?.msg ?? 'That did not work.'), { status: r.status });
  return data;
}
const admin = (path: string, method: string, body?: unknown) =>
  send('/auth/v1/admin/users' + path, method, { apikey: SECRET, ...(SECRET.startsWith('eyJ') ? { Authorization: 'Bearer ' + SECRET } : {}) }, body);

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const caller = { apikey: req.headers.get('apikey') ?? '', Authorization: req.headers.get('Authorization') ?? '' };
    // runs as the person calling, so the database applies their permissions and level
    const rpc = (name: string, args: unknown) => send('/rest/v1/rpc/' + name, 'POST', caller, args);
    const { action, id, email, password, name, role } = await req.json();
    if (action !== 'remove' && (typeof password !== 'string' || password.length < 10)) return reply(400, { message: 'Use a password of at least 10 characters.' });
    if (action !== 'create' && !/^[0-9a-f-]{36}$/i.test(id ?? '')) return reply(400, { message: 'Unknown user.' });

    if (action === 'create') {
      if (!role) return reply(400, { message: 'Choose a role.' });
      await rpc('check_staff_change', { target: null, new_role: role });
      const user = await admin('', 'POST', { email, password, email_confirm: true });
      try { await rpc('set_staff', { target: user.id, staff_name: name ?? '', new_role: role }); }
      catch (e) { await admin('/' + user.id, 'DELETE'); throw e; }
    } else if (action === 'password') {
      await rpc('check_staff_change', { target: id, new_role: null });
      await admin('/' + id, 'PUT', { password });
    } else if (action === 'remove') {
      await rpc('remove_staff', { target: id });
      await admin('/' + id, 'DELETE');
    } else return reply(400, { message: 'Unknown request.' });
    return reply(200, { ok: true });
  } catch (e) {
    const err = e as Error & { status?: number };
    return reply(err.status ?? 400, { message: err.message });
  }
});
