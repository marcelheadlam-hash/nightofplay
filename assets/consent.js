/* Night of Play cookie consent, Google Analytics and Meta pixel.
   Nothing loads until a visitor clicks "Accept". Nothing is set if they reject.
   GA_ID: your GA4 Measurement ID (looks like G-ABC123XYZ). Leave "" to keep analytics off.
   PIXEL_ID: your Meta dataset (pixel) ID from Events Manager. Leave "" to keep the pixel off. */
(function () {
  var GA_ID = "";
  var GTM_ID = "GTM-WXPGFC9H"; // Google Tag Manager container. Leave "" to keep it off.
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
  function loadGTM() {
    if (!GTM_ID || window.__nopGTM) return;
    window.__nopGTM = true;
    // Same code Google Analytics gives for this container, run only after consent.
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { dataLayer.push(arguments); };
    gtag("js", new Date());
  }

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

  function loadAll() { loadGA(); loadGTM(); loadPixel(); }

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
  /* One call sends each step to both Meta and Google Analytics, only after consent.
     TicketBoxTouched (someone clicks into the ticket box on the page) goes to Analytics only. */
  var GA_NAMES = { InitiateCheckout: "begin_checkout", Purchase: "purchase", Lead: "generate_lead", TicketBoxTouched: "ticket_box_touched" };
  window.nopTrack = function (event, data) {
    if (get() !== "granted") return;
    data = data || {};
    if (window.fbq && event !== "TicketBoxTouched") fbq("track", event, data);
    if (window.gtag) {
      var g = {};
      if (data.currency) g.currency = data.currency;
      if (data.order_id) g.transaction_id = String(data.order_id);
      gtag("event", GA_NAMES[event] || event, g);
    }
  };

  /* Cookie choice: a slim bar along the bottom. It never blocks the page: visitors can read,
     scroll and buy without answering. Nothing is tracked unless they tap Yes.
     On pages with the phone ticket bar, it sits just above that bar. */
  function banner() {
    if (document.getElementById("nop-cookies")) return;
    var css = document.createElement("style");
    css.textContent =
      "#nop-cookies{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#fff;color:#0a0a0c;border-top:1px solid rgba(10,10,12,.16);box-shadow:0 -4px 18px rgba(0,0,0,.08);padding:9px 16px;font:14px/1.35 Archivo,'Helvetica Neue',Arial,sans-serif;display:flex;align-items:center;justify-content:center;gap:14px}" +
      "#nop-cookies p{margin:0}#nop-cookies a{color:inherit}#nop-cookies .s{display:none}" +
      "#nop-cookies .b{display:flex;gap:8px;flex-shrink:0}" +
      "#nop-cookies button{font:700 11px/1 Orbitron,'Arial Black',sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:10px 16px;border-radius:999px;cursor:pointer;border:2px solid #0a0a0c}" +
      "#nop-cookies .y{background:#0a0a0c;color:#fff}#nop-cookies .n{background:#fff;color:#0a0a0c}" +
      "@media(max-width:700px){#nop-cookies{padding:8px 12px;gap:10px;font-size:12.5px;line-height:1.3;justify-content:space-between}#nop-cookies .l{display:none}#nop-cookies .s{display:inline}#nop-cookies button{padding:9px 12px}}";
    document.head.appendChild(css);
    var d = document.createElement("div");
    d.id = "nop-cookies"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Cookie choices");
    d.innerHTML = '<p><span class="l">Can we use cookies to show you our next dates on Instagram and Facebook, so you don\'t miss one?</span>' +
      '<span class="s">Cookies to show you our next dates on Instagram and Facebook?</span> <a href="/privacy/">Privacy</a></p>' +
      '<div class="b"><button type="button" class="y">Yes</button><button type="button" class="n">No</button></div>';
    document.body.appendChild(d);
    var bar = document.getElementById("sticky"), mo = null;
    function place() {
      var up = bar && bar.classList.contains("on") && getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0;
      d.style.bottom = up + "px";
      d.style.paddingBottom = up ? "" : "calc(9px + env(safe-area-inset-bottom))";
    }
    place();
    if (bar && "MutationObserver" in window) { mo = new MutationObserver(place); mo.observe(bar, { attributes: true, attributeFilter: ["class"] }); }
    window.addEventListener("resize", place);
    function done() { d.remove(); if (mo) mo.disconnect(); window.removeEventListener("resize", place); }
    d.querySelector(".y").onclick = function () { set("granted"); done(); loadAll(); };
    d.querySelector(".n").onclick = function () { set("denied"); done(); clearCookies(); };
  }

  window.nopCookieSettings = function () { banner(); };

  function start() {
    if (!GA_ID && !GTM_ID && !PIXEL_ID) return; // nothing set up yet: no banner, no cookies
    var c = get();
    if (c === "granted") loadAll();
    else if (c !== "denied") banner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
