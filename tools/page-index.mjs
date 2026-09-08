/* page-index.mjs - THE IN-PAGE INDEX, asked of the browser at more than one
   scroll position. Stage 12, step 11.

   THE QUESTION, BOTH WAYS. `design/system/page-index.js` marks the section you
   are reading on any screen carrying an index of its own headings. A pass like
   that is invisible in the source - nothing in any html says `aria-current`, and
   nothing in any stylesheet says which entry gets the bar - so the only place it
   can be checked is a live document, at a scroll position that is not zero.

     MEMBERSHIP  every page that HAS an index: exactly one entry is current at
                 every sampled position, and it is the entry whose section the
                 reading line stands in.
     EXISTENCE   every page that has FLOOR or more anchored sections in `main`
                 and NO index at all. `content-about` was exactly this and no
                 instrument in `tools/` could see it: three headings with ids
                 since the grey layer and nothing pointing at them.
     LANDING     a click on an entry must not park its heading under the sticky
                 header. Measured by letting the browser do the jump.

   THE THREE WRONG VERSIONS:

   1. SAMPLED ONLY scrollY = 0. Every page came back green, and it had to: at the
      top of a document the first entry is current by construction, whatever the
      pass computes. A check of a scroll-dependent value at one scroll position
      is the «zero from an instrument that cannot see the class» this repository
      names by that phrase.
   2. ASKED ONLY THE PAGES THAT HAVE AN INDEX. The whole membership half was
      green while `content-about` carried three anchored headings and no index -
      the very case the work was started for. A declared list is asked both ways
      or it is not asked.
   3. COUNTED `[aria-current]` OVER THE DOCUMENT. Two per page on every screen,
      because the stand's own rail marks the open screen with `aria-current` and
      the breadcrumb marks the last crumb. The count belongs to the index nav.

   HOW IT WAS TURNED RED, and one of the four came back GREEN, which is the
   useful one:
     - the mark one entry behind (`<= line` widened): 4 rows of `content-delivery`
       failed, naming the position and both indexes;
     - `content-about` stripped of its index again: EXISTENCE named it;
     - `scroll-padding-top: 0` in `base.css`: all five headings of
       `content-delivery` came back covered by the header;
     - the shelf's height taken back out of `scroll-padding-top`: all six tabs of
       `product` came back covered by `nav.pdp-tabs`;
     - `atFoot` deleted from `page-index.js`: STILL GREEN. That branch defended a
       last section shorter than the closing viewport, and no carrier in this
       product has one. It was removed rather than kept as a comfort, and the
       `foot` row above is what asks for it back by name.

   WHAT IS EXCLUDED IS A MECHANISM, NOT A FOLDER, and the first draft got that
   wrong. It skipped `design/kit/*` and `design/concept/*` by path, which is a
   guess dressed as a rule: `design/overview.html` sits in neither and failed on
   the same thing - `.nav-roadmap`, the sidebar the ROOT `/_nav.js` builds from
   the registry. That sidebar is the stand's own index, it marks the open page
   rather than the section under the reading line, and it appears on 200 showcase
   pages and one product hub alike. So the exclusion names the carrier: a page
   whose sections are already listed by a REGISTRY sidebar - `.nav-roadmap`,
   `#kitnav`, anything inside `#sidebar` - has an index, built elsewhere, and is
   out of both halves of this check. The count is printed, so the exemption
   cannot quietly grow to cover a product screen.

   AND AN INDEX THAT IS NOT A `nav` IS REPORTED, because the finder's scope is
   itself a rule. `content-faq` carried six section links in a `<div
   aria-label="Розділи">` - `aria-label` on a bare div names nothing, no
   assistive technology reads it as navigation, and the pass could not see it
   either. One class of defect, found because the instrument could not find the
   markup rather than in spite of it. */

import * as l from './lib.mjs';
import { Conn, newSession, visit } from './cdp.mjs';

const FLOOR = 3;   /* anchored sections from which a page owes an index. Measured
                      over the six service pages: delivery 5, returns 4, legal 3,
                      about 3, guarantee 1, contacts 0 - so the floor separates the
                      four that need one from the two that do not, and it is the
                      same «three» the ladder uses for a pattern. */

const CENSUS = process.argv.includes('--census');
const pages = l.subject(process.argv.slice(2));

const EXPR = `(async () => {
  const kill = document.createElement('style');
  kill.textContent = 'html{ scroll-behavior: auto !important; }';
  document.head.appendChild(kill);
  const frame = () => new Promise(r => requestAnimationFrame(() => r(1)));
  const settle = async () => { await frame(); await frame(); await frame(); };

  const main = document.querySelector('main') || document.body;
  const anchored = [...main.querySelectorAll('h2[id], h3[id], section[id]')].length;

  /* the registry sidebar is the stand's index of PAGES, not this page's index of
     its own sections - excluded by what builds it, not by where it lives */
  const REGISTRY = 'nav.nav-roadmap, #kitnav, #sidebar nav';
  const registry = !!document.querySelector(REGISTRY);
  const groups = [...document.querySelectorAll('nav')]
    .filter(n => !n.matches(REGISTRY) && !n.closest('#sidebar'))
    .map(nav => {
    const raw = [...nav.querySelectorAll('a[href^="#"]')];
    const links = raw.map(a => ({ a, id: a.getAttribute('href').slice(1) }));
    return { nav, links: links.filter(x => x.id && document.getElementById(x.id)),
      dead: links.filter(x => x.id && !document.getElementById(x.id)).map(x => x.id) };
  }).filter(g => g.links.length > 1 || g.dead.length);

  const index = groups.filter(g => g.links.length > 1);
  const dead = groups.flatMap(g => g.dead);
  /* an index outside a nav element: the links are there, the landmark is not.
     No backtick in this comment - it lives inside a template literal, and
     accept.mjs paid for that lesson once already. */
  const loose = [...main.querySelectorAll('*')].filter(e => {
    if (e.tagName === 'NAV' || e.closest('nav')) return false;
    const kids = [...e.children].filter(c => c.tagName === 'A' &&
      (c.getAttribute('href') || '').startsWith('#') &&
      document.getElementById(c.getAttribute('href').slice(1)));
    return kids.length > 1;
  }).map(e => e.tagName.toLowerCase() + '.' + (e.className || '?'));
  if (!index.length) return { registry, anchored, indexes: 0, dead, loose, rows: [], land: [] };

  const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const cur = g => {
    const on = g.links.filter(x => x.a.hasAttribute('aria-current'));
    return { n: on.length, i: on.length === 1 ? g.links.indexOf(on[0]) : -1 };
  };
  const topOf = el => Math.round(el.getBoundingClientRect().top + scrollY);
  const goto = async y => { scrollTo(0, y); await settle(); };

  const rows = [];
  for (const g of index) {
    const label = (g.nav.getAttribute('aria-label') || g.nav.className || 'nav');
    /* position 0, and it proves only that the pass ran */
    await goto(0);
    let c = cur(g);
    rows.push({ label, at: 'top', want: 0, got: c.i, n: c.n, skip: false });
    /* forty pixels INSIDE each section: the reading line stands in section k, so
       section k is current. This is the semantic, not the implementation. */
    for (let k = 0; k < g.links.length; k++) {
      const want = topOf(g.links[k].el || document.getElementById(g.links[k].id)) - line + 40;
      await goto(Math.max(0, want));
      const reached = Math.abs(scrollY - Math.max(0, want)) <= 1;
      c = cur(g);
      rows.push({ label, at: 'sec' + k, want: k, got: c.i, n: c.n, skip: !reached });
    }
    /* the foot: the last entry must be reachable even when its section is
       shorter than the viewport */
    await goto(document.documentElement.scrollHeight);
    c = cur(g);
    rows.push({ label, at: 'foot', want: g.links.length - 1, got: c.i, n: c.n, skip: false });
  }

  /* LANDING - the browser does the jump, and the header is measured where it
     actually is rather than where a token says it should be. */
  const land = [];
  for (const g of index) {
    for (const x of g.links) {
      await goto(0);
      location.hash = '#' + x.id;
      await settle(); await settle();
      /* IS THE HEADING ACTUALLY VISIBLE - asked of the paint, not of a box model.
         Two drafts measured a stack of pinned boxes and both needed a threshold
         to decide which ones count: the first took the header only and passed the
         product page, where the tab shelf stands UNDER the header and hid the
         very heading its tab jumped to; the second took every pinned box within
         8px of the top, and the shelf sits at 113, so it was invisible again.
         A threshold that has to be guessed is the sign the question is wrong.
         The question is whether anything is painted over the landing point, and
         the browser answers that directly. No backtick in this comment. */
      const el = document.getElementById(x.id);
      const b = el.getBoundingClientRect();
      const t = Math.round(b.top);
      const px = Math.min(innerWidth - 2, Math.round(b.left) + 6);
      const py = Math.round(b.top) + Math.min(8, Math.round(b.height / 2));
      const hit = py > 0 ? document.elementFromPoint(px, py) : null;
      const over = hit && !el.contains(hit) && hit !== el
        ? (hit.tagName.toLowerCase() + '.' + (hit.className || '?')).slice(0, 40) : '';
      land.push({ id: x.id, top: t, over, clear: t >= 0 && !over });
    }
  }
  history.replaceState(null, '', location.pathname);
  return { registry, anchored, indexes: index.length, dead, loose, rows, land,
    labels: index.map(g => (g.nav.getAttribute('aria-label') || g.nav.className) + ' x' + g.links.length) };
})()`;

const srv = await l.serve();
const ch = await l.chrome('page-index');
const conn = await Conn.open(ch.wsUrl);
const s = await newSession(conn);

let bad = 0, withIndex = 0, missing = [], checked = 0, skipped = 0, registryPages = 0;
for (const p of pages) {
  let r;
  try {
    r = await visit(conn, s.sessionId, `${srv.base}/design/${p}.html`, 1280, 900, EXPR, s.inflight);
  } catch (e) { console.log('ПАДІННЯ  ' + p + '  ' + String(e).slice(0, 200)); bad++; continue; }

  if (r.registry) { registryPages++; continue; }
  if (r.indexes) withIndex++;
  if (!r.indexes && r.anchored >= FLOOR) {
    missing.push(p + ' (' + r.anchored + ' розділів з id, покажчика немає)');
    bad++;
  }
  if (r.dead.length) { console.log('МЕРТВЕ ПОСИЛАННЯ  ' + p + '  #' + r.dead.join(' #')); bad++; }
  if (r.loose && r.loose.length) {
    console.log('ПОКАЖЧИК НЕ В <nav>  ' + p + '  ' + r.loose.join(' · ')); bad++;
  }

  const wrong = r.rows.filter(x => !x.skip && (x.n !== 1 || x.got !== x.want));
  checked += r.rows.filter(x => !x.skip).length;
  skipped += r.rows.filter(x => x.skip).length;
  const dark = r.land.filter(x => !x.clear);
  if (wrong.length || dark.length) {
    bad++;
    console.log('ЗБІЙ  ' + p);
    wrong.slice(0, 8).forEach(x => console.log('   ' + x.label + ' @' + x.at +
      '  очікували ' + x.want + ', позначено ' + x.got + ', позначених ' + x.n));
    dark.slice(0, 8).forEach(x => console.log('   #' + x.id + ' після переходу не видно: top ' +
      x.top + (x.over ? ', зверху ' + x.over : '')));
  } else if (CENSUS && (r.indexes || r.anchored)) {
    console.log('OK   ' + p.padEnd(24) + ' розділів ' + String(r.anchored).padStart(2) +
      '  покажчиків ' + r.indexes + '  ' + (r.labels || []).join(' · '));
  }
}
conn.close?.(); ch.stop(); srv.stop();

if (missing.length) {
  console.log('РОЗДІЛИ Є, ПОКАЖЧИКА НЕМАЄ (' + missing.length + '):');
  missing.forEach(m => console.log('   ' + m));
}
console.log('поза перевіркою: ' + registryPages + ' сторінок, чий покажчик будує реєстр ' +
  '(.nav-roadmap, #kitnav, #sidebar) - вітрина, концепт і хаб продукту');
console.log('\n' + pages.length + ' сторінок · ' + withIndex + ' з покажчиком · ' +
  checked + ' замірів позиції' + (skipped ? ' · ' + skipped + ' позицій недосяжні (сторінка коротша)' : '') +
  ' · збоїв: ' + bad);
process.exit(bad ? 1 : 0);
