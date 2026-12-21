/* AquilaEdge AI: shared page behaviour (nav, reveal, tabs, contact form) */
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
    document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) menu(false); });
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
    var nodes = $$('.node', flow), chips = $$('.inner .c', flow), k = 1;
    if (!nodes.length || reduced) return;
    setInterval(function () {
      nodes.forEach(function (n, i) { n.classList.toggle('on', i == k % nodes.length); });
      chips.forEach(function (c, i) { c.classList.toggle('on', i == k % chips.length); });
      k++;
    }, 1400);
  });

  /* real project slideshows (click dots or swipe on touch devices) */
  $$('[data-shots]').forEach(function (s) {
    var figs = $$('figure', s), dots = $$('.dots button', s), i = 0, timer, sx = 0, sy = 0;
    if (!figs.length || !dots.length) return;
    function go(n) {
      figs[i].classList.remove('on'); dots[i].classList.remove('on'); dots[i].setAttribute('aria-selected', 'false');
      i = (n + figs.length) % figs.length;
      figs[i].classList.add('on'); dots[i].classList.add('on'); dots[i].setAttribute('aria-selected', 'true');
    }
    function play() { clearInterval(timer); if (!reduced) timer = setInterval(function () { go(i + 1); }, 4500); }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { go(k); play(); }); });
    s.addEventListener('pointerenter', function () { clearInterval(timer); });
    s.addEventListener('pointerleave', play);
    s.addEventListener('touchstart', function (e) { if (e.touches[0]) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } }, { passive: true });
    s.addEventListener('touchend', function (e) {
      var t = e.changedTouches[0]; if (!t) return;
      var dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(i + (dx < 0 ? 1 : -1)); play(); }
    }, { passive: true });
    play();
  });

  /* demo videos play only while on screen */
  $$('video.clip').forEach(function (v) {
    if (reduced) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    }, { threshold: .2 }).observe(v);
  });

  /* footer year */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
