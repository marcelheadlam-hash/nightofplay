/* Night of Play cookie consent, Google Analytics and Meta pixel.
   Nothing loads until a visitor clicks "Accept". Nothing is set if they reject.
   GA_ID: your GA4 Measurement ID (looks like G-ABC123XYZ). Leave "" to keep analytics off.
   PIXEL_ID: your Meta dataset (pixel) ID from Events Manager. Leave "" to keep the pixel off. */
(function () {
  var GA_ID = "";
  var PIXEL_ID = "1031482912713385";
  var KEY = "nop-cookie-consent";

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadGA() {
    if (!GA_ID || window.__nopGA) return;
    window.__nopGA = true;
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", GA_ID, { anonymize_ip: true });
  }

  /* Meta's standard pixel base code */
  function loadPixel() {
    if (!PIXEL_ID || window.__nopPixel) return;
    window.__nopPixel = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
  }

  function loadAll() { loadGA(); loadPixel(); }

  function clearCookies() {
    var host = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (n.indexOf("_ga") === 0 || n === "_fbp" || n === "_fbc") {
        document.cookie = n + "=; Max-Age=0; path=/";
        document.cookie = n + "=; Max-Age=0; path=/; domain=." + host;
      }
    });
  }

  /* Pages call nopTrack("Lead") etc. It only sends anything if the visitor accepted. */
  window.nopTrack = function (event, data) {
    if (get() === "granted" && window.fbq) fbq("track", event, data || {});
  };

  function banner() {
    if (document.getElementById("nop-cookies")) return;
    var css = document.createElement("style");
    css.textContent =
      "#nop-cookies{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;color:#0a0a0c;border:1px solid rgba(10,10,12,.16);border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.12);padding:18px 20px;font:15px/1.5 Archivo,'Helvetica Neue',Arial,sans-serif;display:grid;gap:12px}" +
      "#nop-cookies p{margin:0}#nop-cookies a{color:inherit}" +
      "#nop-cookies .b{display:flex;flex-wrap:wrap;gap:10px}" +
      "#nop-cookies button{font:700 12px/1 Orbitron,'Arial Black',sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:14px 20px;border-radius:999px;cursor:pointer;border:2px solid #0a0a0c}" +
      "#nop-cookies .y{background:#0a0a0c;color:#fff}#nop-cookies .n{background:#fff;color:#0a0a0c}";
    document.head.appendChild(css);
    var d = document.createElement("div");
    d.id = "nop-cookies"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie choices");
    d.innerHTML = '<p>We use cookies to see how people use our site and to show our events to people who visited it on Instagram and Facebook. They only switch on if you say yes. <a href="/privacy/">Privacy &amp; cookies</a></p>' +
      '<div class="b"><button type="button" class="y">Accept</button><button type="button" class="n">Reject</button></div>';
    document.body.appendChild(d);
    d.querySelector(".y").onclick = function () { set("granted"); d.remove(); loadAll(); };
    d.querySelector(".n").onclick = function () { set("denied"); d.remove(); clearCookies(); };
  }

  window.nopCookieSettings = function () { banner(); };

  function start() {
    if (!GA_ID && !PIXEL_ID) return; // nothing set up yet: no banner, no cookies
    var c = get();
    if (c === "granted") loadAll();
    else if (c !== "denied") banner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
