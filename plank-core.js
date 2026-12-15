// Gedeelde planklogica voor Skill Check en de Plank-mini-app.
// Eén plank per dag; dag A (voorkant) en B (hollow) wisselen elkaar af vanaf startDate.
// Een trede is gehaald zodra een hold het einddoel haalt; dan schuift de ladder door.
window.PK = (() => {
  const pad = n => String(n).padStart(2, '0');
  const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const dayNum = s => { const [y, m, d] = String(s).split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const best = (planks, id) => { let b = 0; Object.values(planks || {}).forEach(d => { if (d.ex === id) (d.holds || []).forEach(h => { if (h > b) b = h; }); }); return b; };
  const step = (planks, ladder) => { for (const st of ladder || []) if (best(planks, st.id) < st.goal) return st; return (ladder || []).slice(-1)[0] || null; };
  // Wat staat er vandaag: welke dag (A/B), welke trede, welk doel.
  function today(pplan, planks, t) {
    if (!pplan) return null; t = t || dkey(new Date());
    const doc = (planks || {})[t];
    const diff = dayNum(t) - dayNum(pplan.startDate || t);
    const key = doc?.day || (((diff % 2) + 2) % 2 === 0 ? 'A' : 'B'), ladder = pplan[key] || [];
    const st = (doc && ladder.find(x => x.id === doc.ex)) || step(planks, ladder);
    if (!st) return null;
    const prev = Object.values(planks || {}).filter(d => d.ex === st.id && d.date !== t).flatMap(d => d.holds || []);
    const pb = prev.length ? Math.max(...prev) : 0;
    return { key, ladder, st, target: Math.min(st.goal, pb ? pb + 5 : st.start), started: diff >= 0 };
  }
  // Een hold opslaan in de plank-gegevens (geeft nieuwe planks terug).
  function addHold(pplan, planks, secs, t) {
    t = t || dkey(new Date()); const p = today(pplan, planks, t); if (!p) return planks;
    const d = JSON.parse(JSON.stringify((planks || {})[t] || { date: t, day: p.key, ex: p.st.id, name: p.st.name, holds: [] }));
    d.holds.push(secs); return { ...(planks || {}), [t]: d };
  }
  function popHold(planks, t) {
    t = t || dkey(new Date()); if (!(planks || {})[t]) return planks;
    const d = JSON.parse(JSON.stringify(planks[t])); d.holds.pop(); return { ...planks, [t]: d };
  }
  return { dkey, best, step, today, addHold, popHold };
})();
