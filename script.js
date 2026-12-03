/* Shruti Singh — portfolio interactions. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var EMAIL = 'shrutisingh8302@gmail.com';
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  /* ---------- Theme ---------- */
  function theme() {
    // Dark is the default look; light is opt-in via the toggle.
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }
  function toggleTheme() {
    var next = theme() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    document.dispatchEvent(new Event('themechange'));
    return next;
  }
  $('.theme-toggle').addEventListener('click', toggleTheme);


  /* ---------- Footer year ---------- */
  $('#year').textContent = String(new Date().getFullYear());

  /* ---------- Mobile menu ---------- */
  var menu = $('#menu'), menuBtn = $('.menu-toggle');
  menuBtn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('#menu a').forEach(function (a) {
    a.addEventListener('click', function () { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
  });

  /* ---------- Scroll: nav border, progress bar, timeline fill ---------- */
  var nav = $('.nav'), bar = $('.progress'), tl = $('.timeline');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    nav.classList.toggle('scrolled', y > 8);
    bar.style.setProperty('--s', max > 0 ? (y / max).toFixed(4) : 0);
    if (tl) {
      var r = tl.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh * 0.65 - r.top) / r.height));
      tl.style.setProperty('--p', p.toFixed(3));
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- Active nav link ---------- */
  var links = $$('.menu a');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) secIO.observe(s); });
  }

  /* ---------- Reveal on scroll (with sibling stagger) ---------- */
  var reveals = $$('.reveal');
  reveals.forEach(function (el) {
    var sibs = $$(':scope > .reveal', el.parentElement);
    var i = sibs.indexOf(el);
    if (sibs.length > 2 && i > 0) el.style.setProperty('--d', Math.min(i * 0.07, 0.42) + 's');
  });
  var revealCallbacks = new Map();
  function onReveal(el, fn) { revealCallbacks.set(el, fn); }
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        var fn = revealCallbacks.get(e.target);
        if (fn) fn();
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
    setTimeout(function () { revealCallbacks.forEach(function (fn) { fn(); }); }, 0);
  }

  /* ---------- Counters ---------- */
  $$('.count').forEach(function (el) {
    var to = parseFloat(el.getAttribute('data-to'));
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var tile = el.closest('.reveal');
    if (!reduced) el.textContent = (0).toFixed(dec);
    var run = function () {
      if (reduced) { el.textContent = to.toFixed(dec); return; }
      var t0 = performance.now(), dur = 1400;
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur);
        var eased = 1 - Math.pow(1 - k, 3);
        el.textContent = (to * eased).toFixed(dec);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    };
    if (tile) onReveal(tile, run); else run();
  });

  /* ---------- Role typer ---------- */
  (function () {
    var el = $('.typer-text');
    if (!el || reduced) return;
    var words = ['backend engineer', 'AI agent builder', 'RAG plumber', 'guardrail enthusiast', 'technical writer'];
    var w = 0, i = words[0].length, deleting = true;
    function tick() {
      if (deleting) {
        i--;
        if (i <= 0) { deleting = false; w = (w + 1) % words.length; }
      } else {
        i++;
        if (i >= words[w].length) { deleting = true; el.textContent = words[w]; return setTimeout(tick, 2200); }
      }
      el.textContent = words[w].slice(0, Math.max(0, i));
      setTimeout(tick, deleting ? 40 : 75);
    }
    setTimeout(tick, 2600);
  })();

  /* ---------- Hero canvas: drifting "embedding space" ---------- */
  (function () {
    var canvas = $('.hero-canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var hero = $('.hero');
    var pts = [], W = 0, H = 0, dpr = 1, mouse = { x: -9999, y: -9999 }, running = true, raf;
    var dotColor, lineColor, accent;

    function readColors() {
      var cs = getComputedStyle(root);
      accent = cs.getPropertyValue('--accent-ink').trim() || '#6ea8ff';
      dotColor = cs.getPropertyValue('--dim').trim() || '#5d6478';
      lineColor = cs.getPropertyValue('--line-2').trim() || '#2d3343';
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(90, Math.round((W * H) / 16000));
      pts = [];
      for (var k = 0; k < n; k++) {
        pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.4 + .6 });
      }
    }
    function hexA(hex, a) {
      if (hex.charAt(0) !== '#') return hex;
      var h = hex.slice(1); if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
      var n = parseInt(h, 16);
      return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      var LINK = 120, MOUSE = 170;
      for (var a = 0; a < pts.length; a++) {
        var p = pts[a];
        if (!reduced) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          var mdx = mouse.x - p.x, mdy = mouse.y - p.y, md = Math.hypot(mdx, mdy);
          if (md < MOUSE) { p.x += mdx * .004; p.y += mdy * .004; }
        }
        for (var b = a + 1; b < pts.length; b++) {
          var q = pts[b], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < LINK) {
            ctx.strokeStyle = hexA(lineColor, (1 - d / LINK) * .9);
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        var dm = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        if (dm < MOUSE) {
          ctx.strokeStyle = hexA(accent, (1 - dm / MOUSE) * .55);
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = dm < MOUSE ? accent : dotColor;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running && !reduced) raf = requestAnimationFrame(frame);
    }
    function start() { if (!running) { running = true; frame(); } }
    function stop() { running = false; cancelAnimationFrame(raf); }

    readColors(); resize(); frame();
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { resize(); if (reduced) frame(); }, 150); });
    document.addEventListener('themechange', function () { readColors(); if (reduced) frame(); });
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -9999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { e[0].isIntersecting ? start() : stop(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  })();

  /* ---------- Hero agent trace (interactive approval) ---------- */
  (function () {
    var body = $('.trace-body');
    if (!body) return;
    var token = 0;

    function add(cls, text) {
      var li = document.createElement('li');
      li.className = cls || '';
      li.textContent = text;
      body.appendChild(li);
      return li;
    }
    async function type(li, text, t) {
      li.classList.add('cursor');
      for (var i = 1; i <= text.length; i++) {
        if (t !== token) return;
        li.textContent = text.slice(0, i);
        await sleep(reduced ? 0 : 32);
      }
      li.classList.remove('cursor');
    }
    function waitForApproval(t) {
      return new Promise(function (resolve) {
        var row = document.createElement('li');
        row.className = 'approve-row';
        row.innerHTML = '<button type="button" class="yes">approve ✓</button><button type="button" class="no">reject</button><span class="hint">auto-approve in <b>8</b>s</span>';
        body.appendChild(row);
        var left = 8, hint = row.querySelector('b');
        var iv = setInterval(function () {
          if (t !== token) { clearInterval(iv); return resolve(null); }
          left--; hint.textContent = left;
          if (left <= 0) finish('auto');
        }, 1000);
        function finish(v) { clearInterval(iv); row.remove(); resolve(v); }
        row.querySelector('.yes').addEventListener('click', function () { finish('you'); });
        row.querySelector('.no').addEventListener('click', function () { finish('reject'); });
      });
    }

    async function run() {
      var t = ++token;
      body.textContent = '';
      var step = async function (cls, text, ms) {
        if (t !== token) throw 0;
        add(cls, text);
        await sleep(reduced ? 0 : ms);
      };
      try {
        await type(add('cmd'), '$ agent run --ticket DEMO-1042', t);
        await step('dim', '  "VPN keeps disconnecting every ~30 min"', 500);
        await step('stage', '→ diagnose', 450);
        await step('', '  tool   check_device_health    ok   212ms', 420);
        await step('', '  tool   search_knowledge_base  ok   3 hits', 420);
        await step('dim', '  think  looks like an expiring client cert', 650);
        await step('stage', '→ fix      risk=medium  confidence=0.86', 450);
        await step('', '  plan   renew certificate, restart tunnel', 420);
        await step('warn', '  ⏸ needs approval before making a change', 200);
        if (t !== token) return;
        var verdict = reduced ? 'auto' : await waitForApproval(t);
        if (verdict === null || t !== token) return;
        if (verdict === 'reject') {
          await step('dim', '  ✕ rejected, nothing was changed', 450);
          await step('', '  handoff  escalated to engineer with full trace', 450);
          await step('done', '✓ stopped safely · that\'s the point', 0);
          return;
        }
        await step('ok', verdict === 'you' ? '  ✓ approved by you, thanks!' : '  ✓ approved by on-call engineer', 450);
        await step('', '  run    renew_certificate      ok', 550);
        await step('stage', '→ validate', 450);
        await step('', '  check  tunnel stable 15 min   ok', 500);
        await step('done', '✓ resolved · streamed live over SSE', 0);
      } catch (e) { /* replay cancelled this run */ }
    }

    $('.trace-replay').addEventListener('click', run);
    var started = false;
    if ('IntersectionObserver' in window) {
      var tio = new IntersectionObserver(function (e) {
        if (!started && e[0].isIntersecting) { started = true; setTimeout(run, 700); tio.disconnect(); }
      }, { threshold: 0.3 });
      tio.observe(body);
    } else { run(); }
  })();

  /* ---------- Text-to-SQL demo ---------- */
  (function () {
    var viz = $('.viz-sql');
    if (!viz) return;
    var ask = $('.sql-ask', viz), out = $('.sql-out code', viz);
    var DEMOS = [
      { q: 'top 3 regions by revenue last quarter?', sql: [
        'SELECT region, SUM(amount) AS revenue',
        'FROM orders',
        "WHERE order_date >= DATE '2026-07-01'",
        "  AND order_date <  DATE '2026-10-01'",
        'GROUP BY region',
        'ORDER BY revenue DESC',
        'LIMIT 3;'
      ] },
      { q: 'how many tickets were reopened this month?', sql: [
        'SELECT COUNT(*) AS reopened',
        'FROM tickets',
        "WHERE status = 'reopened'",
        "  AND updated_at >= date_trunc('month', now());"
      ] },
      { q: 'average resolution time per team, slowest first', sql: [
        'SELECT team,',
        '       AVG(resolved_at - opened_at) AS avg_time',
        'FROM tickets',
        'WHERE resolved_at IS NOT NULL',
        'GROUP BY team',
        'ORDER BY avg_time DESC;'
      ] }
    ];
    var KW = /\b(SELECT|FROM|WHERE|AND|GROUP BY|ORDER BY|LIMIT|AS|DESC|SUM|COUNT|AVG|DATE|IS NOT NULL|NOT|NULL|IS)\b/g;
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
    function hl(line) {
      var parts = esc(line).split(/('[^']*')/);
      return parts.map(function (p) {
        if (/^'.*'$/.test(p)) return '<span class="s">' + p + '</span>';
        return p.replace(KW, '<span class="k">$1</span>').replace(/\b(\d+)\b/g, '<span class="n">$1</span>');
      }).join('');
    }
    // Reserve the height of the tallest demo, so the card doesn't jump as queries cycle
    // (on phones the lines wrap, so the height depends on screen width and text size).
    function reserveHeight() {
      var ghost = viz.cloneNode(true);
      // replaces the clone's inline styles, including any min-height reserved earlier
      ghost.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:' + viz.offsetWidth + 'px';
      viz.parentElement.appendChild(ghost);
      var gAsk = $('.sql-ask', ghost), gOut = $('.sql-out code', ghost), max = 0;
      DEMOS.forEach(function (d) {
        gAsk.textContent = d.q;
        gOut.innerHTML = d.sql.map(hl).join('\n') + '\n';
        max = Math.max(max, ghost.offsetHeight);
      });
      ghost.remove();
      viz.style.minHeight = Math.ceil(max) + 'px';
    }
    var lastW = 0, rz;
    function onResize() {
      if (viz.offsetWidth === lastW) return; // ignore mobile URL-bar height changes
      lastW = viz.offsetWidth;
      reserveHeight();
    }
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(onResize);
    window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(onResize, 150); });

    var visible = false, looping = false;
    async function loop() {
      if (looping) return; looping = true;
      var i = 0;
      while (true) {
        if (!visible) { await sleep(400); continue; }
        var d = DEMOS[i % DEMOS.length];
        out.innerHTML = ''; ask.textContent = '';
        for (var c = 1; c <= d.q.length; c++) { ask.textContent = d.q.slice(0, c); await sleep(reduced ? 0 : 38); }
        await sleep(reduced ? 0 : 450);
        var html = '';
        for (var l = 0; l < d.sql.length; l++) {
          html += hl(d.sql[l]) + '\n';
          out.innerHTML = html;
          await sleep(reduced ? 0 : 160);
        }
        if (reduced) return;
        await sleep(3800);
        i++;
      }
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) loop(); }, { threshold: 0.3 }).observe(viz);
    } else { visible = true; loop(); }
  })();

  /* ---------- Spotlight + magnetic buttons ---------- */
  if (finePointer && !reduced) {
    $$('.spot').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.22;
        var y = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transition = 'transform .4s cubic-bezier(.3,1.6,.5,1)';
        el.style.transform = '';
        setTimeout(function () { el.style.transition = ''; }, 400);
      });
    });
  }

  /* ---------- Terminal easter egg ---------- */
  (function () {
    var term = $('.term'), out = $('.term-out'), input = $('#term-in'), form = $('.term-line');
    var history = [], hIdx = 0, lastFocus = null;

    var FILES = {
      'about.md': 'about', 'projects/': 'projects', 'skills.json': 'skills',
      'experience.log': 'experience', 'contact.txt': 'contact'
    };
    var CMDS = {
      help: function () {
        return [
          ['t-acc', 'available commands'],
          ['', '  whoami       who is this?'],
          ['', '  about        the short story'],
          ['', '  projects     things I\'ve built'],
          ['', '  skills       my toolkit'],
          ['', '  experience   where I\'ve worked'],
          ['', '  contact      how to reach me'],
          ['', '  email        send me an email'],
          ['', '  linkedin     open LinkedIn'],
          ['', '  github       open GitHub'],
          ['', '  theme        toggle light/dark'],
          ['', '  ls, cat, clear, exit'],
          ['t-dim', '  (there may be a hidden one or two)']
        ];
      },
      whoami: function () { return [['t-acc', 'Shruti Singh'], ['', 'Backend & AI engineer · Bengaluru · 3.5 yrs'], ['', 'I build AI agents that know when to ask for permission.']]; },
      about: function () {
        return [['', 'Electronics engineer → DSA writer → backend & AI engineer.'],
          ['', 'Now at Astreya, building LLM agents, RAG pipelines and secure multi-tenant backends.'],
          ['', 'I like guardrails in code, atomic writes, and fixes that kill a whole bug class.']];
      },
      projects: function () {
        return [['t-acc', '01  AI ticket-resolution agent'], ['t-dim', '    LangGraph · FastAPI · MCP · A2A · SSE: diagnose → fix → validate, human approval gates'],
          ['t-acc', '02  Documentation RAG agent'], ['t-dim', '    pgvector · 9-stage retrieval · cites every answer · ~10× less storage'],
          ['t-acc', '03  Secrets management service'], ['t-dim', '    Java 17 · Spring Boot · Vault · mTLS · per-tenant isolation'],
          ['t-acc', '04  Text-to-SQL & semantic search'], ['t-dim', '    LangChain · OpenAI · pgvector · 85%+ accuracy']];
      },
      skills: function () {
        return [['', '{'], ['', '  "ai":      ["LangGraph", "LangChain", "RAG", "MCP", "A2A", "guardrails"],'],
          ['', '  "backend": ["FastAPI", "Spring Boot", "Kafka", "SSE", "microservices"],'],
          ['', '  "data":    ["PostgreSQL", "pgvector"],'],
          ['', '  "infra":   ["Docker", "Kubernetes", "AWS", "mTLS", "Vault"],'],
          ['', '  "langs":   ["Python", "Java", "SQL", "C++"]'], ['', '}']];
      },
      experience: function () {
        return [['t-acc', '2025 →     Software Engineer @ Astreya'], ['', '2023–2025  Software Engineer @ LTIMindtree  (Best Techie & Best Performer \'24)'],
          ['', '2022–2023  Developer Intern @ OpenGenus'], ['', '2019–2023  B.Tech Electronics @ MITS Gwalior']];
      },
      contact: function () {
        return [['', 'email     ' + EMAIL], ['', 'linkedin  linkedin.com/in/shr83'], ['', 'github    github.com/shruti8302'], ['t-dim', 'tip: type "email" to write to me']];
      },
      email: function () { location.href = 'mailto:' + EMAIL; return [['t-acc', '✓ opening your mail app…']]; },
      linkedin: function () { window.open('https://www.linkedin.com/in/shr83', '_blank', 'noopener'); return [['t-dim', 'opening LinkedIn…']]; },
      github: function () { window.open('https://github.com/shruti8302', '_blank', 'noopener'); return [['t-dim', 'opening GitHub…']]; },
      theme: function () { return [['t-dim', 'switched to ' + toggleTheme() + ' mode']]; },
      ls: function () { return [['t-acc', Object.keys(FILES).join('   ')]]; },
      date: function () { return [['', new Date().toString()]]; },
      pwd: function () { return [['', '/home/guest/shruti']]; },
      hire: function () { return CMDS['sudo'](); },
      sudo: function () {
        return [['t-dim', '[sudo] password for guest: ********'], ['t-acc', '✓ access granted.'],
          ['', 'next step: drop a line at ' + EMAIL + ' 🙂']];
      },
      coffee: function () { return [['', '☕ brewing… guardrails passed, risk=low, auto-approved.']]; },
      clear: function () { out.textContent = ''; return []; },
      exit: function () { close(); return []; }
    };

    function print(lines) {
      lines.forEach(function (l) {
        var d = document.createElement('div');
        d.className = l[0];
        d.textContent = l[1];
        out.appendChild(d);
      });
      out.scrollTop = out.scrollHeight;
    }
    function exec(raw) {
      var cmd = raw.trim();
      print([['t-in', 'guest@shruti ~ % ' + cmd]]);
      if (!cmd) return;
      var parts = cmd.split(/\s+/), name = parts[0].toLowerCase(), arg = parts.slice(1).join(' ');
      if (/^rm\b/.test(cmd) && /-rf?\b/.test(cmd)) return print([['t-err', 'nice try. guardrails are enforced in code 😉']]);
      if (name === 'sudo') return print(CMDS.sudo());
      if (name === 'echo') return print([['', arg]]);
      if (name === 'cat') {
        var f = FILES[arg] || FILES[arg + '/'];
        return print(f ? CMDS[f]() : [['t-err', 'cat: ' + (arg || '') + ': no such file']]);
      }
      if (name === 'cd') return print([['t-dim', 'you\'re already in the best directory.']]);
      if (name === 'work') name = 'projects';
      var fn = CMDS[name];
      print(fn ? fn() : [['t-err', 'zsh: command not found: ' + name], ['t-dim', 'try "help"']]);
    }

    function open() {
      if (!term.hidden) return;
      lastFocus = document.activeElement;
      term.hidden = false;
      if (!out.childElementCount) {
        print([['t-acc', 'welcome 👋 you found the terminal.'], ['t-dim', 'type "help" to look around. esc to close.'], ['', '']]);
      }
      setTimeout(function () { input.focus(); }, 30);
    }
    function close() {
      term.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    $('.term-open').addEventListener('click', open);
    $('.term-close').addEventListener('click', close);
    term.addEventListener('click', function (e) { if (e.target === term) close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value;
      if (v.trim()) { history.push(v); }
      hIdx = history.length;
      input.value = '';
      exec(v);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hIdx = Math.max(0, hIdx - 1); input.value = history[hIdx]; }
      if (e.key === 'ArrowDown' && history.length) { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; }
      if (e.key === 'Tab') {
        e.preventDefault();
        var m = Object.keys(CMDS).filter(function (k) { return k.indexOf(input.value) === 0; });
        if (m.length === 1) input.value = m[0];
      }
    });
    document.addEventListener('keydown', function (e) {
      var typing = /INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) || e.target.isContentEditable;
      // e.code matches the physical key left of "1", so it works on any keyboard layout
      // (e.g. the Indian layout types ₹ on that key instead of `).
      var termKey = e.code === 'Backquote' || e.key === '`';
      if (termKey && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); open(); }
      else if (e.key === 'Escape' && !term.hidden) close();
    });
  })();

  /* ---------- Console hello for the curious ---------- */
  try {
    console.log('%cHey there, fellow dev 👋', 'font: 600 14px system-ui; color: #6ea8ff');
    console.log('Hand-built with vanilla JS. Press ` on the page for a terminal. Say hi: ' + EMAIL);
  } catch (e) {}
})();
