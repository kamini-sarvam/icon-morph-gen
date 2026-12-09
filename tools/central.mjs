// Downloads Central Icons with your licence key and turns them into the tool's icon format.
// Run from the project folder:  node tools/central.mjs
// Reads .env (CENTRAL_LICENSE_KEY, CENTRAL_VARIANT, CENTRAL_ICONS) and writes central-icons.json,
// which the tool loads as a "Central icons" set. Both .env and central-icons.json stay off GitHub.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..');
const env = {};
const envFile = join(root, '.env');
if (!existsSync(envFile)) fail('No .env file found in the project folder.');
for (const line of readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
}
const key = env.CENTRAL_LICENSE_KEY, variant = env.CENTRAL_VARIANT || 'round-filled-radius-2-stroke-1.5';
const want = (env.CENTRAL_ICONS || 'all').trim().toLowerCase();
if (!key) fail('Paste your licence key after CENTRAL_LICENSE_KEY= in .env, then run this again.');
if (!/^[a-z0-9.-]+$/.test(variant)) fail(`CENTRAL_VARIANT "${variant}" does not look like a Central style name.`);

function fail(msg) { console.error('\n' + msg + '\n'); process.exit(1); }

// 1. install the Central package (its installer checks the licence key), plus React to render the icons
const pkg = `@central-icons-react/${variant}`;
if (!existsSync(join(here, 'package.json'))) writeFileSync(join(here, 'package.json'), JSON.stringify({ name: 'central-tools', private: true, type: 'module' }, null, 4));
console.log(`Installing ${pkg} …`);
try {
    execFileSync('npm', ['install', pkg, 'react', 'react-dom', 'svgpath', '--no-audit', '--no-fund', '--loglevel=error'],
        { cwd: here, stdio: 'inherit', env: { ...process.env, CENTRAL_LICENSE_KEY: key } });
} catch { fail('The install failed. Check the licence key and the style name in .env.'); }

// 2. render each icon to SVG and keep its filled shapes, scaled to the tool's 256 × 256 grid
const req = createRequire(join(here, 'package.json'));
const React = req('react'), { renderToStaticMarkup } = req('react-dom/server'), svgpath = req('svgpath');
const dir = join(here, 'node_modules', pkg);
const names = readdirSync(dir).filter(f => /^Icon[A-Z0-9]/.test(f)).map(f => f.replace(/\.(m?js|d\.ts)$/, '')).filter((v, i, a) => a.indexOf(v) === i);
const kebab = s => s.replace(/^Icon/, '').replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();
const wanted = want === 'all' ? null : new Set(want.split(',').map(s => s.trim().replace(/\s+/g, '-')).filter(Boolean));
let index = {};
try { index = JSON.parse(readFileSync(join(dir, 'icons-index.json'), 'utf8')); } catch {}
// Central's own categories and search words; an icon listed in several categories keeps the first
const catOf = {}, aliases = index.iconAliases || {};
for (const [c, v] of Object.entries(index.categories || {})) for (const ic of (v.icons || [])) if (!catOf[ic]) catOf[ic] = c;

const attr = (tag, a) => { const m = tag.match(new RegExp(`\\s${a}="([^"]*)"`)); return m ? m[1] : null; };
const shapeToPath = tag => {
    const t = tag.match(/^<(\w+)/)[1], n = a => +(attr(tag, a) || 0);
    if (t === 'path') return attr(tag, 'd');
    if (t === 'circle' || t === 'ellipse') { const cx = n('cx'), cy = n('cy'), rx = t === 'circle' ? n('r') : n('rx'), ry = t === 'circle' ? n('r') : n('ry'); return `M${cx - rx},${cy}a${rx},${ry} 0 1,0 ${rx * 2},0a${rx},${ry} 0 1,0 ${-rx * 2},0Z`; }
    if (t === 'rect') { const x = n('x'), y = n('y'), w = n('width'), h = n('height'), r = Math.min(n('rx') || n('ry'), w / 2, h / 2);
        return r ? `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}Z` : `M${x},${y}h${w}v${h}h${-w}Z`; }
    return null;
};
const rows = [], skipped = [], found = new Set();
for (const comp of names) {
    const name = kebab(comp);
    if (wanted && !wanted.has(name)) continue;
    found.add(name);
    let mod; try { mod = req(join(dir, comp)); } catch { skipped.push(name); continue; }
    const C = mod[comp] || mod.default || Object.values(mod).find(v => typeof v === 'function' || typeof v === 'object');
    if (!C) { skipped.push(name); continue; }
    const svg = renderToStaticMarkup(React.createElement(C, { size: 24 }));
    const vb = (attr(svg, 'viewBox') || '0 0 24 24').split(/[\s,]+/).map(Number), k = 256 / Math.max(vb[2], vb[3]);
    // Central draws each icon as a mask: a black square, then the icon's shapes in white inside a <g>.
    // Only those inner shapes are the icon; the square and the masked rectangle are not.
    const mk = svg.match(/<mask\b[^>]*>([\s\S]*?)<\/mask>/), body = mk ? (mk[1].match(/<g\b[^>]*>([\s\S]*)<\/g>/) || [, ''])[1] : svg;
    const ds = [], eo = [];
    for (const tag of body.match(/<(path|circle|ellipse|rect)\b[^>]*>/g) || []) {
        const fill = attr(tag, 'fill'), stroke = attr(tag, 'stroke');
        if (fill === 'none' || (stroke && stroke !== 'none' && !fill)) continue; // outline-only strokes cannot be filled with dots
        if (fill && /^(#000|#000000|black)$/i.test(fill)) continue; // a black shape would be a cut-out; none in Central today
        const d = shapeToPath(tag); if (!d) continue;
        ds.push(svgpath(d).translate(-vb[0], -vb[1]).scale(k).round(2).toString());
        eo.push(/evenodd/.test(attr(tag, 'fill-rule') || '') ? 1 : 0);
    }
    if (!ds.length) { skipped.push(name); continue; }
    const al = aliases[comp], tags = [name.replace(/-/g, ' '), ...(Array.isArray(al) ? al : typeof al === 'string' ? [al] : [])].join(' ').toLowerCase();
    const cat = catOf[comp] || 'Other';
    rows.push(eo.some(Boolean) ? [name, cat, tags, ds, eo] : [name, cat, tags, ds]);
}
if (wanted) { const miss = [...wanted].filter(w => !found.has(w)); if (miss.length) console.log(`Not found in Central: ${miss.join(', ')}`); }
writeFileSync(join(root, 'central-icons.json'), JSON.stringify(rows));
console.log(`\nSaved ${rows.length} Central icons to central-icons.json.` + (skipped.length ? ` Skipped ${skipped.length} that are outline-only: ${skipped.slice(0, 12).join(', ')}${skipped.length > 12 ? ' …' : ''}` : ''));
