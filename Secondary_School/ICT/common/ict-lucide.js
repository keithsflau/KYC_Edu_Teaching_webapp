/**
 * ICT family kit: React adapter for vanilla Lucide UMD (`window.lucide.icons`).
 * Exposes `window.IctLucide` as a Proxy returning React SVG components for any Lucide icon name.
 */
(function (global) {
  "use strict";

  var cache = {};

  function toKebab(name) {
    return String(name)
      .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
      .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
      .toLowerCase();
  }

  function toPascal(name) {
    return String(name)
      .replace(/(^|[-_])([a-z0-9])/g, function (_, __, c) {
        return c.toUpperCase();
      });
  }

  function lookupIcon(name) {
    var lib = global.lucide;
    if (!lib || !lib.icons) return null;
    var icons = lib.icons;
    if (icons[name]) return icons[name];
    var kebab = toKebab(name);
    if (icons[kebab]) return icons[kebab];
    var pascal = toPascal(name);
    if (icons[pascal]) return icons[pascal];
    var lower = String(name).toLowerCase();
    if (icons[lower]) return icons[lower];
    return null;
  }

  function renderNode(React, node, key) {
    if (!Array.isArray(node)) return null;
    var tag = node[0];
    var attrs = Object.assign({}, node[1] || {}, { key: key });
    var children = node[2];
    if (Array.isArray(children) && children.length) {
      return React.createElement(
        tag,
        attrs,
        children.map(function (c, idx) {
          return renderNode(React, c, idx);
        })
      );
    }
    return React.createElement(tag, attrs);
  }

  function makeIconComponent(name) {
    if (cache[name]) return cache[name];
    function LucideReactIcon(props) {
      var React = global.React;
      if (!React) return null;
      props = props || {};
      var size = props.size != null ? props.size : 20;
      var color = props.color || "currentColor";
      var strokeWidth = props.strokeWidth != null ? props.strokeWidth : 2;
      var className = props.className || "";
      var rest = {};
      Object.keys(props).forEach(function (k) {
        if (k !== "size" && k !== "color" && k !== "strokeWidth" && k !== "className" && k !== "children") {
          rest[k] = props[k];
        }
      });

      var iconData = lookupIcon(name);
      var children = [];
      if (Array.isArray(iconData)) {
        // lucide UMD v0.4+: iconData is array of [tag, attrs] pairs
        // lucide UMD v0.2/v0.3: iconData is ["svg", defaultAttrs, [[tag, attrs], ...]]
        if (typeof iconData[0] === "string" && Array.isArray(iconData[2])) {
          children = iconData[2].map(function (n, idx) {
            return renderNode(React, n, idx);
          });
        } else {
          children = iconData.map(function (n, idx) {
            return renderNode(React, n, idx);
          });
        }
      } else {
        // Minimal clean geometric fallback so UI never crashes on renamed icons
        children = [
          React.createElement("circle", { key: "fb", cx: "12", cy: "12", r: "9" })
        ];
      }

      var svgProps = Object.assign(
        {
          xmlns: "http://www.w3.org/2000/svg",
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: color,
          strokeWidth: strokeWidth,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          className: ("lucide lucide-" + toKebab(name) + " " + className).trim(),
        },
        rest
      );

      return React.createElement("svg", svgProps, children);
    }
    LucideReactIcon.displayName = "IctLucide(" + name + ")";
    cache[name] = LucideReactIcon;
    return LucideReactIcon;
  }

  var proxy = new Proxy(
    {},
    {
      get: function (_target, prop) {
        if (typeof prop !== "string") return undefined;
        if (prop === "__esModule" || prop === "then" || prop === "toJSON") return undefined;
        return makeIconComponent(prop);
      },
    }
  );

  global.IctLucide = proxy;
})(typeof window !== "undefined" ? window : globalThis);
