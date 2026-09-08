/* scrollstory.js - the scroll makes the films move and the layers arrive, and
   nothing else does. Loaded by the screens that carry a `.story` section, next to
   theme.js and fields.js. Written at 12.20 for node 5.0, rewritten at 12.21.

   WHAT CHANGED AT 12.21, AND WHY IT IS THE WHOLE POINT. The first build ran two
   clocks on one screen. The film was scrubbed continuously - scroll position
   picked the frame, sixty times a second. The claims were switched by an
   IntersectionObserver, which is a BOOLEAN: it fires once when a box crosses a
   line, adds a class, and leaves a 330ms CSS transition to play out on its own
   clock while the person keeps scrolling on theirs. The film glided and the text
   snapped, and the owner called it «рвано», which is exactly what it was. No
   easing curve could have fixed it, because the two were not measuring the same
   thing. Now they are: every layer is a function of where it is on the screen,
   read fresh each frame from its own rectangle.

   THREE THINGS THIS FILE REFUSES TO DO.

   1. It writes PROGRESS, never APPEARANCE. The three numbers it publishes are
      unitless and carry no opinion: `--story-q` on a canvas is how far into its own
      slice that reel is, `--story-t` on a layer is its envelope and `--story-u` is its
      signed position. How far a layer travels, how fast it fades, what it fades
      to and in what order its parts arrive are all decided in `scrollstory.css`
      behind tokens - so the theme, the reduced-motion override and `motion.md`
      still reach every one of them. A number typed HERE would be a number none of
      the three could reach. The only other word in the script's vocabulary is one
      class name, `is-live` on the section.

   2. It never runs where it would be wrong. Below `--bp-shell-wide` there is no
      pinned stage to scrub, so no sheet is even requested - the check is
      `matchMedia`, re-asked on `change`, because a person who drags a window wide
      has not reloaded the page. Under `prefers-reduced-motion` it does not scrub
      either: the poster stays and the layers are simply shown.

   3. It never asks for a sheet before it is nearly due, and never assumes one
      arrived. A canvas is left with no `--story-q` at all
      until its sheet has decoded and a frame is actually on it, and with no
      `--story-q` the css leaves it transparent over a real <img>. That is the
      difference between a slow page and a broken one.

   THE CLAIMS PARK, THE HERO LEAVES - 12.23. Until then every layer owned a screen
   and handed it back: it rose, held, and faded out again as the next one came. The
   owner watched that and asked for the other thing - «одна доскроллилась и такая
   оп остановилась, потом другая подтянулась» - so a claim now arrives at its own
   point in the scroll and STAYS, and by the end of the story all of them stand on
   the board at once. The value clamps at 1 and there is no branch back down.

   The title card is the exception and it is the only one: it is a hero, it belongs
   to the first screen, and it goes with it. LEAVE and FADE are where it starts and
   how long it takes, both measured in SCREENS rather than in pixels or seconds, so
   they mean the same thing on any monitor. Smoothstep on both shoulders is what
   stops an arrival having a corner in it.

   `--story-u` IS WHAT IS LEFT OF THE ARRIVAL, so a layer that is half faded is half
   travelled - one number, never two clocks. It reaches zero when the layer is home
   and stays there, which is why nothing bounces: there is no return trip to make.

   THE PROGRESS IS READ FROM THE STAGE'S OWN STICKY OFFSET rather than guessed from
   the section: `top` is what the stage sticks at, and the moment `rect.top === top`
   is the moment the first film should be at frame zero. Written as `-rect.top /
   height` it would have been off by exactly that offset, which is the kind of error
   that looks like «the last frame never quite arrives».

   THE SMOOTHING IS A LERP AT 0.14 PER FRAME, and it applies to the FILM ONLY. A
   trackpad delivers scroll in lumps, and drawing the lumped frame index makes the
   box fill in visible steps; the lerp is what turns that back into a glide. The
   layers are not lerped and must not be: their position is already continuous, and
   smoothing it would float the type off the scroll it is supposed to belong to.
   The lerp is a RATIO rather than a duration, and it belongs to the input device
   rather than to the product - which is why it is not a token. */
(function () {
  var W = window, D = document;
  if (!W.matchMedia || !W.requestAnimationFrame) return;

  var wide = W.matchMedia('(min-width: 860px)');
  var still = W.matchMedia('(prefers-reduced-motion: reduce)');
  var LERP = 0.14;
  var LEAVE = 0.30, FADE = 0.55;

  /* one number in, one number out, and the corner taken off both ends. */
  function ease(a) {
    a = a < 0 ? 0 : a > 1 ? 1 : a;
    return a * a * (3 - 2 * a);
  }

  /* THE PLATE'S PARTS GET THEIR POSITION ONCE, at set-up, and never again: `--i`
     is where a child sits inside its plate and `--w` is where a word sits inside
     a heading. Both are STRUCTURE rather than state - they do not change while
     the page is scrolled - so writing them every frame would be sixty times the
     work for the same answer. The css turns them into a delay; how long a step is
     lives there, behind the same envelope the layer itself reads. */
  function index(el) {
    var plate = el.querySelector('.story-card') || el;
    [].forEach.call(plate.children, function (kid, i) {
      kid.style.setProperty('--i', i);
      if (/^H[1-6]$/.test(kid.tagName)) {
        [].forEach.call(kid.querySelectorAll('span'), function (word, w) {
          word.style.setProperty('--w', w);
        });
      }
    });
  }

  /* THE ENVELOPE IS READ FROM PROGRESS NOW, NOT FROM A RECTANGLE, and that had to
     change with the shape. While every claim owned its own 100svh row, its own
     rectangle told the truth: where it was on the screen WAS how far along it was.
     Parked on one pinned board the rectangles never move, so they say nothing.
     What moves is the scroll, and the scroll is `p`.

     THE TITLE CARD LEAVES AND THE CLAIMS DO NOT, and that asymmetry is the whole
     of 12.23. The card is a hero: it belongs to the first screen and goes with it.
     A claim arrives at its own point and then STAYS at full strength for the rest
     of the story - the value clamps at 1 and there is no branch back down. So the
     end of the section holds all five at once.

     THE WINDOWS ARE CUT FROM THE SCREEN COUNT rather than typed. `S` is how many
     screens the story has, so `p * S` is «which screen are we on», and claim k
     starts arriving nine tenths of the way into screen k and is fully in a little
     over half a screen later. Change the number of claims and every window moves
     with it, because none of them is a number. */
  function layers(sec) {
    var els = [].slice.call(sec.querySelectorAll('.story-lead, .story-beat'));
    if (!els.length) return null;
    els.forEach(index);
    var S = els.length;
    sec.style.setProperty('--story-screens', S);
    return function (p) {
      var screen = p * S, claim = 0;
      for (var k = 0; k < els.length; k++) {
        var el = els[k], t;
        if (el.classList.contains('story-lead')) {
          /* the hero: full, then gone, and it never comes back */
          t = 1 - ease((screen - LEAVE) / FADE);
        } else {
          /* A CLAIM COUNTS AMONG CLAIMS, NOT AMONG LAYERS, and that distinction
             cost a measured pass: numbered off the whole list, the first claim
             waited for the hero's screen to pass twice and the last one ran out
             of story before it arrived - `t` at the very bottom of the section
             was 0.07. The hero spends the first screen leaving; claim j starts a
             touch before screen j + 1 and is home a little over half a screen
             later, so the last one lands with room to spare rather than on the
             final pixel. */
          t = ease((screen - (claim + 0.95)) / 0.6);
          claim++;
        }
        el.style.setProperty('--story-t', t.toFixed(3));
        el.style.setProperty('--story-u', (1 - t).toFixed(3));
      }
    };
  }

  function reel(cv, lead) {
    var src = cv.getAttribute('data-sheet');
    var cols = +cv.getAttribute('data-cols');
    var n = +cv.getAttribute('data-frames');
    var from = parseFloat(cv.getAttribute('data-from'));
    var to = parseFloat(cv.getAttribute('data-to'));
    if (!src || !cols || !n || !(to > from) || !cv.getContext) return null;

    var ctx = cv.getContext('2d');
    var cw = cv.width, ch = cv.height;
    var sheet = new Image();
    var ready = false, asked = false, shown = -1;

    sheet.addEventListener('load', function () { ready = true; }, { once: true });

    return function (p) {
      /* THE SHEET IS ASKED FOR ONE SCREEN BEFORE IT IS DUE, and the lead is that
         relation rather than a number: `lead()` is the stage's own height divided
         by the section's travel, so it is exactly one screen of scrolling however
         many layers the story has. Six sheets at about a megabyte each is six
         megabytes if they all load at once, and five of them are for frames the
         person has not reached and may never reach. */
      if (!asked && p >= from - lead()) { asked = true; sheet.src = src; }
      if (!ready) return;
      var q = (p - from) / (to - from);
      if (q < 0 || q > 1) { cv.style.setProperty('--story-q', '0'); return; }
      var i = Math.round(q * (n - 1));
      if (i !== shown) {
        shown = i;
        ctx.drawImage(sheet, (i % cols) * cw, ((i / cols) | 0) * ch, cw, ch, 0, 0, cw, ch);
      }
      cv.style.setProperty('--story-q', q.toFixed(4));
    };
  }

  function run(sec) {
    var stage = sec.querySelector('.story-stage');
    var lead = function () {
      if (!stage) return 1;
      var span = sec.offsetHeight - stage.offsetHeight;
      return span > 0 ? stage.offsetHeight / span : 1;
    };
    var reels = [].map.call(sec.querySelectorAll('.story-film'), function (cv) {
      return reel(cv, lead);
    }).filter(Boolean);
    var paint = layers(sec);
    if (!paint && !reels.length) return;

    var target = 0, smooth = 0, running = false, idle = 0;

    function measure() {
      if (!stage) return 0;
      var top = parseFloat(W.getComputedStyle(stage).top) || 0;
      var span = sec.offsetHeight - stage.offsetHeight;
      if (span <= 0) return 0;
      var p = (top - sec.getBoundingClientRect().top) / span;
      return p < 0 ? 0 : p > 1 ? 1 : p;
    }

    /* THE LOOP KEEPS BREATHING FOR THREE FRAMES AFTER THE LAST MOVEMENT, and that
       is not a poll. A scroll event fires before every paint while a finger or a
       wheel is moving, so the layers are redrawn every frame that matters; the
       three-frame tail is what lets the film's lerp finish arriving after the
       scroll itself has stopped, without leaving a rAF running for ever. */
    function tick() {
      smooth += (target - smooth) * LERP;
      for (var k = 0; k < reels.length; k++) { reels[k](smooth); }
      if (paint) paint(target);
      if (Math.abs(target - smooth) > 0.0005) { idle = 0; } else { idle++; }
      if (idle < 3) { W.requestAnimationFrame(tick); } else { running = false; }
    }

    function onScroll() {
      target = measure();
      idle = 0;
      if (!running) { running = true; W.requestAnimationFrame(tick); }
    }

    smooth = target = measure();
    onScroll();
    W.addEventListener('scroll', onScroll, { passive: true });
    W.addEventListener('resize', onScroll);
    /* the sheets decode after this runs, so the first paint of each reel is asked
       for again on a timer rather than assumed - two draws, not a poll. */
    W.setTimeout(onScroll, 400);
    W.setTimeout(onScroll, 1600);
  }

  /* THE BLEED IS READ FROM THE CANVAS, NOT COMPUTED FROM THE VIEWPORT. `100vw`
     counts a classic scrollbar the canvas does not have, and a film 15px wider
     than the page it sits in is horizontal scroll on every screen. So the width
     comes off `.wf-canvas` itself, which is the frame the product is drawn in,
     and it is re-read on resize because it is a measurement and measurements go
     stale. No canvas (the kit stand has none) means no override, and the css
     falls back to the column it is already in. */
  function bleed(sec) {
    var canvas = sec.closest ? sec.closest('.wf-canvas') : null;
    if (!canvas) return;
    var set = function () {
      sec.style.setProperty('--story-bleed',
        Math.round(canvas.getBoundingClientRect().width) + 'px');
    };
    set();
    W.addEventListener('resize', set);
  }

  function start() {
    [].forEach.call(D.querySelectorAll('.story'), function (sec) {
      if (sec.dataset.story) return;
      if (!wide.matches) return;
      sec.dataset.story = '1';
      /* the bleed is layout and belongs to the wide layout, not to the motion:
         a person who asked for less movement still gets the full-width picture */
      bleed(sec);
      if (still.matches) return;
      sec.classList.add('is-live');
      run(sec);
    });
  }

  start();
  if (wide.addEventListener) { wide.addEventListener('change', start); }
  else if (wide.addListener) { wide.addListener(start); }
})();
