function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}

export async function onRequestGet({ request, env }) {
  const expected = env.ADMIN_TOKEN;
  const supplied = request.headers.get('authorization') || '';

  if (!expected || supplied !== `Bearer ${expected}`) {
    return json({ error: 'Unauthorised' }, 401);
  }

  if (!env.DB) {
    return json({ error: 'Database not configured' }, 503);
  }

  const { results } = await env.DB.prepare(
    'SELECT id,name,phone,email,registration,make,model,mot_expiry,preferred_date,preferred_time,notes,status,created_at FROM appointments ORDER BY created_at DESC LIMIT 200'
  ).all();

  return json({ appointments: results });
}
