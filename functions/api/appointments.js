function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) {
    return json({ error: 'Booking service is not configured yet. Please call the garage.' }, 503);
  }

  let body;

  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request.' }, 400);
  }

  if (body.website) return json({ ok: true });

  const fields = [
    'name',
    'phone',
    'email',
    'registration',
    'preferredDate',
    'preferredTime'
  ];

  for (const key of fields) {
    if (typeof body[key] !== 'string' || !body[key].trim()) {
      return json({ error: 'Please complete all required fields.' }, 400);
    }
  }

  const clean = (v, n) => String(v || '').trim().slice(0, n);
  const email = clean(body.email, 150).toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ error: 'Please enter a valid email address.' }, 400);
  }

  const preferredDate = clean(body.preferredDate, 10);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) ||
    preferredDate < new Date().toISOString().slice(0, 10)
  ) {
    return json({ error: 'Please choose a valid future date.' }, 400);
  }

  if (!['Morning', 'Afternoon', 'Any time'].includes(body.preferredTime)) {
    return json({ error: 'Please select a preferred time.' }, 400);
  }

  try {
    const result = await env.DB.prepare(`
      INSERT INTO appointments (
        name, phone, email, registration, make, model,
        mot_expiry, preferred_date, preferred_time,
        notes, status, created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending', datetime('now'))
    `).bind(
      clean(body.name, 100),
      clean(body.phone, 30),
      email,
      clean(body.registration, 12).toUpperCase(),
      clean(body.make, 60),
      clean(body.model, 60),
      clean(body.motExpiry, 10),
      preferredDate,
      body.preferredTime,
      clean(body.notes, 1000)
    ).run();

    return json({ ok: true, id: result.meta?.last_row_id });

  } catch (error) {
    return json({
      error: 'We could not save your request. Please try again or call the garage.'
    }, 500);
  }
}
