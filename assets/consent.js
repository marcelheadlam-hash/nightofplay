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

  /* First visit: the page is dimmed and can't be scrolled until the visitor picks Accept or Reject.
     The privacy page stays readable, so people can read the policy before they choose. */
  var wall = null;
  function stop(e) { if (!e.target.closest || !e.target.closest("#nop-cookies")) e.preventDefault(); }
  function keys(e) {
    if (e.target.closest && e.target.closest("#nop-cookies")) return;
    if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"].indexOf(e.key) > -1) e.preventDefault();
  }
  function lock() {
    if (wall) return;
    wall = document.createElement("div"); wall.id = "nop-cookie-wall";
    document.body.appendChild(wall);
    document.documentElement.classList.add("nop-locked");
    document.addEventListener("wheel", stop, { passive: false });
    document.addEventListener("touchmove", stop, { passive: false });
    document.addEventListener("keydown", keys);
  }
  function unlock() {
    if (!wall) return;
    wall.remove(); wall = null;
    document.documentElement.classList.remove("nop-locked");
    document.removeEventListener("wheel", stop, { passive: false });
    document.removeEventListener("touchmove", stop, { passive: false });
    document.removeEventListener("keydown", keys);
  }

  function banner(block) {
    if (document.getElementById("nop-cookies")) return;
    var css = document.createElement("style");
    css.textContent =
      "#nop-cookies{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#fff;color:#0a0a0c;border:1px solid rgba(10,10,12,.16);border-radius:16px;box-shadow:0 8px 30px rgba(0,0,0,.12);padding:18px 20px;font:15px/1.5 Archivo,'Helvetica Neue',Arial,sans-serif;display:grid;gap:12px}" +
      "#nop-cookies p{margin:0}#nop-cookies a{color:inherit}" +
      "#nop-cookies .b{display:flex;flex-wrap:wrap;gap:10px}" +
      "#nop-cookies button{font:700 12px/1 Orbitron,'Arial Black',sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:14px 20px;border-radius:999px;cursor:pointer;border:2px solid #0a0a0c}" +
      "#nop-cookies .y{background:#0a0a0c;color:#fff}#nop-cookies .n{background:#fff;color:#0a0a0c}" +
      "#nop-cookie-wall{position:fixed;inset:0;z-index:9998;background:rgba(10,10,12,.55)}" +
      "html.nop-locked,html.nop-locked body{overflow:hidden!important;overscroll-behavior:none}" +
      "html.nop-locked #nop-cookies{bottom:auto;top:50%;transform:translateY(-50%)}" +
      "html.nop-locked #nop-cookies .b button{flex:1}";
    document.head.appendChild(css);
    var d = document.createElement("div");
    d.id = "nop-cookies"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie choices");
    d.innerHTML = '<p>Can we use cookies to show you our next dates on Instagram and Facebook, so you don\'t miss one? <a href="/privacy/">Privacy &amp; cookies</a></p>' +
      '<div class="b"><button type="button" class="y">Yes, that\'s fine</button><button type="button" class="n">No thanks</button></div>';
    if (block) { lock(); d.setAttribute("aria-modal", "true"); }
    document.body.appendChild(d);
    d.querySelector(".y").onclick = function () { set("granted"); d.remove(); unlock(); loadAll(); };
    d.querySelector(".n").onclick = function () { set("denied"); d.remove(); unlock(); clearCookies(); };
    if (block) { try { d.querySelector(".y").focus({ preventScroll: true }); } catch (e) {} }
  }

  window.nopCookieSettings = function () { banner(false); };

  function start() {
    if (!GA_ID && !GTM_ID && !PIXEL_ID) return; // nothing set up yet: no banner, no cookies
    var c = get();
    if (c === "granted") loadAll();
    else if (c !== "denied") banner(!/^\/privacy\/?$/.test(location.pathname));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
