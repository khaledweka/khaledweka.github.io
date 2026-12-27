/**
 * Portfolio site - Theme toggle, smooth scroll, nav behavior
 */

(function () {
  'use strict';

  const THEME_KEY = 'theme';
  const THEME_DARK = 'dark';
  const THEME_LIGHT = 'light';

  const LANG_KEY = 'lang';
  const LANG_AR = 'ar';
  const LANG_EN = 'en';

  const GITHUB_PAGES_OWNER = 'khaledweka';
  const GITHUB_PAGES_REPO = 'khaledweka.github.io';
  /** Abacus (CountAPI-compatible); original api.countapi.xyz no longer resolves */
  const COUNT_API_BASE = 'https://abacus.jasoncameron.dev';
  const COUNT_NS = 'khaledalwakeel-github-io';
  const COUNT_KEY_HOMEPAGE = 'homepage';
  const COUNT_KEY_BLOG_VIEWS = 'blog-views-total';
  /** Follower and repository counts are kept in localStorage: GitHub allows 60 requests/hour per IP */
  const GITHUB_USER_CACHE_KEY = 'github-user';
  const GITHUB_USER_CACHE_MS = 60 * 60 * 1000;
  // Only the live host may increment counters. Add a custom domain here if one is set up.
  const IS_LIVE = ['khaledweka.github.io'].includes(window.location.hostname);

  /**
   * Apply theme to document
   */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      /* private mode — theme still applies for this page */
    }
  }

  /**
   * Toggle between dark and light
   */
  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || THEME_DARK;
    const next = current === THEME_DARK ? THEME_LIGHT : THEME_DARK;
    applyTheme(next);
  }

  /**
   * Setup theme toggle button
   */
  function initThemeToggle() {
    const btn = document.querySelector('.theme-toggle');
    if (btn) {
      btn.addEventListener('click', toggleTheme);
    }
  }

  /**
   * Language switch (AR <-> EN).
   *
   * The counterpart page is the same filename under (or outside) the /ar/ prefix,
   * so the mapping is a pure prefix add/strip. This mirrors the inline <head>
   * redirect script — keep the two in sync if the URL scheme ever changes.
   */
  function counterpartPath(pathname, targetLang) {
    // Site root varies: "/" on the custom domain, "/repo/" on project pages,
    // and a deep directory under file://. Derive it from the current page.
    const arMatch = pathname.match(/^(.*?)\/ar\/(.*)$/);

    if (targetLang === LANG_EN) {
      return arMatch ? arMatch[1] + '/' + arMatch[2] : pathname;
    }

    if (arMatch) return pathname;

    // Going EN -> AR: insert /ar/ before the trailing "blog/x.html" or "x.html".
    // Directory URLs ("/", "/blog/") have an empty last segment — treat as index.
    const parts = pathname.split('/');
    const file = parts.pop();
    const isBlog = parts[parts.length - 1] === 'blog';
    if (isBlog) parts.pop();
    return parts.join('/') + '/ar/' + (isBlog ? 'blog/' : '') + file;
  }

  function initLangSwitch() {
    const btn = document.querySelector('.lang-switch');
    if (!btn) return;

    const target = btn.getAttribute('data-lang-target') === LANG_AR ? LANG_AR : LANG_EN;

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      try {
        localStorage.setItem(LANG_KEY, target);
      } catch (err) {
        /* private mode — still navigate */
      }
      // Inner pages (untranslated posts) declare an explicit destination
      var explicit = btn.getAttribute('data-lang-href');
      window.location.href = explicit || (counterpartPath(window.location.pathname, target) + window.location.hash);
    });
  }

  /**
   * Bilingual post language tabs (AR / EN)
   */
  function initPostLangTabs() {
    const root = document.querySelector('[data-post-lang-tabs]');
    if (!root) return;

    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
    if (tabs.length < 2 || panels.some((p) => !p)) return;

    function selectTab(index, updateHash) {
      tabs.forEach(function (tab, i) {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        panels[i].hidden = !selected;
      });
      // Show the contents list of the visible language
      document.querySelectorAll('[data-toc-for]').forEach(function (nav) {
        nav.hidden = nav.dataset.tocFor !== panels[index].id;
      });
      if (updateHash) history.replaceState(null, '', '#' + panels[index].id);
    }

    function hashTarget() {
      try {
        return document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      } catch (e) {
        return null; // malformed hash
      }
    }

    /** A link to anything inside a panel opens that panel. Returns false if the hash points elsewhere. */
    function openFromHash() {
      const target = hashTarget();
      const index = target ? panels.findIndex((p) => p.contains(target)) : -1;
      if (index < 0) return false;
      selectTab(index, false);
      if (target !== panels[index]) target.scrollIntoView();
      return true;
    }

    /** Same rule as the language redirect in Base.astro: saved choice, then browser languages. */
    function readerLang() {
      let stored = null;
      try {
        stored = localStorage.getItem(LANG_KEY);
      } catch (e) {
        /* storage blocked */
      }
      if (stored === LANG_AR || stored === LANG_EN) return stored;
      const langs = navigator.languages || [navigator.language || ''];
      return langs.some((l) => /^ar\b/i.test(l || '')) ? LANG_AR : LANG_EN;
    }

    if (!openFromHash()) {
      const lang = readerLang();
      const index = panels.findIndex((p) => p.lang === lang);
      if (index >= 0) selectTab(index, false);
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () { selectTab(index, true); });
    });

    const tablist = root.querySelector('[role="tablist"]');
    if (tablist) {
      tablist.addEventListener('keydown', function (e) {
        const current = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
        const next = {
          ArrowRight: (current + 1) % tabs.length,
          ArrowLeft: (current - 1 + tabs.length) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        selectTab(next, true);
        tabs[next].focus();
      });
    }

    window.addEventListener('hashchange', openFromHash);
  }

  /**
   * Contents list: open beside the article on wide screens, collapsed above it on narrow ones.
   */
  function initToc() {
    const box = document.querySelector('.post-toc');
    if (!box) return;

    // Must match the .post-layout--toc breakpoint in styles.css
    const wide = window.matchMedia('(min-width: 900px)');
    function sync() { box.open = wide.matches; }
    sync();
    wide.addEventListener('change', sync);

    const links = Array.from(box.querySelectorAll('a[href^="#"]'));
    box.addEventListener('click', function (e) {
      if (e.target.closest('a') && !wide.matches) box.open = false;
    });

    const pairs = links.map(function (a) {
      return { link: a, heading: document.getElementById(a.getAttribute('href').slice(1)) };
    }).filter(function (p) { return p.heading; });

    // Mark the last heading above the top third of the screen. Headings in the hidden language have no box.
    function markCurrent() {
      const line = window.innerHeight * 0.3;
      let current = null;
      pairs.forEach(function (p) {
        if (p.heading.getClientRects().length && p.heading.getBoundingClientRect().top <= line) current = p.link;
      });
      links.forEach(function (a) {
        if (a === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    let queued = false;
    function queueMark() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; markCurrent(); });
    }
    window.addEventListener('scroll', queueMark, { passive: true });
    window.addEventListener('resize', queueMark);
    document.querySelectorAll('[role="tab"]').forEach(function (tab) { tab.addEventListener('click', queueMark); });
    markCurrent();
  }

  /**
   * Link the first use of each glossary term to its definition.
   */
  function initPostVocabLinks() {
    const vocabs = document.querySelectorAll('.post-lang-panel .vocab');
    if (!vocabs.length) return;

    function escapeRegExp(value) {
      return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    Array.prototype.forEach.call(vocabs, function (vocab) {
      const panel = vocab.closest('.post-lang-panel');
      if (!panel) return;

      const terms = [];
      Array.prototype.forEach.call(vocab.querySelectorAll('.vocab-list > div[id]'), function (entry) {
        const label = entry.querySelector('dt');
        if (!label) return;

        const names = [label.textContent.trim()];
        (entry.getAttribute('data-aliases') || '').split(',').forEach(function (alias) {
          alias = alias.trim();
          if (alias) names.push(alias);
        });
        names.slice().forEach(function (name) {
          if (!/s$/i.test(name) && !/y$/i.test(name)) names.push(name + 's');
        });

        names.forEach(function (name) {
          if (name) terms.push({ id: entry.id, name: name });
        });
      });

      terms.sort(function (a, b) {
        return b.name.length - a.name.length;
      });

      const linked = {};
      terms.forEach(function (term) {
        if (linked[term.id]) return;

        const pattern = new RegExp('(^|[^A-Za-z0-9])(' + escapeRegExp(term.name) + ')(?![A-Za-z0-9])', 'i');
        const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT, {
          acceptNode: function (node) {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            if (parent.closest('.vocab, a, code, script, style, svg, .post-tags')) {
              return NodeFilter.FILTER_REJECT;
            }
            return pattern.test(node.nodeValue || '') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
          }
        });

        const node = walker.nextNode();
        if (!node) return;

        const match = pattern.exec(node.nodeValue);
        if (!match) return;

        const start = match.index + match[1].length;
        const matched = node.nodeValue.substr(start, match[2].length);
        const rest = node.splitText(start);
        rest.splitText(matched.length);

        const link = document.createElement('a');
        link.className = 'vocab-term';
        link.href = '#' + term.id;
        link.textContent = matched;
        rest.parentNode.replaceChild(link, rest);
        linked[term.id] = true;
      });
    });
  }

  /**
   * Copy-link button. The other share links are plain links built by Post.astro.
   */
  function initBlogShare() {
    const btn = document.querySelector('.post-share-copy');
    if (!btn || !navigator.clipboard) return;
    const label = btn.getAttribute('aria-label');

    function setLabel(text) {
      btn.setAttribute('aria-label', text);
      btn.setAttribute('title', text);
    }
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.dataset.url).then(function () {
        btn.classList.add('copied');
        setLabel(btn.dataset.copied);
        setTimeout(function () {
          btn.classList.remove('copied');
          setLabel(label);
        }, 2000);
      }).catch(function () { /* permission denied: leave the button as it was */ });
    });
  }

  /**
   * Put a number in a home page badge and show it. Without a valid number the badge stays hidden.
   */
  function showBadge(id, value) {
    const badge = document.getElementById(id);
    const number = parseInt(value, 10);
    if (!badge || Number.isNaN(number)) return;
    // Latin digits in both languages, like the article count built into the page
    badge.querySelector('.profile-stat-value').textContent = number.toLocaleString('en');
    badge.hidden = false;
  }

  /**
   * Homepage page-view badge (Abacus — static-site friendly, no backend).
   * Increments once per full page load; not unique visitors.
   */
  function initVisitorCounter() {
    if (!document.getElementById('page-views-badge')) return;

    const url =
      COUNT_API_BASE +
      (IS_LIVE ? '/hit/' : '/get/') +
      encodeURIComponent(COUNT_NS) +
      '/' +
      encodeURIComponent(COUNT_KEY_HOMEPAGE);

    fetch(url, { method: 'GET', cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('bad status');
        return res.json();
      })
      .then(function (data) { showBadge('page-views-badge', data.value); })
      .catch(function () { /* the badge stays hidden */ });
  }

  /**
   * Homepage GitHub badges: followers and public repositories, from one request.
   */
  function initGithubUserStats() {
    if (!document.getElementById('followers-badge')) return;

    function show(user) {
      showBadge('followers-badge', user.followers);
      showBadge('repositories-badge', user.repos);
    }

    try {
      const saved = JSON.parse(localStorage.getItem(GITHUB_USER_CACHE_KEY));
      if (saved && Math.abs(Date.now() - saved.at) < GITHUB_USER_CACHE_MS) {
        show(saved);
        return;
      }
    } catch (e) {
      /* storage blocked or unreadable value: ask GitHub */
    }

    fetch('https://api.github.com/users/' + encodeURIComponent(GITHUB_PAGES_OWNER), {
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('bad status');
        return res.json();
      })
      .then(function (data) {
        const user = { followers: data.followers, repos: data.public_repos, at: Date.now() };
        show(user);
        try {
          localStorage.setItem(GITHUB_USER_CACHE_KEY, JSON.stringify(user));
        } catch (e) {
          /* storage blocked: ask again on the next load */
        }
      })
      .catch(function () { /* the badges stay hidden */ });
  }

  function isBlogSectionPath() {
    var p = window.location.pathname || '';
    return /\/blog(\/|$)/.test(p);
  }

  /**
   * Increment aggregate blog view counter on any /blog/ page load (Abacus hit).
   */
  function initBlogViewsIncrement() {
    if (!IS_LIVE || !isBlogSectionPath()) return;
    var url =
      COUNT_API_BASE +
      '/hit/' +
      encodeURIComponent(COUNT_NS) +
      '/' +
      encodeURIComponent(COUNT_KEY_BLOG_VIEWS);
    fetch(url, { method: 'GET', cache: 'no-store' }).catch(function () {});
  }

  /**
   * Homepage: show blog view total without incrementing (Abacus get).
   * Abacus returns 404 until the blog counter exists (no visits yet).
   */
  function initBlogViewsDisplay() {
    var el = document.getElementById('blog-views-value');
    if (!el) return;

    var url =
      COUNT_API_BASE +
      '/get/' +
      encodeURIComponent(COUNT_NS) +
      '/' +
      encodeURIComponent(COUNT_KEY_BLOG_VIEWS);

    fetch(url, { method: 'GET', cache: 'no-store' })
      .then(function (res) {
        if (res.status === 404) return { value: 0 };
        if (!res.ok) throw new Error('bad status');
        return res.json();
      })
      .then(function (data) {
        if (data && typeof data.value !== 'undefined' && data.value !== null) {
          el.textContent = Number(data.value).toLocaleString();
        } else {
          el.textContent = '0';
        }
      })
      .catch(function () {
        el.textContent = '—';
      })
      .finally(function () {
        el.removeAttribute('aria-busy');
      });
  }

  /**
   * GitHub repo: last push.
   */
  function initGithubRepoStats() {
    var elDate = document.getElementById('repo-pushed-at');
    if (!elDate) return;

    var url =
      'https://api.github.com/repos/' +
      encodeURIComponent(GITHUB_PAGES_OWNER) +
      '/' +
      encodeURIComponent(GITHUB_PAGES_REPO);

    fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store'
    })
      .then(function (res) {
        if (!res.ok) throw new Error('bad status');
        return res.json();
      })
      .then(function (data) {
        if (!data) return;

        if (elDate) {
          if (data.pushed_at) {
            var d = new Date(data.pushed_at);
            elDate.textContent = d.toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            });
          } else {
            elDate.textContent = '—';
          }
        }
      })
      .catch(function () {
        if (elDate) elDate.textContent = '—';
      })
      .finally(function () {
        if (elDate) elDate.removeAttribute('aria-busy');
      });
  }

  /**
   * UI enhancements: skip link, mobile nav, reading progress,
   * back-to-top. All injected so no per-page HTML changes are needed.
   */
  function initSkipLink() {
    var main = document.querySelector('main');
    if (!main) return;
    if (!main.id) main.id = 'main-content';
    main.setAttribute('tabindex', '-1');
    var isAr = document.documentElement.lang === 'ar';
    var a = document.createElement('a');
    a.className = 'skip-link';
    a.href = '#' + main.id;
    a.textContent = isAr ? 'تخطي إلى المحتوى' : 'Skip to content';
    document.body.insertBefore(a, document.body.firstChild);
  }

  function initMobileNav() {
    var inner = document.querySelector('.header-inner');
    var nav = inner && inner.querySelector('nav');
    if (!nav) return;
    var isAr = document.documentElement.lang === 'ar';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', isAr ? 'القائمة' : 'Menu');
    btn.setAttribute('aria-controls', nav.id);
    btn.innerHTML =
      '<svg class="icon-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
      '<svg class="icon-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    inner.insertBefore(btn, nav);

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function () {
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a[href^="#"]')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        btn.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!inner.contains(e.target)) setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 680) setOpen(false);
    });
  }

  function initScrollUi() {
    var isPost = !!document.querySelector('.post-content');
    var bar = null;
    if (isPost) {
      var wrap = document.createElement('div');
      wrap.className = 'reading-progress';
      wrap.setAttribute('aria-hidden', 'true');
      bar = document.createElement('span');
      wrap.appendChild(bar);
      document.body.appendChild(wrap);
    }

    var isAr = document.documentElement.lang === 'ar';
    var top = document.createElement('button');
    top.type = 'button';
    top.className = 'back-to-top';
    top.setAttribute('aria-label', isAr ? 'العودة للأعلى' : 'Back to top');
    top.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(top);
    top.addEventListener('click', function () {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });

    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY;
      top.classList.toggle('is-visible', y > 600);
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /**
   * Blog listing filters. State lives in the query string, so a filtered list can be shared.
   */
  function initPostFilter() {
    const root = document.querySelector('[data-post-filter]');
    if (!root) return;

    const buttons = Array.from(root.querySelectorAll('button[data-key]'));
    const entries = Array.from(document.querySelectorAll('[data-entry]'));
    const groups = Array.from(document.querySelectorAll('[data-entry-group]'));
    const status = root.querySelector('.filter-status');
    const langSwitch = document.querySelector('.lang-switch');
    const switchBase = langSwitch && langSwitch.getAttribute('data-lang-href');

    /** Value in the URL, or '' when it is missing or not one of the buttons. */
    function current(key) {
      const value = new URLSearchParams(window.location.search).get(key) || '';
      return buttons.some((b) => b.dataset.key === key && b.dataset.value === value) ? value : '';
    }

    function apply() {
      const active = { topic: current('topic'), lang: current('lang') };
      let shown = 0;
      entries.forEach((el) => {
        const match =
          (!active.topic || el.dataset.topics.split(' ').includes(active.topic)) &&
          (!active.lang || el.dataset.langs.split(' ').includes(active.lang));
        el.hidden = !match;
        if (match) shown++;
      });
      groups.forEach((g) => { g.hidden = !g.querySelector('[data-entry]:not([hidden])'); });
      buttons.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.value === active[b.dataset.key]));
      });

      if (!active.topic && !active.lang) status.textContent = '';
      else if (!shown) status.textContent = status.dataset.empty;
      else status.textContent = status.dataset.status.replace('{n}', shown).replace('{total}', entries.length);

      // Keep the filter when switching the site language
      if (switchBase) {
        langSwitch.setAttribute('data-lang-href', switchBase + window.location.search);
        langSwitch.setAttribute('href', switchBase + window.location.search);
      }
    }

    root.addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-key]');
      if (!btn) return;
      const query = new URLSearchParams(window.location.search);
      // Pressing an active filter again clears it
      if (btn.dataset.value && btn.getAttribute('aria-pressed') !== 'true') query.set(btn.dataset.key, btn.dataset.value);
      else query.delete(btn.dataset.key);
      const search = query.toString();
      history.replaceState(null, '', window.location.pathname + (search ? '?' + search : '') + window.location.hash);

      // The lead post above may appear or disappear; keep the pressed button where it was
      const before = btn.getBoundingClientRect().top;
      apply();
      window.scrollBy({ top: btn.getBoundingClientRect().top - before, behavior: 'instant' });
    });

    root.hidden = false;
    apply();
  }

  function run() {
    initThemeToggle();
    initLangSwitch();
    initPostFilter();
    initPostLangTabs();
    initToc();
    initPostVocabLinks();
    initBlogViewsIncrement();
    initVisitorCounter();
    initGithubUserStats();
    initBlogViewsDisplay();
    initGithubRepoStats();
    initBlogShare();
    initSkipLink();
    initMobileNav();
    initScrollUi();
  }

  run();
})();
