/* page-index.js - WHICH SECTION YOU ARE IN, on any screen that carries an index
   of its own headings. Stage 12, step 11.

   WHY IT EXISTS. Six service pages had three answers to one question and none of
   them answered «where am I»: `content-delivery` and `content-returns` put a
   numbered box at the top of the flow, `content-legal` put a sticky strip of
   pills under the header, and `content-about` had three anchored headings and no
   index at all. The box and the strip are CARRIERS and they stay two, for a
   reason measured in `info-page.css`. The mark is a MECHANISM, and a mechanism
   written per-page is the defect this repository has a chapter about, so it is
   written once, here, and it drives both carriers.

   `aria-current="location"`, NOT `"page"`. `page` says «this link points at the
   document you are reading»; ARIA's `location` says «the current location within
   a page, such as a table of contents entry», which is literally this. The
   cabinet rail keeps `page` and is untouched.

   THE THREE WRONG VERSIONS, kept because each one reads as correct:

   1. IntersectionObserver. It is what everyone writes and it answers the wrong
      question: an observer reports CROSSINGS, and «which one is current» has to
      be reconstructed from them - which is fine while you scroll and wrong at
      every moment nothing crossed, including the first paint, a page opened at a
      hash, and a viewport tall enough to hold three sections at once. The
      invariant this pass owes is «exactly one, at every scroll position», and a
      function of position is computed FROM position.
   2. `el.offsetTop`. Correct until a heading sits inside a positioned ancestor,
      after which it is measured from the wrong origin and the mark drifts by
      whatever that ancestor's own top is. `getBoundingClientRect().top + scrollY`
      is the document coordinate on every page.
   3. «the first target whose top is at or below the fold». That marks the
      section you are about to REACH, not the one you are reading, so the index
      runs one entry ahead of the page for its whole length. The line is the same
      line the browser lands an anchor on - the published header height, which
      `base.css` uses for `scroll-padding-top` and `chip.css` for its sticky top -
      and the current section is the LAST one that has crossed it. */

/* The index is FOUND, not named: any `nav` holding two or more in-page links
   whose targets exist. `.info-toc` and `.chips--sticky` both answer that today,
   and a carrier invented next month answers it without editing this file. A
   breadcrumb does not - its links leave the page. */
function uivIndexNavs(root){
  var scope = root || document;
  return [].slice.call(scope.querySelectorAll('nav')).map(function(nav){
    var links = [].slice.call(nav.querySelectorAll('a[href^="#"]')).map(function(a){
      var id = a.getAttribute('href').slice(1);
      return { a: a, el: id ? document.getElementById(id) : null };
    }).filter(function(p){ return p.el; });
    return { nav: nav, links: links };
  }).filter(function(g){ return g.links.length > 1; });
}

/* THE LINE IS NOT COMPUTED HERE, IT IS READ. The first draft added the published
   header height to a 24 typed in this file, which is the same relation `base.css`
   writes for `scroll-padding-top` - two editions of one number, and the rule of
   this repository is that a value moves rather than being derived twice. So the
   pass asks the scrollport where an anchor LANDS, and calls that the reading
   line. Then «which section is current» and «which section a click takes you to»
   cannot drift apart: they are the same declaration. */
function uivIndexLine(){
  var v = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  return isNaN(v) ? 81 : v;   /* 57 + 24, the no-header fallback of that same rule */
}

/* WHAT THE LANDING HAS TO CLEAR, published by the thing that causes it. A carrier
   pinned ABOVE the text - the product page's tab shelf, the legal page's strip of
   pills - stands between the header and the heading a click jumps to, and
   `scroll-padding-top` in `base.css` knew only about the header. Measured before
   this line existed: on `product` at 1280 the padding cleared 137px while the
   shelf's bottom edge sat at 171, so every tab parked its own heading 34px behind
   the strip that took you there, and all three sections of `content-legal` did
   the same.

   A BAR CONTRIBUTES, A RAIL DOES NOT, and the two are told apart by what they
   stand over rather than by a number: a bar is as wide as the column beneath it,
   a rail stands beside that column and takes a quarter of it. Publishing the
   rail's height would push every landing down by its 221px for no reason. */
function uivIndexShelf(groups){
  var h = 0;
  groups.forEach(function(g){
    if (getComputedStyle(g.nav).position !== 'sticky') return;
    var box = g.nav.parentElement;
    if (!box || g.nav.offsetWidth < box.clientWidth * 0.9) return;   /* a rail, not a bar */
    h = Math.max(h, g.nav.offsetHeight);
  });
  document.documentElement.style.setProperty('--shell-shelf-h', h + 'px');
}

function uivIndexMark(groups){
  /* the shelf FIRST, because the line below is read from `scroll-padding-top` and
     that declaration reads what this publishes. The other order marks the first
     paint one shelf-height too high and only corrects itself on the first scroll. */
  uivIndexShelf(groups);
  var line = scrollY + uivIndexLine() + 1;
  /* THE `atFoot` CLAMP WAS WRITTEN AND THEN REMOVED, and that is the entry worth
     keeping. It read «at the bottom of the document, force the last entry», and
     the reasoning was that a final section shorter than the viewport can never
     bring its own top up to the line. Correct in general, and on this product it
     covered NOTHING: `tools/page-index.mjs` was run with the branch deleted and
     stayed green on all four carriers, because every one of them has a related-
     links row and a footer under the last section. An exception that covers no
     case fails as loudly here as an undeclared one, so it is gone - and the
     instrument's `foot` row is the tripwire that asks for it back BY NAME, on the
     first page whose tail is genuinely short. It would also have lied on a page
     whose last two sections both fit in the closing viewport. */
  groups.forEach(function(g){
    var cur = 0;
    for (var i = 0; i < g.links.length; i++){
      var top = g.links[i].el.getBoundingClientRect().top + scrollY;
      if (top <= line) cur = i;
    }
    g.links.forEach(function(p, i){
      if (i === cur) p.a.setAttribute('aria-current', 'location');
      else p.a.removeAttribute('aria-current');
    });
  });
}

function uivPageIndex(root){
  var groups = uivIndexNavs(root);
  if (!groups.length) return 0;
  var queued = false;
  var tick = function(){
    if (queued) return;
    queued = true;
    requestAnimationFrame(function(){ queued = false; uivIndexMark(groups); });
  };
  /* re-entrant: a second call replaces the first pass's listeners rather than
     stacking a second set on top of them. */
  if (uivPageIndex.off) uivPageIndex.off();
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  /* the header publishes its height on its own schedule and a webfont can still
     be swapping when this runs, so the first mark is re-taken once at `load`
     rather than trusted from parse time. */
  addEventListener('load', tick);
  uivPageIndex.off = function(){
    removeEventListener('scroll', tick);
    removeEventListener('resize', tick);
    removeEventListener('load', tick);
  };
  uivIndexMark(groups);
  return groups.length;
}
