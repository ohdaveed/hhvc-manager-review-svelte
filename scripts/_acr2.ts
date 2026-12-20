import { allPages } from '../src/lib/data/index.ts';
const want = new Set(process.argv.slice(2));
const skip = new Set(['unverifiedReason','creator','license','karl','editorStatus','editorNote','href','url','buttonUrl','src','slug','id','cardClass','type','credit']);
function walk(v: any, page: string, key = '') {
  if (typeof v === 'string') {
    if (skip.has(key)) return;
    const s = v.replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/\S+/g, '');
    for (const m of s.matchAll(/\b[A-Z][A-Z0-9]{1,}s?\b/g)) if (want.has(m[0].replace(/s$/,'')) || want.has(m[0])) console.log(`${m[0]}\t${page}\t${key}\t…${s.slice(Math.max(0,m.index!-60), m.index!+60).replace(/\s+/g,' ')}…`);
  } else if (Array.isArray(v)) v.forEach((x) => walk(x, page, key));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, page, k);
}
for (const p of allPages as any[]) walk(p, p.slug.replace('sf.gov/',''));
