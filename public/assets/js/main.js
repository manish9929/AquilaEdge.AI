/* AVLOKTRA: shared page behaviour (nav, reveal, tabs, contact form) */
(function () {
  var WA_NUMBER = '919828580290';
  var EMAIL = 'manishsharma29841@gmail.com';
  var reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* startup full-screen intro: follows wheel/touch smoothly upward and lifts like a curtain */
  var intro = $('#intro');
  if (intro) {
    if (reduced || location.hash || window.scrollY > 20) {
      intro.remove();
    } else {
      var root = document.documentElement;
      root.classList.add('intro-lock');
      var done = false, ty0 = null, curP = 0, targetP = 0, rafId = 0, snapTm = null;
      var setP = function (v) {
        curP = Math.max(0, Math.min(1, v));
        intro.style.setProperty('--intro-p', curP.toFixed(4));
      };
      var closeIntro = function () {
        if (done) return;
        done = true;
        clearTimeout(snapTm);
        cancelAnimationFrame(rafId);
        intro.classList.add('anim', 'out');
        removeEventListener('wheel', onWheel);
        removeEventListener('touchstart', onTouchStart);
        removeEventListener('touchmove', onTouchMove);
        removeEventListener('touchend', onTouchEnd);
        removeEventListener('scroll', onScroll);
        removeEventListener('keydown', onKey);
        setTimeout(function () { root.classList.remove('intro-lock'); }, 520);
        setTimeout(function () { intro.remove(); }, 860);
      };
      var tick = function () {
        if (done) return;
        curP += (targetP - curP) * .22;
        if (Math.abs(targetP - curP) < .002) curP = targetP;
        intro.style.setProperty('--intro-p', curP.toFixed(4));
        if (curP >= .18) { closeIntro(); return; }
        if (Math.abs(targetP - curP) > .002) rafId = requestAnimationFrame(tick);
        else rafId = 0;
      };
      var springBack = function () {
        clearTimeout(snapTm);
        snapTm = setTimeout(function () {
          if (done) return;
          targetP = 0;
          if (!rafId) rafId = requestAnimationFrame(tick);
        }, 160);
      };
      var onWheel = function (e) {
        if (done) return;
        if (e.ctrlKey || e.metaKey) return;
        e.preventDefault();
        intro.classList.remove('anim');
        targetP = Math.max(0, Math.min(1, targetP + e.deltaY / Math.max(520, innerHeight * .7)));
        if (!rafId) rafId = requestAnimationFrame(tick);
        if (targetP >= .16 || e.deltaY > 45) closeIntro();
        else springBack();
      };
      var onTouchStart = function (e) {
        if (done || !e.touches || !e.touches[0]) return;
        if (e.target && e.target.closest && e.target.closest('button, a')) return;
        clearTimeout(snapTm);
        cancelAnimationFrame(rafId); rafId = 0;
        intro.classList.remove('anim');
        ty0 = e.touches[0].clientY;
      };
      var onTouchMove = function (e) {
        if (done || ty0 === null || !e.touches || !e.touches[0]) return;
        var dy = ty0 - e.touches[0].clientY;
        if (Math.abs(dy) < 8 && curP === 0) return;
        e.preventDefault();
        targetP = Math.max(0, Math.min(1, dy / Math.max(420, innerHeight * .65)));
        setP(targetP);
        if (targetP >= .22) closeIntro();
      };
      var onTouchEnd = function () {
        if (done || ty0 === null) return;
        ty0 = null;
        if (curP >= .12) closeIntro();
        else { targetP = 0; if (!rafId) rafId = requestAnimationFrame(tick); }
      };
      var onScroll = function () {
        if (!done && window.scrollY > 4) closeIntro();
      };
      var onKey = function (e) {
        if (!done && (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Enter' || e.key === 'Escape')) {
          e.preventDefault();
          closeIntro();
        }
      };
      addEventListener('wheel', onWheel, { passive: false });
      addEventListener('touchstart', onTouchStart, { passive: true });
      addEventListener('touchmove', onTouchMove, { passive: false });
      addEventListener('touchend', onTouchEnd, { passive: true });
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('keydown', onKey);
      var cue = $('.intro-cue', intro);
      if (cue) cue.addEventListener('click', closeIntro);
    }
  }

  /* scroll reveal */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12 });
  $$('.rv,.steps').forEach(function (el) { io.observe(el); });
  $$('.three,.cols,.grid4,.svc,.plans,.reasons,.people,.stats').forEach(function (grid) {
    $$('.rv', grid).forEach(function (el, i) { el.style.transitionDelay = (i % 4) * .1 + 's'; });
  });

  /* nav border */
  var nav = $('nav');
  addEventListener('scroll', function () {
    if (nav) nav.classList.toggle('scrolled', document.documentElement.scrollTop > 10);
  }, { passive: true });

  /* rotating hero word (touchable/clickable link to matching section + tab) */
  var rot = $('#rot'), rotLink = $('#rotlink') || (rot && rot.closest('a'));
  if (rot) {
    var words = (rot.dataset.words || rot.textContent).split('|');
    var targets = (rot.dataset.targets || '').split('|');
    var wi = 0, rotPause = false;
    var applyTarget = function (i) {
      if (!rotLink || !targets[i]) return;
      var parts = targets[i].split(':');
      rotLink.setAttribute('href', parts[0] || '#');
      if (parts[1] !== undefined) rotLink.dataset.tab = parts[1];
      else delete rotLink.dataset.tab;
    };
    rot.textContent = words[0];
    applyTarget(0);
    if (rotLink) {
      rotLink.addEventListener('pointerenter', function () { rotPause = true; });
      rotLink.addEventListener('pointerleave', function () { rotPause = false; });
      rotLink.addEventListener('focus', function () { rotPause = true; });
      rotLink.addEventListener('blur', function () { rotPause = false; });
      rotLink.addEventListener('click', function () {
        if (rotLink.dataset.tab !== undefined) {
          var tb = $$('.tabs button')[rotLink.dataset.tab];
          if (tb) tb.click();
        }
      });
    }
    if (!reduced) {
      setInterval(function () {
        if (rotPause) return;
        rot.className = 'rot out';
        setTimeout(function () {
          wi = (wi + 1) % words.length;
          rot.textContent = words[wi];
          applyTarget(wi);
          rot.className = 'rot in';
        }, 250);
      }, 2300);
    }
  }

  /* mobile menu */
  var mb = nav && $('.menu', nav);
  if (mb) {
    var menu = function (o) { nav.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); };
    mb.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
    $$('ul a', nav).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
    document.addEventListener('click', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) menu(false); });
    document.addEventListener('pointerdown', function (e) { if (nav.classList.contains('open') && !nav.contains(e.target)) menu(false); }, { passive: true });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  }

  /* floating quick-connect menu + hide while the contact form is on screen */
  var fab = $('.fab'), fabBtn = fab && $('.fab-btn', fab), contact = $('#contact');
  if (fab && fabBtn) {
    var setFab = function (o) {
      fab.classList.toggle('open', o);
      fabBtn.setAttribute('aria-expanded', o);
    };
    fabBtn.addEventListener('click', function () { setFab(!fab.classList.contains('open')); });
    $$('.fab-menu a', fab).forEach(function (a) { a.addEventListener('click', function () { setFab(false); }); });
    document.addEventListener('click', function (e) { if (fab.classList.contains('open') && !fab.contains(e.target)) setFab(false); });
    document.addEventListener('pointerdown', function (e) { if (fab.classList.contains('open') && !fab.contains(e.target)) setFab(false); }, { passive: true });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && fab.classList.contains('open')) setFab(false); });
  }
  if (fab && contact) {
    new IntersectionObserver(function (es) {
      var hide = es[0].isIntersecting;
      fab.classList.toggle('hide', hide);
      if (hide && fab.classList.contains('open')) {
        fab.classList.remove('open');
        if (fabBtn) fabBtn.setAttribute('aria-expanded', 'false');
      }
    }, { threshold: .1 }).observe(contact);
  }

  /* preselect a service in the form from links like #contact?annotation or data-service */
  $$('[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = $('#cf select[name="s"]');
      if (sel) sel.value = a.dataset.service;
    });
  });

  /* 1-tap problem chips above contact form */
  var qp = $$('.quick-picks button');
  if (qp.length) {
    qp.forEach(function (b) {
      b.addEventListener('click', function () {
        qp.forEach(function (x) { x.classList.toggle('on', x === b); });
        var sel = $('#cf select[name="s"]'), msg = $('#cf textarea[name="m"]');
        if (sel && b.dataset.svc) sel.value = b.dataset.svc;
        if (msg && b.dataset.msg) { msg.value = b.dataset.msg; msg.focus(); }
      });
    });
  }

  /* contact form: compose a message and open WhatsApp or email */
  var cf = $('#cf');
  if (cf) {
    var compose = function () {
      var f = cf, parts = ['Hi AVLOKTRA, I am ' + f.n.value.trim()];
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
      var waUrl = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(compose());
      var w = window.open(waUrl, '_blank', 'noopener');
      if (!w) location.href = waUrl;
    });
    var mail = $('.mail', cf);
    if (mail) mail.addEventListener('click', function () {
      if (!cf.reportValidity()) return;
      var subj = 'Enquiry: ' + ((cf.s && cf.s.value) || 'AVLOKTRA');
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

  /* reliable in-page hash scrolling on mobile browsers */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var h = a.getAttribute('href');
      if (!h || h === '#' || h.charAt(0) !== '#') return;
      var target = $(h);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', h);
    });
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
