// Cookieless site analytics for ani.place.
//
// Umami is self-hosted at stats.ani.place. The tracker is loaded only when a
// website ID is configured: create the ani.place website in the Umami
// dashboard and paste its ID into UMAMI_WEBSITE_ID below (see README, "Site
// analytics (Umami)"). Until then aniTrack() is a no-op and the site makes no
// request to stats.ani.place.
//
// Attribution: ?ref= and ?utm_source= are kept in sessionStorage for the
// tab's lifetime (no cookies, no long-lived storage), attached to every event
// and carried into install links.
//
// Test/local override: set window.__ANI_ANALYTICS__ = { websiteId, host }
// before this script runs. The smoke test uses it to stub the tracker.

(function () {
  'use strict';

  var UMAMI_WEBSITE_ID = '2e2b7104-76d0-4630-a41e-658b03f2be09';
  var UMAMI_HOST = 'https://stats.ani.place';
  var REF_KEY = 'ani.attribution.v1';
  var REF_LIMIT = 120;
  var QUEUE_LIMIT = 50;

  var doc = document;
  var override = window.__ANI_ANALYTICS__ || {};
  var websiteId = typeof override.websiteId === 'string'
    ? override.websiteId
    : UMAMI_WEBSITE_ID;
  var host = typeof override.host === 'string' && override.host
    ? override.host
    : UMAMI_HOST;
  var queue = [];
  var ready = false;
  var attribution = readAttribution();

  captureAttribution();

  // ---- attribution ---------------------------------------------------

  function clean(value) {
    return String(value === undefined || value === null ? '' : value)
      .trim()
      .slice(0, REF_LIMIT);
  }

  function readAttribution() {
    var out = { ref: '', utm: '' };
    try {
      var raw = sessionStorage.getItem(REF_KEY);
      if (!raw) return out;
      var box = JSON.parse(raw);
      if (box) {
        out.ref = clean(box.ref);
        out.utm = clean(box.utm);
      }
    } catch (e) {
      /* private mode: URL params still work for this load */
    }
    return out;
  }

  function captureAttribution() {
    var params = parseQuery();
    var ref = clean(params.ref);
    var utm = clean(params.utm_source);
    if (!ref && !utm) return;
    if (ref) attribution.ref = ref;
    if (utm) attribution.utm = utm;
    try {
      sessionStorage.setItem(REF_KEY, JSON.stringify(attribution));
    } catch (e) {
      /* private mode / quota: keep the in-memory copy */
    }
  }

  function effectiveRef() {
    return attribution.ref || attribution.utm;
  }

  function parseQuery() {
    var out = {};
    var search = String(window.location.search || '').replace(/^\?/, '');
    if (!search) return out;
    var parts = search.split('&');
    for (var i = 0; i < parts.length; i++) {
      var pair = parts[i].split('=');
      if (pair.length < 2) continue;
      try {
        out[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1].replace(/\+/g, ' '));
      } catch (e) {
        /* malformed query: ignore */
      }
    }
    return out;
  }

  function withAttribution(props) {
    var out = {};
    var key;
    for (key in props) {
      if (Object.prototype.hasOwnProperty.call(props, key)) out[key] = props[key];
    }
    var ref = effectiveRef();
    if (ref && out.ref === undefined) out.ref = ref;
    if (attribution.utm && out.utm_source === undefined) out.utm_source = attribution.utm;
    return out;
  }

  function withRef(url) {
    var ref = effectiveRef();
    if (!url || !ref) return url;
    var hash = '';
    var at = url.indexOf('#');
    if (at >= 0) {
      hash = url.slice(at);
      url = url.slice(0, at);
    }
    if (!/[?&]ref=/.test(url)) {
      url += (url.indexOf('?') >= 0 ? '&' : '?') + 'ref=' + encodeURIComponent(ref);
    }
    if (attribution.utm && !/[?&]utm_source=/.test(url)) {
      url += '&utm_source=' + encodeURIComponent(attribution.utm);
    }
    return url + hash;
  }

  // ---- Umami queue ---------------------------------------------------

  function hasTracker() {
    return window.umami && typeof window.umami.track === 'function';
  }

  function send(name, data) {
    try {
      if (name === 'pageview') {
        // Umami's no-argument call is a real pageview, not a custom event.
        window.umami.track();
        return;
      }
      window.umami.track(name, data);
    } catch (e) {
      /* analytics must never break the page */
    }
  }

  function flush() {
    if (!hasTracker()) return;
    ready = true;
    var pending = queue;
    queue = [];
    for (var i = 0; i < pending.length; i++) {
      send(pending[i].name, pending[i].data);
    }
  }

  function track(name, props) {
    if (!websiteId || !name) return;
    var data = withAttribution(props);
    if (!ready || !hasTracker()) {
      if (queue.length < QUEUE_LIMIT) {
        queue.push({ name: String(name), data: data });
      }
      return;
    }
    send(String(name), data);
  }

  window.aniTrack = track;
  window.aniRef = effectiveRef;
  window.aniWithRef = withRef;

  // ---- click wiring --------------------------------------------------

  function isInstallHref(href) {
    return /(^|\/)install(\.html)?(\?|#|$)/.test(href);
  }

  function storeApp(href, link) {
    var explicit = link.getAttribute('data-store-app') || link.getAttribute('data-app');
    if (explicit) return explicit;
    if (/place\.ani\.manga\b/i.test(href)) return 'mangaplace';
    if (/place\.ani\b/i.test(href)) return 'aniplace';
    return 'unknown';
  }

  function rewriteInstallLinks(root) {
    var links = (root || doc).querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute('href');
      if (!href || !isInstallHref(href)) continue;
      var next = withRef(href);
      if (next !== href) links[i].setAttribute('href', next);
    }
  }

  doc.addEventListener('click', function (event) {
    if (event.defaultPrevented ||
        (event.button !== undefined && event.button !== 0)) return;
    var node = event.target;
    var link = node && node.closest ? node.closest('a[href]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (isInstallHref(href)) {
      // Capture phase: the default navigation uses the rewritten href, so
      // dynamically generated install links keep the campaign ref too.
      link.setAttribute('href', withRef(href));
      return;
    }
    if (/rustore\.ru/i.test(href)) {
      track('store_click', { app: storeApp(href, link), store: 'rustore' });
      return;
    }
    if (/github\.com/i.test(href)) {
      track('outbound_click', { target: 'github' });
      return;
    }
    if (/\/\/t\.me\/|\/\/telegram\.me\//i.test(href)) {
      track('outbound_click', { target: 'telegram' });
    }
  }, true);

  // ---- boot ----------------------------------------------------------

  function boot() {
    rewriteInstallLinks(doc);
    track('pageview');
  }

  if (websiteId) {
    var script = doc.createElement('script');
    script.async = true;
    script.src = host.replace(/\/+$/, '') + '/script.js';
    script.setAttribute('data-website-id', websiteId);
    script.setAttribute('data-host-url', host.replace(/\/+$/, ''));
    // We send the pageview ourselves so the queue has one ordered stream.
    script.setAttribute('data-auto-pageview', 'false');
    script.onload = flush;
    script.onerror = function () {
      /* blocked tracker: events stay queued, the page is unaffected */
    };
    (doc.head || doc.documentElement).appendChild(script);
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
