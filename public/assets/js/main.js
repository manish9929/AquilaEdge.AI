/* AquilaEdge AI: shared page behaviour (nav, reveal, tabs, story, contact form) */
(function () {
  var WA_NUMBER = '917046294746';
  var EMAIL = 'dhpatel1409@gmail.com';
  var reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* scroll reveal */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  $$('.rv,.steps').forEach(function (el) { io.observe(el); });
  $$('.three,.cols,.grid4,.svc,.plans,.reasons,.people,.stats').forEach(function (grid) {
    $$('.rv', grid).forEach(function (el, i) { el.style.transitionDelay = (i % 4) * .1 + 's'; });
  });

  /* progress bar + nav border */
  var bar = $('#bar'), nav = $('nav');
  addEventListener('scroll', function () {
    var h = document.documentElement;
    if (bar) bar.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + '%';
    if (nav) nav.classList.toggle('scrolled', h.scrollTop > 10);
  }, { passive: true });

  /* rotating hero word */
  var rot = $('#rot');
  if (rot && !reduced) {
    var words = (rot.dataset.words || rot.textContent).split('|'), wi = 0;
    rot.textContent = words[0];
    setInterval(function () {
      rot.className = 'rot out';
      setTimeout(function () { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.className = 'rot in'; }, 250);
    }, 2300);
  } else if (rot) {
    rot.textContent = (rot.dataset.words || rot.textContent).split('|')[0];
  }

  /* mobile menu */
  var mb = nav && $('.menu', nav);
  if (mb) {
    var menu = function (o) { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); };
    mb.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
    $$('ul a', nav).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  }

  /* hide the floating WhatsApp button while the contact form is on screen */
  var fab = $('.fab'), contact = $('#contact');
  if (fab && contact) {
    new IntersectionObserver(function (es) { fab.classList.toggle('hide', es[0].isIntersecting); }, { threshold: .1 }).observe(contact);
  }

  /* preselect a service in the form from links like #contact?annotation or data-service */
  $$('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = $('#cf select[name="s"]');
      if (sel) sel.value = a.dataset.service;
    });
  });

  /* contact form: compose a message and open WhatsApp or email */
  var cf = $('#cf');
  if (cf) {
    var compose = function () {
      var f = cf, parts = ['Hi AquilaEdge AI, I am ' + f.n.value.trim()];
      if (f.c && f.c.value.trim()) parts[0] += ' from ' + f.c.value.trim();
      if (f.p.value.trim()) parts[0] += ' (' + f.p.value.trim() + ')';
      parts[0] += '.';
      if (f.s && f.s.value) parts.push('Service: ' + f.s.value + '.');
      if (f.v && f.v.value) parts.push('Volume: ' + f.v.value + '.');
      parts.push(f.m.value.trim());
      return parts.join('\n');
    };
    cf.addEventListener('submit', function (e) {
      e.preventDefault();
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(compose()), '_blank', 'noopener');
    });
    var mail = $('.mail', cf);
    if (mail) mail.addEventListener('click', function () {
      if (!cf.reportValidity()) return;
      var subj = 'Enquiry: ' + ((cf.s && cf.s.value) || 'AquilaEdge AI');
      location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(compose());
    });
  }

  /* two-lane story (inspection) */
  var sb = $('#story-box');
  if (sb) {
    var ba = $('#ba'), bb = $('#bb'), sa = $('#sa'), sbb = $('#sb'), ST = 0, tm = null;
    var TA = ['Part looks fine!', 'Yawn… hour nine of the shift', 'Just one quick reel…', 'Zzz… (the cracked part waves bye)', 'Zzz…', 'Customer: “It’s BROKEN!”'];
    var TB = ['Scanning every part', 'Never blinks, never yawns', 'Crack found!', 'Rejected. Signal sent to the line', 'Next part: OK', 'No breaks, no misses'];
    var pop = function (el, t) { el.textContent = t; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); };
    var show = function (i) {
      ST = i;
      if (i === 0) { sb.classList.add('nt'); sb.dataset.s = 0; void sb.offsetWidth; setTimeout(function () { sb.classList.remove('nt'); }, 80); }
      else sb.dataset.s = i;
      pop(ba, TA[i]); pop(bb, TB[i]);
      ['c0', 'c1', 'c2'].forEach(function (id, j) { $('#' + id).classList.toggle('on', [0, 0, 1, 2, 2, 2][i] == j); });
      sa.textContent = 'Defects shipped: ' + (i >= 4 ? 1 : 0); sa.classList.toggle('hit', i >= 4);
      sbb.textContent = 'Defects caught: ' + (i >= 3 ? 1 : 0); sbb.classList.toggle('win', i >= 3);
    };
    show(0);
    if (reduced) show(5);
    else new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!tm) tm = setInterval(function () { show((ST + 1) % 6); }, 2700); }
      else { clearInterval(tm); tm = null; }
    }, { threshold: .3 }).observe(sb);
  }

  /* tabs */
  var tabs = $$('.tabs button'), panels = $$('.panel');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      panels.forEach(function (p, i) { p.classList.toggle('show', i == b.dataset.t); });
    });
  });
  $$('[data-tab]').forEach(function (a) {
    a.addEventListener('click', function () {
      var b = tabs[a.dataset.tab];
      if (b) b.click();
    });
  });

  /* animated pipelines */
  $$('.flow').forEach(function (flow) {
    var nodes = $$('.node', flow), chips = $$('.inner .c', flow), k = 0;
    if (!nodes.length || reduced) return;
    setInterval(function () {
      nodes.forEach(function (n, i) { n.classList.toggle('on', i == k % nodes.length); });
      chips.forEach(function (c, i) { c.classList.toggle('on', i == k % chips.length); });
      k++;
    }, 1100);
  });

  /* real project slideshows */
  $('[data-shots]').forEach(function (s) {
    var figs = $('figure', s), dots = $('.dots button', s), i = 0, timer;
    function go(n) {
      figs[i].classList.remove('on'); dots[i].classList.remove('on'); dots[i].setAttribute('aria-selected', 'false');
      i = (n + figs.length) % figs.length;
      figs[i].classList.add('on'); dots[i].classList.add('on'); dots[i].setAttribute('aria-selected', 'true');
    }
    function play() { clearInterval(timer); if (!reduced) timer = setInterval(function () { go(i + 1); }, 4500); }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); play(); }); });
    s.addEventListener('pointerenter', function () { clearInterval(timer); });
    s.addEventListener('pointerleave', play);
    play();
  });

  /* demo videos play only while on screen */
  $('video.clip').forEach(function (v) {
    if (reduced) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    }, { threshold: .2 }).observe(v);
  });

  /* footer year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
