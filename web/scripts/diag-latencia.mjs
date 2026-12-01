// Diagnóstico: ¿publica XM flujos por línea, enlace o área?
const H = { 'Content-Type': 'application/json', 'User-Agent': 'ColRed/0.1 (https://colred.org)' };
const post = async (ep, body) => (await fetch(`https://servapibi.xm.com.co/${ep}`, { method: 'POST', headers: H, body: JSON.stringify(body) })).json();
const lst = await post('lists', { MetricId: 'ListadoMetricas', Entity: 'Sistema' });
const items = (lst.Items || []).flatMap(i => i.ListEntities || []).map(e => e.Values || e);
const ents = {}; items.forEach(v => { ents[v.Entity] = (ents[v.Entity] || 0) + 1; });
console.log('Entidades:', JSON.stringify(ents));
const pick = items.filter(v => /flujo|intercamb|enlace|linea|línea|transf|area|área|subarea|limit|import|export|congest|restric/i.test(v.MetricId + ' ' + v.MetricName + ' ' + v.Entity));
for (const v of pick) console.log(`${v.MetricId.padEnd(26)} ${String(v.Entity).padEnd(10)} ${String(v.Type).padEnd(16)} ${v.MetricName} [${v.MetricUnits}]`);
// muestra entidades de las métricas por Area/Subarea/Enlace
const day = new Date(Date.now() - 5 * 3600e3 - 3 * 864e5).toISOString().slice(0, 10);
for (const v of pick.filter(v => /Area|Subarea|Enlace/i.test(v.Entity)).slice(0, 12)) {
  const ep = v.Type === 'HourlyEntities' ? 'hourly' : 'daily';
  try { const j = await post(ep, { MetricId: v.MetricId, StartDate: day, EndDate: day, Entity: v.Entity, Filter: [] });
    const codes = (j.Items || []).flatMap(i => (i.HourlyEntities || i.DailyEntities || []).map(e => e.Values?.code ?? e.Code ?? e.Values?.Name ?? e.Id));
    console.log(`  ${v.MetricId}/${v.Entity} ${day}: ${codes.length} → ${[...new Set(codes)].slice(0, 15).join(', ')}`);
  } catch (e) { console.log('  ERROR', v.MetricId, e.message); }
}
