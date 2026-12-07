/*
 * visitor-tracker.js
 * ------------------
 * Lightweight, non-blocking visitor logger. Collects visit details (IP,
 * location, ISP, device, browser, OS, screen, language, timezone, page,
 * referrer, date/time) and sends them to a Google Apps Script Web App,
 * which appends one row per visit to a Google Sheet.
 * See visitor-logging/README.md for setup.
 */
(function () {
  'use strict';

  // Replace with your deployed Google Apps Script Web App URL.
  var ENDPOINT_URL = 'https://script.google.com/macros/s/AKfycbxBTgjBJZsoWwYWwC_Pz0s6nBU-uR1eChjmiRKY1-GwqNhQlBflUucttd722T87Mw_mRA/exec';

  if (ENDPOINT_URL.indexOf('YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') !== -1) {
    // Tracker not configured yet — do nothing.
    return;
  }

  function getVisitorId() {
    try {
      var key = 'portfolio-visitor-id';
      var id = localStorage.getItem(key);
      if (!id) {
        id = (window.crypto && crypto.randomUUID)
          ? crypto.randomUUID()
          : 'v-' + Date.now() + '-' + Math.random().toString(36).slice(2);
        localStorage.setItem(key, id);
      }
      return id;
    } catch (err) {
      return 'anon';
    }
  }

  function parseUserAgent(ua) {
    var browser = 'Other';
    if (/Edg\//.test(ua)) browser = 'Edge';
    else if (/OPR\/|Opera/.test(ua)) browser = 'Opera';
    else if (/Firefox\//.test(ua)) browser = 'Firefox';
    else if (/Chrome\//.test(ua)) browser = 'Chrome';
    else if (/Safari\//.test(ua)) browser = 'Safari';

    var os = 'Other';
    if (/Windows/.test(ua)) os = 'Windows';
    else if (/Android/.test(ua)) os = 'Android';
    else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
    else if (/Mac OS X/.test(ua)) os = 'macOS';
    else if (/CrOS/.test(ua)) os = 'ChromeOS';
    else if (/Linux/.test(ua)) os = 'Linux';

    var deviceType = 'Desktop';
    if (/iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) deviceType = 'Tablet';
    else if (/Mobi|iPhone|iPod|Android/.test(ua)) deviceType = 'Mobile';

    return { browser: browser, os: os, deviceType: deviceType };
  }

  function getGeo(callback) {
    // Best-effort IP/geolocation lookup with fallbacks; empty data if all fail.
    function getJson(url) {
      return fetch(url).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      });
    }

    function fromIpapi() {
      return getJson('https://ipapi.co/json/').then(function (g) {
        if (!g || g.error || !g.ip) throw new Error('ipapi failed');
        return g;
      });
    }

    function fromIpwho() {
      return getJson('https://ipwho.is/').then(function (g) {
        if (!g || g.success === false || !g.ip) throw new Error('ipwho failed');
        var c = g.connection || {};
        return {
          ip: g.ip, city: g.city, region: g.region, country_name: g.country,
          postal: g.postal, latitude: g.latitude, longitude: g.longitude,
          org: c.isp || c.org, asn: c.asn ? 'AS' + c.asn : ''
        };
      });
    }

    function fromIpify() {
      return getJson('https://api.ipify.org?format=json').then(function (g) {
        if (!g || !g.ip) throw new Error('ipify failed');
        return { ip: g.ip };
      });
    }

    fromIpapi()
      .catch(fromIpwho)
      .catch(fromIpify)
      .then(function (geo) { callback(geo || {}); })
      .catch(function () { callback({}); });
  }

  function sendBeacon(params) {
    var url = ENDPOINT_URL + '?' + Object.keys(params)
      .map(function (k) {
        return encodeURIComponent(k) + '=' + encodeURIComponent(params[k] == null ? '' : params[k]);
      })
      .join('&');

    // Image beacon avoids CORS handling; the response body is not needed.
    var img = new Image();
    img.src = url;
  }

  function logVisit(geo) {
    var now = new Date();
    var ua = navigator.userAgent || '';
    var device = parseUserAgent(ua);
    var conn = navigator.connection || {};

    sendBeacon({
      timestamp: now.toISOString(),
      localTime: now.toLocaleString(),
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      visitorId: getVisitorId(),
      ip: geo.ip || '',
      city: geo.city || '',
      region: geo.region || '',
      country: geo.country_name || '',
      postal: geo.postal || '',
      latitude: geo.latitude != null ? geo.latitude : '',
      longitude: geo.longitude != null ? geo.longitude : '',
      isp: geo.org || '',
      asn: geo.asn || '',
      site: window.location.hostname,
      page: window.location.href,
      referrer: document.referrer || 'direct',
      deviceType: device.deviceType,
      browser: device.browser,
      os: device.os,
      platform: navigator.platform || '',
      language: navigator.language || '',
      screen: window.screen ? (window.screen.width + 'x' + window.screen.height) : '',
      viewport: window.innerWidth + 'x' + window.innerHeight,
      touch: (navigator.maxTouchPoints || 0) > 0 ? 'yes' : 'no',
      connection: conn.effectiveType || '',
      userAgent: ua
    });
  }

  function init() {
    getGeo(logVisit);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
  } else {
    document.addEventListener('DOMContentLoaded', init);
  }
})();
