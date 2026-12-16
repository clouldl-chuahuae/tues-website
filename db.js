// Public replies board (Supabase REST). The publishable key only allows what the table's RLS policies allow: read, and post 1–1200 characters.
const TuesDB = (() => {
  const URL_ = 'https://uqsrrxwygumghqtyauzz.supabase.co/rest/v1/replies';
  const KEY = 'sb_publishable_fy1gjJToVqk6Kp-qDASDeQ_wzMBh-MK';
  const h = { apikey: KEY, 'Content-Type': 'application/json' };
  const ok = r => { if (!r.ok) throw new Error('db ' + r.status); return r.json(); };
  return {
    post: body => fetch(URL_, { method: 'POST', headers: { ...h, Prefer: 'return=representation' }, body: JSON.stringify({ body }) }).then(ok).then(r => r[0]),
    get: id => fetch(`${URL_}?id=eq.${encodeURIComponent(id)}&select=id,body,created_at`, { headers: h }).then(ok).then(r => r[0]),
    list: (n = 60) => fetch(`${URL_}?select=id,body,created_at&order=created_at.desc&limit=${n}`, { headers: h }).then(ok)
  };
})();
