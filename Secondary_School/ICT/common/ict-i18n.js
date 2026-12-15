/**
 * ICT family kit: React language hook synced with `window.NcsI18n`.
 * Maps fleet language codes strictly to `"en"` or `"zh-Hant"` so per-app
 * `TEXT[lang]` lookups never resolve to undefined.
 */
(function (global) {
  "use strict";

  function normalizeIctLang(code, fallback) {
    var def = fallback === "zh-Hant" || fallback === "zh" || fallback === "tc" ? "zh-Hant" : "en";
    if (!code) return def;
    var s = String(code).toLowerCase();
    // Legacy app toggles use "tc" (Traditional Chinese); treat it as zh-Hant.
    if (s.indexOf("zh") === 0 || s === "tc" || s.indexOf("hant") !== -1) return "zh-Hant";
    if (s.indexOf("en") === 0) return "en";
    return def;
  }

  function readFleetLang(defaultLang) {
    try {
      if (global.NcsI18n && typeof global.NcsI18n.getLang === "function") {
        return normalizeIctLang(global.NcsI18n.getLang(), defaultLang);
      }
      var saved = global.localStorage && global.localStorage.getItem("hksteam.ncs-lang");
      if (saved) return normalizeIctLang(saved, defaultLang);
    } catch (_) {}
    return normalizeIctLang(defaultLang, "en");
  }

  function useLang(ReactLib, defaultLang) {
    var R = ReactLib || global.React;
    var def = normalizeIctLang(defaultLang, "en");
    var pair = R.useState(function () {
      return readFleetLang(def);
    });
    var lang = pair[0];
    var setLangState = pair[1];

    R.useEffect(function () {
      var unsub = null;
      var sync = function (next) {
        setLangState(normalizeIctLang(next, def));
      };

      function attach() {
        if (global.NcsI18n && typeof global.NcsI18n.onChange === "function") {
          sync(global.NcsI18n.getLang ? global.NcsI18n.getLang() : def);
          unsub = global.NcsI18n.onChange(function (next) {
            sync(next);
          });
          return true;
        }
        return false;
      }

      if (!attach()) {
        var timer = setInterval(function () {
          if (attach()) clearInterval(timer);
        }, 120);
        var stopTimer = setTimeout(function () {
          clearInterval(timer);
        }, 4000);
        return function () {
          clearInterval(timer);
          clearTimeout(stopTimer);
          if (typeof unsub === "function") unsub();
        };
      }

      return function () {
        if (typeof unsub === "function") unsub();
      };
    }, []);

    var setLang = R.useCallback(function (next) {
      var norm = normalizeIctLang(
        typeof next === "function" ? next(lang) : next,
        def
      );
      setLangState(norm);
      try {
        if (global.NcsI18n && typeof global.NcsI18n.setLang === "function") {
          global.NcsI18n.setLang(norm);
        }
      } catch (_) {}
    }, [lang]);

    return [lang, setLang];
  }

  global.IctI18n = {
    useLang: useLang,
    normalizeLang: normalizeIctLang,
  };
})(typeof window !== "undefined" ? window : globalThis);
