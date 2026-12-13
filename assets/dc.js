/* Growx design runtime: renders a .dc template (x-dc markup + Component class)
   into the page and keeps it in sync with state. Works in the browser and,
   for prerendering, in Node with a DOM shim. */
(function (root) {
  'use strict';

  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var WHOLE = /^\{\{\s*([^}]*?)\s*\}\}$/;

  // SVG elements must be created with createElementNS, or they land in the
  // HTML namespace and render as nothing (no fill/stroke/paint at all).
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var SVG_TAGS = {
    svg: 1, g: 1, path: 1, circle: 1, ellipse: 1, line: 1, rect: 1,
    polyline: 1, polygon: 1, text: 1, tspan: 1, defs: 1, use: 1, symbol: 1,
    lineargradient: 1, radialgradient: 1, stop: 1, clippath: 1, mask: 1,
    pattern: 1, marker: 1, image: 1, foreignobject: 1
  };

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
    var parts = path.split('.');
    var cur = scope;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return undefined;
      cur = cur[parts[i]];
    }
    return cur;
  }

  function str(v) { return v == null ? '' : String(v); }

  function interp(text, scope) {
    return text.replace(HOLE, function (_, p) { return str(lookup(p, scope)); });
  }

  var EVENT_ATTR = /^on([a-z]+)$/i;

  function renderNodes(doc, srcNodes, scope, out) {
    for (var i = 0; i < srcNodes.length; i++) renderNode(doc, srcNodes[i], scope, out);
  }

  function renderNode(doc, n, scope, out) {
    if (n.nodeType === 3) {
      out.appendChild(doc.createTextNode(interp(n.nodeValue, scope)));
      return;
    }
    if (n.nodeType !== 1) return;
    var tag = n.tagName.toLowerCase();
    if (tag === 'sc-if') {
      var cond = lookup(stripHole(n.getAttribute('value')), scope);
      if (cond) renderNodes(doc, n.childNodes, scope, out);
      return;
    }
    if (tag === 'sc-for') {
      var list = lookup(stripHole(n.getAttribute('list')), scope) || [];
      var as = n.getAttribute('as') || 'item';
      for (var k = 0; k < list.length; k++) {
        var s = Object.create(scope);
        s[as] = list[k];
        s.$index = k;
        renderNodes(doc, n.childNodes, s, out);
      }
      return;
    }
    if (tag === 'sc-html') {
      // Trusted raw HTML from page data (article bodies written by our own generators).
      var holder = doc.createElement('div');
      holder.innerHTML = String(lookup(stripHole(n.getAttribute('value')), scope) || '');
      while (holder.firstChild) out.appendChild(holder.firstChild);
      return;
    }
    if (tag === 'helmet') return;
    var el = SVG_TAGS[tag] ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
    var attrs = n.attributes;
    for (var a = 0; a < attrs.length; a++) {
      var name = attrs[a].name, val = attrs[a].value;
      if (name.indexOf('hint-') === 0) continue;
      var ev = EVENT_ATTR.exec(name);
      var whole = WHOLE.exec(val);
      if (ev && whole) {
        var fn = lookup(whole[1], scope);
        if (typeof fn === 'function') {
          el.__dc = el.__dc || {};
          var type = ev[1].toLowerCase();
          if (type === 'change' && (tag === 'input' || tag === 'textarea')) type = 'input';
          el.__dc[type] = fn;
          el.setAttribute('data-dc-on', '1');
        }
        continue;
      }
      if (whole) {
        el.__dcBound = true;
        var v = lookup(whole[1], scope);
        if (v === false || v == null) continue;
        if (v === true) { el.setAttribute(name, ''); continue; }
        if (typeof v === 'object' || typeof v === 'function') continue;
        el.setAttribute(name, str(v));
      } else {
        el.setAttribute(name, interp(val, scope));
      }
    }
    var kids = tag === 'template' && n.content ? n.content.childNodes : n.childNodes;
    renderNodes(doc, kids, scope, el);
    out.appendChild(el);
  }

  function stripHole(v) {
    var m = WHOLE.exec(v || '');
    return m ? m[1] : (v || '');
  }

  function DCLogic(props) {
    this.props = props || {};
    this.state = {};
  }
  DCLogic.prototype.setState = function (patch, cb) {
    var p = typeof patch === 'function' ? patch(this.state, this.props) : patch;
    if (p) this.state = Object.assign({}, this.state, p);
    if (this.__schedule) this.__schedule(cb);
  };
  DCLogic.prototype.forceUpdate = function (cb) { if (this.__schedule) this.__schedule(cb); };
  DCLogic.prototype.renderVals = function () { return {}; };

  // Render a template element's children with a component instance into a fragment.
  function renderTo(doc, tplRoot, comp) {
    var frag = doc.createElement('div');
    renderNodes(doc, tplRoot.childNodes, comp.renderVals() || {}, frag);
    return frag;
  }

  function mount(opts) {
    var doc = root.document;
    var tpl = opts.template; // element whose children are the x-dc markup
    var host = opts.host;    // element whose children get replaced
    var Comp = opts.Component;
    var comp = new Comp(opts.props || {});
    if (!comp.state) comp.state = {};
    var pending = false, cbs = [];
    function paint() {
      pending = false;
      var next = renderTo(doc, tpl, comp);
      root.morphdom(host, next, {
        childrenOnly: true,
        onBeforeElUpdated: function (from, to) {
          from.__dc = to.__dc;
          // Form fields the template does not bind keep whatever the person typed or picked.
          if (/^(INPUT|TEXTAREA|SELECT)$/.test(from.tagName) && !to.__dcBound) return false;
          if (from === doc.activeElement && (from.tagName === 'INPUT' || from.tagName === 'TEXTAREA') && from.type !== 'range' && from.type !== 'checkbox') {
            // keep what the person is typing
            to.value = from.value;
          }
          // keep <details> open state that the person toggled
          if (from.tagName === 'DETAILS' && !to.hasAttribute('open') && from.open && !opts.resetDetails) to.setAttribute('open', '');
          return true;
        },
        onNodeAdded: function (n) { return n; }
      });
      var list = cbs; cbs = [];
      list.forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
    }
    comp.__schedule = function (cb) {
      if (cb) cbs.push(cb);
      if (!pending) { pending = true; Promise.resolve().then(paint); }
    };
    ['click', 'input', 'change', 'submit', 'keydown'].forEach(function (type) {
      host.addEventListener(type, function (e) {
        var t = e.target;
        while (t && t !== host) {
          if (t.__dc && t.__dc[type]) { t.__dc[type].call(comp, e); return; }
          t = t.parentNode;
        }
      });
    });
    paint();
    if (comp.componentDidMount) comp.componentDidMount();
    return comp;
  }

  root.DCLogic = DCLogic;
  root.GXDC = { mount: mount, renderTo: renderTo, DCLogic: DCLogic };
})(typeof window !== 'undefined' ? window : globalThis);
