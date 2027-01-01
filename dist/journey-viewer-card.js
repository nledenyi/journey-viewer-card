/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const We = globalThis, Ki = We.ShadowRoot && (We.ShadyCSS === void 0 || We.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Yi = Symbol(), xo = /* @__PURE__ */ new WeakMap();
let Yo = class {
  constructor(n, s, a) {
    if (this._$cssResult$ = !0, a !== Yi) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = n, this.t = s;
  }
  get styleSheet() {
    let n = this.o;
    const s = this.t;
    if (Ki && n === void 0) {
      const a = s !== void 0 && s.length === 1;
      a && (n = xo.get(s)), n === void 0 && ((this.o = n = new CSSStyleSheet()).replaceSync(this.cssText), a && xo.set(s, n));
    }
    return n;
  }
  toString() {
    return this.cssText;
  }
};
const Jo = (u) => new Yo(typeof u == "string" ? u : u + "", void 0, Yi), Xo = (u, ...n) => {
  const s = u.length === 1 ? u[0] : n.reduce((a, l, c) => a + ((f) => {
    if (f._$cssResult$ === !0) return f.cssText;
    if (typeof f == "number") return f;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + f + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(l) + u[c + 1], u[0]);
  return new Yo(s, u, Yi);
}, Nr = (u, n) => {
  if (Ki) u.adoptedStyleSheets = n.map((s) => s instanceof CSSStyleSheet ? s : s.styleSheet);
  else for (const s of n) {
    const a = document.createElement("style"), l = We.litNonce;
    l !== void 0 && a.setAttribute("nonce", l), a.textContent = s.cssText, u.appendChild(a);
  }
}, Po = Ki ? (u) => u : (u) => u instanceof CSSStyleSheet ? ((n) => {
  let s = "";
  for (const a of n.cssRules) s += a.cssText;
  return Jo(s);
})(u) : u;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Hr, defineProperty: Fr, getOwnPropertyDescriptor: jr, getOwnPropertyNames: Ur, getOwnPropertySymbols: Wr, getPrototypeOf: Vr } = Object, Qe = globalThis, Lo = Qe.trustedTypes, qr = Lo ? Lo.emptyScript : "", Gr = Qe.reactiveElementPolyfillSupport, ye = (u, n) => u, Ke = { toAttribute(u, n) {
  switch (n) {
    case Boolean:
      u = u ? qr : null;
      break;
    case Object:
    case Array:
      u = u == null ? u : JSON.stringify(u);
  }
  return u;
}, fromAttribute(u, n) {
  let s = u;
  switch (n) {
    case Boolean:
      s = u !== null;
      break;
    case Number:
      s = u === null ? null : Number(u);
      break;
    case Object:
    case Array:
      try {
        s = JSON.parse(u);
      } catch {
        s = null;
      }
  }
  return s;
} }, Ji = (u, n) => !Hr(u, n), To = { attribute: !0, type: String, converter: Ke, reflect: !1, useDefault: !1, hasChanged: Ji };
Symbol.metadata ??= Symbol("metadata"), Qe.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
let Gt = class extends HTMLElement {
  static addInitializer(n) {
    this._$Ei(), (this.l ??= []).push(n);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(n, s = To) {
    if (s.state && (s.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(n) && ((s = Object.create(s)).wrapped = !0), this.elementProperties.set(n, s), !s.noAccessor) {
      const a = Symbol(), l = this.getPropertyDescriptor(n, a, s);
      l !== void 0 && Fr(this.prototype, n, l);
    }
  }
  static getPropertyDescriptor(n, s, a) {
    const { get: l, set: c } = jr(this.prototype, n) ?? { get() {
      return this[s];
    }, set(f) {
      this[s] = f;
    } };
    return { get: l, set(f) {
      const g = l?.call(this);
      c?.call(this, f), this.requestUpdate(n, g, a);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(n) {
    return this.elementProperties.get(n) ?? To;
  }
  static _$Ei() {
    if (this.hasOwnProperty(ye("elementProperties"))) return;
    const n = Vr(this);
    n.finalize(), n.l !== void 0 && (this.l = [...n.l]), this.elementProperties = new Map(n.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(ye("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(ye("properties"))) {
      const s = this.properties, a = [...Ur(s), ...Wr(s)];
      for (const l of a) this.createProperty(l, s[l]);
    }
    const n = this[Symbol.metadata];
    if (n !== null) {
      const s = litPropertyMetadata.get(n);
      if (s !== void 0) for (const [a, l] of s) this.elementProperties.set(a, l);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [s, a] of this.elementProperties) {
      const l = this._$Eu(s, a);
      l !== void 0 && this._$Eh.set(l, s);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(n) {
    const s = [];
    if (Array.isArray(n)) {
      const a = new Set(n.flat(1 / 0).reverse());
      for (const l of a) s.unshift(Po(l));
    } else n !== void 0 && s.push(Po(n));
    return s;
  }
  static _$Eu(n, s) {
    const a = s.attribute;
    return a === !1 ? void 0 : typeof a == "string" ? a : typeof n == "string" ? n.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((n) => this.enableUpdating = n), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((n) => n(this));
  }
  addController(n) {
    (this._$EO ??= /* @__PURE__ */ new Set()).add(n), this.renderRoot !== void 0 && this.isConnected && n.hostConnected?.();
  }
  removeController(n) {
    this._$EO?.delete(n);
  }
  _$E_() {
    const n = /* @__PURE__ */ new Map(), s = this.constructor.elementProperties;
    for (const a of s.keys()) this.hasOwnProperty(a) && (n.set(a, this[a]), delete this[a]);
    n.size > 0 && (this._$Ep = n);
  }
  createRenderRoot() {
    const n = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Nr(n, this.constructor.elementStyles), n;
  }
  connectedCallback() {
    this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((n) => n.hostConnected?.());
  }
  enableUpdating(n) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((n) => n.hostDisconnected?.());
  }
  attributeChangedCallback(n, s, a) {
    this._$AK(n, a);
  }
  _$ET(n, s) {
    const a = this.constructor.elementProperties.get(n), l = this.constructor._$Eu(n, a);
    if (l !== void 0 && a.reflect === !0) {
      const c = (a.converter?.toAttribute !== void 0 ? a.converter : Ke).toAttribute(s, a.type);
      this._$Em = n, c == null ? this.removeAttribute(l) : this.setAttribute(l, c), this._$Em = null;
    }
  }
  _$AK(n, s) {
    const a = this.constructor, l = a._$Eh.get(n);
    if (l !== void 0 && this._$Em !== l) {
      const c = a.getPropertyOptions(l), f = typeof c.converter == "function" ? { fromAttribute: c.converter } : c.converter?.fromAttribute !== void 0 ? c.converter : Ke;
      this._$Em = l;
      const g = f.fromAttribute(s, c.type);
      this[l] = g ?? this._$Ej?.get(l) ?? g, this._$Em = null;
    }
  }
  requestUpdate(n, s, a, l = !1, c) {
    if (n !== void 0) {
      const f = this.constructor;
      if (l === !1 && (c = this[n]), a ??= f.getPropertyOptions(n), !((a.hasChanged ?? Ji)(c, s) || a.useDefault && a.reflect && c === this._$Ej?.get(n) && !this.hasAttribute(f._$Eu(n, a)))) return;
      this.C(n, s, a);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(n, s, { useDefault: a, reflect: l, wrapped: c }, f) {
    a && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(n) && (this._$Ej.set(n, f ?? s ?? this[n]), c !== !0 || f !== void 0) || (this._$AL.has(n) || (this.hasUpdated || a || (s = void 0), this._$AL.set(n, s)), l === !0 && this._$Em !== n && (this._$Eq ??= /* @__PURE__ */ new Set()).add(n));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (s) {
      Promise.reject(s);
    }
    const n = this.scheduleUpdate();
    return n != null && await n, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
        for (const [l, c] of this._$Ep) this[l] = c;
        this._$Ep = void 0;
      }
      const a = this.constructor.elementProperties;
      if (a.size > 0) for (const [l, c] of a) {
        const { wrapped: f } = c, g = this[l];
        f !== !0 || this._$AL.has(l) || g === void 0 || this.C(l, void 0, c, g);
      }
    }
    let n = !1;
    const s = this._$AL;
    try {
      n = this.shouldUpdate(s), n ? (this.willUpdate(s), this._$EO?.forEach((a) => a.hostUpdate?.()), this.update(s)) : this._$EM();
    } catch (a) {
      throw n = !1, this._$EM(), a;
    }
    n && this._$AE(s);
  }
  willUpdate(n) {
  }
  _$AE(n) {
    this._$EO?.forEach((s) => s.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(n)), this.updated(n);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(n) {
    return !0;
  }
  update(n) {
    this._$Eq &&= this._$Eq.forEach((s) => this._$ET(s, this[s])), this._$EM();
  }
  updated(n) {
  }
  firstUpdated(n) {
  }
};
Gt.elementStyles = [], Gt.shadowRootOptions = { mode: "open" }, Gt[ye("elementProperties")] = /* @__PURE__ */ new Map(), Gt[ye("finalized")] = /* @__PURE__ */ new Map(), Gr?.({ ReactiveElement: Gt }), (Qe.reactiveElementVersions ??= []).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Xi = globalThis, So = (u) => u, Ye = Xi.trustedTypes, ko = Ye ? Ye.createPolicy("lit-html", { createHTML: (u) => u }) : void 0, Qo = "$lit$", Tt = `lit$${Math.random().toFixed(9).slice(2)}$`, ts = "?" + Tt, Kr = `<${ts}>`, $t = document, be = () => $t.createComment(""), we = (u) => u === null || typeof u != "object" && typeof u != "function", Qi = Array.isArray, Yr = (u) => Qi(u) || typeof u?.[Symbol.iterator] == "function", Di = `[ 	
\f\r]`, me = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ao = /-->/g, Eo = />/g, zt = RegExp(`>|${Di}(?:([^\\s"'>=/]+)(${Di}*=${Di}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Co = /'/g, Mo = /"/g, es = /^(?:script|style|textarea|title)$/i, Jr = (u) => (n, ...s) => ({ _$litType$: u, strings: n, values: s }), M = Jr(1), St = Symbol.for("lit-noChange"), z = Symbol.for("lit-nothing"), zo = /* @__PURE__ */ new WeakMap(), Rt = $t.createTreeWalker($t, 129);
function is(u, n) {
  if (!Qi(u) || !u.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return ko !== void 0 ? ko.createHTML(n) : n;
}
const Xr = (u, n) => {
  const s = u.length - 1, a = [];
  let l, c = n === 2 ? "<svg>" : n === 3 ? "<math>" : "", f = me;
  for (let g = 0; g < s; g++) {
    const _ = u[g];
    let y, x, w = -1, $ = 0;
    for (; $ < _.length && (f.lastIndex = $, x = f.exec(_), x !== null); ) $ = f.lastIndex, f === me ? x[1] === "!--" ? f = Ao : x[1] !== void 0 ? f = Eo : x[2] !== void 0 ? (es.test(x[2]) && (l = RegExp("</" + x[2], "g")), f = zt) : x[3] !== void 0 && (f = zt) : f === zt ? x[0] === ">" ? (f = l ?? me, w = -1) : x[1] === void 0 ? w = -2 : (w = f.lastIndex - x[2].length, y = x[1], f = x[3] === void 0 ? zt : x[3] === '"' ? Mo : Co) : f === Mo || f === Co ? f = zt : f === Ao || f === Eo ? f = me : (f = zt, l = void 0);
    const Z = f === zt && u[g + 1].startsWith("/>") ? " " : "";
    c += f === me ? _ + Kr : w >= 0 ? (a.push(y), _.slice(0, w) + Qo + _.slice(w) + Tt + Z) : _ + Tt + (w === -2 ? g : Z);
  }
  return [is(u, c + (u[s] || "<?>") + (n === 2 ? "</svg>" : n === 3 ? "</math>" : "")), a];
};
class xe {
  constructor({ strings: n, _$litType$: s }, a) {
    let l;
    this.parts = [];
    let c = 0, f = 0;
    const g = n.length - 1, _ = this.parts, [y, x] = Xr(n, s);
    if (this.el = xe.createElement(y, a), Rt.currentNode = this.el.content, s === 2 || s === 3) {
      const w = this.el.content.firstChild;
      w.replaceWith(...w.childNodes);
    }
    for (; (l = Rt.nextNode()) !== null && _.length < g; ) {
      if (l.nodeType === 1) {
        if (l.hasAttributes()) for (const w of l.getAttributeNames()) if (w.endsWith(Qo)) {
          const $ = x[f++], Z = l.getAttribute(w).split(Tt), H = /([.?@])?(.*)/.exec($);
          _.push({ type: 1, index: c, name: H[2], strings: Z, ctor: H[1] === "." ? ta : H[1] === "?" ? ea : H[1] === "@" ? ia : ti }), l.removeAttribute(w);
        } else w.startsWith(Tt) && (_.push({ type: 6, index: c }), l.removeAttribute(w));
        if (es.test(l.tagName)) {
          const w = l.textContent.split(Tt), $ = w.length - 1;
          if ($ > 0) {
            l.textContent = Ye ? Ye.emptyScript : "";
            for (let Z = 0; Z < $; Z++) l.append(w[Z], be()), Rt.nextNode(), _.push({ type: 2, index: ++c });
            l.append(w[$], be());
          }
        }
      } else if (l.nodeType === 8) if (l.data === ts) _.push({ type: 2, index: c });
      else {
        let w = -1;
        for (; (w = l.data.indexOf(Tt, w + 1)) !== -1; ) _.push({ type: 7, index: c }), w += Tt.length - 1;
      }
      c++;
    }
  }
  static createElement(n, s) {
    const a = $t.createElement("template");
    return a.innerHTML = n, a;
  }
}
function Yt(u, n, s = u, a) {
  if (n === St) return n;
  let l = a !== void 0 ? s._$Co?.[a] : s._$Cl;
  const c = we(n) ? void 0 : n._$litDirective$;
  return l?.constructor !== c && (l?._$AO?.(!1), c === void 0 ? l = void 0 : (l = new c(u), l._$AT(u, s, a)), a !== void 0 ? (s._$Co ??= [])[a] = l : s._$Cl = l), l !== void 0 && (n = Yt(u, l._$AS(u, n.values), l, a)), n;
}
class Qr {
  constructor(n, s) {
    this._$AV = [], this._$AN = void 0, this._$AD = n, this._$AM = s;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(n) {
    const { el: { content: s }, parts: a } = this._$AD, l = (n?.creationScope ?? $t).importNode(s, !0);
    Rt.currentNode = l;
    let c = Rt.nextNode(), f = 0, g = 0, _ = a[0];
    for (; _ !== void 0; ) {
      if (f === _.index) {
        let y;
        _.type === 2 ? y = new Le(c, c.nextSibling, this, n) : _.type === 1 ? y = new _.ctor(c, _.name, _.strings, this, n) : _.type === 6 && (y = new na(c, this, n)), this._$AV.push(y), _ = a[++g];
      }
      f !== _?.index && (c = Rt.nextNode(), f++);
    }
    return Rt.currentNode = $t, l;
  }
  p(n) {
    let s = 0;
    for (const a of this._$AV) a !== void 0 && (a.strings !== void 0 ? (a._$AI(n, a, s), s += a.strings.length - 2) : a._$AI(n[s])), s++;
  }
}
class Le {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(n, s, a, l) {
    this.type = 2, this._$AH = z, this._$AN = void 0, this._$AA = n, this._$AB = s, this._$AM = a, this.options = l, this._$Cv = l?.isConnected ?? !0;
  }
  get parentNode() {
    let n = this._$AA.parentNode;
    const s = this._$AM;
    return s !== void 0 && n?.nodeType === 11 && (n = s.parentNode), n;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(n, s = this) {
    n = Yt(this, n, s), we(n) ? n === z || n == null || n === "" ? (this._$AH !== z && this._$AR(), this._$AH = z) : n !== this._$AH && n !== St && this._(n) : n._$litType$ !== void 0 ? this.$(n) : n.nodeType !== void 0 ? this.T(n) : Yr(n) ? this.k(n) : this._(n);
  }
  O(n) {
    return this._$AA.parentNode.insertBefore(n, this._$AB);
  }
  T(n) {
    this._$AH !== n && (this._$AR(), this._$AH = this.O(n));
  }
  _(n) {
    this._$AH !== z && we(this._$AH) ? this._$AA.nextSibling.data = n : this.T($t.createTextNode(n)), this._$AH = n;
  }
  $(n) {
    const { values: s, _$litType$: a } = n, l = typeof a == "number" ? this._$AC(n) : (a.el === void 0 && (a.el = xe.createElement(is(a.h, a.h[0]), this.options)), a);
    if (this._$AH?._$AD === l) this._$AH.p(s);
    else {
      const c = new Qr(l, this), f = c.u(this.options);
      c.p(s), this.T(f), this._$AH = c;
    }
  }
  _$AC(n) {
    let s = zo.get(n.strings);
    return s === void 0 && zo.set(n.strings, s = new xe(n)), s;
  }
  k(n) {
    Qi(this._$AH) || (this._$AH = [], this._$AR());
    const s = this._$AH;
    let a, l = 0;
    for (const c of n) l === s.length ? s.push(a = new Le(this.O(be()), this.O(be()), this, this.options)) : a = s[l], a._$AI(c), l++;
    l < s.length && (this._$AR(a && a._$AB.nextSibling, l), s.length = l);
  }
  _$AR(n = this._$AA.nextSibling, s) {
    for (this._$AP?.(!1, !0, s); n !== this._$AB; ) {
      const a = So(n).nextSibling;
      So(n).remove(), n = a;
    }
  }
  setConnected(n) {
    this._$AM === void 0 && (this._$Cv = n, this._$AP?.(n));
  }
}
class ti {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(n, s, a, l, c) {
    this.type = 1, this._$AH = z, this._$AN = void 0, this.element = n, this.name = s, this._$AM = l, this.options = c, a.length > 2 || a[0] !== "" || a[1] !== "" ? (this._$AH = Array(a.length - 1).fill(new String()), this.strings = a) : this._$AH = z;
  }
  _$AI(n, s = this, a, l) {
    const c = this.strings;
    let f = !1;
    if (c === void 0) n = Yt(this, n, s, 0), f = !we(n) || n !== this._$AH && n !== St, f && (this._$AH = n);
    else {
      const g = n;
      let _, y;
      for (n = c[0], _ = 0; _ < c.length - 1; _++) y = Yt(this, g[a + _], s, _), y === St && (y = this._$AH[_]), f ||= !we(y) || y !== this._$AH[_], y === z ? n = z : n !== z && (n += (y ?? "") + c[_ + 1]), this._$AH[_] = y;
    }
    f && !l && this.j(n);
  }
  j(n) {
    n === z ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, n ?? "");
  }
}
class ta extends ti {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(n) {
    this.element[this.name] = n === z ? void 0 : n;
  }
}
let ea = class extends ti {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(n) {
    this.element.toggleAttribute(this.name, !!n && n !== z);
  }
};
class ia extends ti {
  constructor(n, s, a, l, c) {
    super(n, s, a, l, c), this.type = 5;
  }
  _$AI(n, s = this) {
    if ((n = Yt(this, n, s, 0) ?? z) === St) return;
    const a = this._$AH, l = n === z && a !== z || n.capture !== a.capture || n.once !== a.once || n.passive !== a.passive, c = n !== z && (a === z || l);
    l && this.element.removeEventListener(this.name, this, a), c && this.element.addEventListener(this.name, this, n), this._$AH = n;
  }
  handleEvent(n) {
    typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, n) : this._$AH.handleEvent(n);
  }
}
class na {
  constructor(n, s, a) {
    this.element = n, this.type = 6, this._$AN = void 0, this._$AM = s, this.options = a;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(n) {
    Yt(this, n);
  }
}
const oa = Xi.litHtmlPolyfillSupport;
oa?.(xe, Le), (Xi.litHtmlVersions ??= []).push("3.3.2");
const sa = (u, n, s) => {
  const a = s?.renderBefore ?? n;
  let l = a._$litPart$;
  if (l === void 0) {
    const c = s?.renderBefore ?? null;
    a._$litPart$ = l = new Le(n.insertBefore(be(), c), c, void 0, s ?? {});
  }
  return l._$AI(u), l;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const tn = globalThis;
let Kt = class extends Gt {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    const n = super.createRenderRoot();
    return this.renderOptions.renderBefore ??= n.firstChild, n;
  }
  update(n) {
    const s = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(n), this._$Do = sa(s, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(!0);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(!1);
  }
  render() {
    return St;
  }
};
Kt._$litElement$ = !0, Kt.finalized = !0, tn.litElementHydrateSupport?.({ LitElement: Kt });
const ra = tn.litElementPolyfillSupport;
ra?.({ LitElement: Kt });
(tn.litElementVersions ??= []).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const aa = { attribute: !0, type: String, converter: Ke, reflect: !1, hasChanged: Ji }, la = (u = aa, n, s) => {
  const { kind: a, metadata: l } = s;
  let c = globalThis.litPropertyMetadata.get(l);
  if (c === void 0 && globalThis.litPropertyMetadata.set(l, c = /* @__PURE__ */ new Map()), a === "setter" && ((u = Object.create(u)).wrapped = !0), c.set(s.name, u), a === "accessor") {
    const { name: f } = s;
    return { set(g) {
      const _ = n.get.call(this);
      n.set.call(this, g), this.requestUpdate(f, _, u, !0, g);
    }, init(g) {
      return g !== void 0 && this.C(f, void 0, u, g), g;
    } };
  }
  if (a === "setter") {
    const { name: f } = s;
    return function(g) {
      const _ = this[f];
      n.call(this, g), this.requestUpdate(f, _, u, !0, g);
    };
  }
  throw Error("Unsupported decorator location: " + a);
};
function en(u) {
  return (n, s) => typeof s == "object" ? la(u, n, s) : ((a, l, c) => {
    const f = l.hasOwnProperty(c);
    return l.constructor.createProperty(c, a), f ? Object.getOwnPropertyDescriptor(l, c) : void 0;
  })(u, n, s);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function Zt(u) {
  return en({ ...u, state: !0, attribute: !1 });
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const ha = (u, n, s) => (s.configurable = !0, s.enumerable = !0, Reflect.decorate && typeof n != "object" && Object.defineProperty(u, n, s), s);
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function ua(u, n) {
  return (s, a, l) => {
    const c = (f) => f.renderRoot?.querySelector(u) ?? null;
    return ha(s, a, { get() {
      return c(this);
    } });
  };
}
var Oo, Ro;
(function(u) {
  u.language = "language", u.system = "system", u.comma_decimal = "comma_decimal", u.decimal_comma = "decimal_comma", u.space_comma = "space_comma", u.none = "none";
})(Oo || (Oo = {})), (function(u) {
  u.language = "language", u.system = "system", u.am_pm = "12", u.twenty_four = "24";
})(Ro || (Ro = {}));
function Ni(u) {
  return u !== void 0 && u.action !== "none";
}
const ca = '.leaflet-pane,.leaflet-tile,.leaflet-marker-icon,.leaflet-marker-shadow,.leaflet-tile-container,.leaflet-pane>svg,.leaflet-pane>canvas,.leaflet-zoom-box,.leaflet-image-layer,.leaflet-layer{position:absolute;left:0;top:0}.leaflet-container{overflow:hidden}.leaflet-tile,.leaflet-marker-icon,.leaflet-marker-shadow{-webkit-user-select:none;-moz-user-select:none;user-select:none;-webkit-user-drag:none}.leaflet-tile::selection{background:transparent}.leaflet-safari .leaflet-tile{image-rendering:-webkit-optimize-contrast}.leaflet-safari .leaflet-tile-container{width:1600px;height:1600px;-webkit-transform-origin:0 0}.leaflet-marker-icon,.leaflet-marker-shadow{display:block}.leaflet-container .leaflet-overlay-pane svg{max-width:none!important;max-height:none!important}.leaflet-container .leaflet-marker-pane img,.leaflet-container .leaflet-shadow-pane img,.leaflet-container .leaflet-tile-pane img,.leaflet-container img.leaflet-image-layer,.leaflet-container .leaflet-tile{max-width:none!important;max-height:none!important;width:auto;padding:0}.leaflet-container img.leaflet-tile{mix-blend-mode:plus-lighter}.leaflet-container.leaflet-touch-zoom{-ms-touch-action:pan-x pan-y;touch-action:pan-x pan-y}.leaflet-container.leaflet-touch-drag{-ms-touch-action:pinch-zoom;touch-action:none;touch-action:pinch-zoom}.leaflet-container.leaflet-touch-drag.leaflet-touch-zoom{-ms-touch-action:none;touch-action:none}.leaflet-container{-webkit-tap-highlight-color:transparent}.leaflet-container a{-webkit-tap-highlight-color:rgba(51,181,229,.4)}.leaflet-tile{filter:inherit;visibility:hidden}.leaflet-tile-loaded{visibility:inherit}.leaflet-zoom-box{width:0;height:0;-moz-box-sizing:border-box;box-sizing:border-box;z-index:800}.leaflet-overlay-pane svg{-moz-user-select:none}.leaflet-pane{z-index:400}.leaflet-tile-pane{z-index:200}.leaflet-overlay-pane{z-index:400}.leaflet-shadow-pane{z-index:500}.leaflet-marker-pane{z-index:600}.leaflet-tooltip-pane{z-index:650}.leaflet-popup-pane{z-index:700}.leaflet-map-pane canvas{z-index:100}.leaflet-map-pane svg{z-index:200}.leaflet-vml-shape{width:1px;height:1px}.lvml{behavior:url(#default#VML);display:inline-block;position:absolute}.leaflet-control{position:relative;z-index:800;pointer-events:visiblePainted;pointer-events:auto}.leaflet-top,.leaflet-bottom{position:absolute;z-index:1000;pointer-events:none}.leaflet-top{top:0}.leaflet-right{right:0}.leaflet-bottom{bottom:0}.leaflet-left{left:0}.leaflet-control{float:left;clear:both}.leaflet-right .leaflet-control{float:right}.leaflet-top .leaflet-control{margin-top:10px}.leaflet-bottom .leaflet-control{margin-bottom:10px}.leaflet-left .leaflet-control{margin-left:10px}.leaflet-right .leaflet-control{margin-right:10px}.leaflet-fade-anim .leaflet-popup{opacity:0;-webkit-transition:opacity .2s linear;-moz-transition:opacity .2s linear;transition:opacity .2s linear}.leaflet-fade-anim .leaflet-map-pane .leaflet-popup{opacity:1}.leaflet-zoom-animated{-webkit-transform-origin:0 0;-ms-transform-origin:0 0;transform-origin:0 0}svg.leaflet-zoom-animated{will-change:transform}.leaflet-zoom-anim .leaflet-zoom-animated{-webkit-transition:-webkit-transform .25s cubic-bezier(0,0,.25,1);-moz-transition:-moz-transform .25s cubic-bezier(0,0,.25,1);transition:transform .25s cubic-bezier(0,0,.25,1)}.leaflet-zoom-anim .leaflet-tile,.leaflet-pan-anim .leaflet-tile{-webkit-transition:none;-moz-transition:none;transition:none}.leaflet-zoom-anim .leaflet-zoom-hide{visibility:hidden}.leaflet-interactive{cursor:pointer}.leaflet-grab{cursor:-webkit-grab;cursor:-moz-grab;cursor:grab}.leaflet-crosshair,.leaflet-crosshair .leaflet-interactive{cursor:crosshair}.leaflet-popup-pane,.leaflet-control{cursor:auto}.leaflet-dragging .leaflet-grab,.leaflet-dragging .leaflet-grab .leaflet-interactive,.leaflet-dragging .leaflet-marker-draggable{cursor:move;cursor:-webkit-grabbing;cursor:-moz-grabbing;cursor:grabbing}.leaflet-marker-icon,.leaflet-marker-shadow,.leaflet-image-layer,.leaflet-pane>svg path,.leaflet-tile-container{pointer-events:none}.leaflet-marker-icon.leaflet-interactive,.leaflet-image-layer.leaflet-interactive,.leaflet-pane>svg path.leaflet-interactive,svg.leaflet-image-layer.leaflet-interactive path{pointer-events:visiblePainted;pointer-events:auto}.leaflet-container{background:#ddd;outline-offset:1px}.leaflet-container a{color:#0078a8}.leaflet-zoom-box{border:2px dotted #38f;background:#ffffff80}.leaflet-container{font-family:Helvetica Neue,Arial,Helvetica,sans-serif;font-size:12px;font-size:.75rem;line-height:1.5}.leaflet-bar{box-shadow:0 1px 5px #000000a6;border-radius:4px}.leaflet-bar a{background-color:#fff;border-bottom:1px solid #ccc;width:26px;height:26px;line-height:26px;display:block;text-align:center;text-decoration:none;color:#000}.leaflet-bar a,.leaflet-control-layers-toggle{background-position:50% 50%;background-repeat:no-repeat;display:block}.leaflet-bar a:hover,.leaflet-bar a:focus{background-color:#f4f4f4}.leaflet-bar a:first-child{border-top-left-radius:4px;border-top-right-radius:4px}.leaflet-bar a:last-child{border-bottom-left-radius:4px;border-bottom-right-radius:4px;border-bottom:none}.leaflet-bar a.leaflet-disabled{cursor:default;background-color:#f4f4f4;color:#bbb}.leaflet-touch .leaflet-bar a{width:30px;height:30px;line-height:30px}.leaflet-touch .leaflet-bar a:first-child{border-top-left-radius:2px;border-top-right-radius:2px}.leaflet-touch .leaflet-bar a:last-child{border-bottom-left-radius:2px;border-bottom-right-radius:2px}.leaflet-control-zoom-in,.leaflet-control-zoom-out{font:700 18px Lucida Console,Monaco,monospace;text-indent:1px}.leaflet-touch .leaflet-control-zoom-in,.leaflet-touch .leaflet-control-zoom-out{font-size:22px}.leaflet-control-layers{box-shadow:0 1px 5px #0006;background:#fff;border-radius:5px}.leaflet-control-layers-toggle{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAaCAQAAAADQ4RFAAACf0lEQVR4AY1UM3gkARTePdvdoTxXKc+qTl3aU5U6b2Kbkz3Gtq3Zw6ziLGNPzrYx7946Tr6/ee/XeCQ4D3ykPtL5tHno4n0d/h3+xfuWHGLX81cn7r0iTNzjr7LrlxCqPtkbTQEHeqOrTy4Yyt3VCi/IOB0v7rVC7q45Q3Gr5K6jt+3Gl5nCoDD4MtO+j96Wu8atmhGqcNGHObuf8OM/x3AMx38+4Z2sPqzCxRFK2aF2e5Jol56XTLyggAMTL56XOMoS1W4pOyjUcGGQdZxU6qRh7B9Zp+PfpOFlqt0zyDZckPi1ttmIp03jX8gyJ8a/PG2yutpS/Vol7peZIbZcKBAEEheEIAgFbDkz5H6Zrkm2hVWGiXKiF4Ycw0RWKdtC16Q7qe3X4iOMxruonzegJzWaXFrU9utOSsLUmrc0YjeWYjCW4PDMADElpJSSQ0vQvA1Tm6/JlKnqFs1EGyZiFCqnRZTEJJJiKRYzVYzJck2Rm6P4iH+cmSY0YzimYa8l0EtTODFWhcMIMVqdsI2uiTvKmTisIDHJ3od5GILVhBCarCfVRmo4uTjkhrhzkiBV7SsaqS+TzrzM1qpGGUFt28pIySQHR6h7F6KSwGWm97ay+Z+ZqMcEjEWebE7wxCSQwpkhJqoZA5ivCdZDjJepuJ9IQjGGUmuXJdBFUygxVqVsxFsLMbDe8ZbDYVCGKxs+W080max1hFCarCfV+C1KATwcnvE9gRRuMP2prdbWGowm1KB1y+zwMMENkM755cJ2yPDtqhTI6ED1M/82yIDtC/4j4BijjeObflpO9I9MwXTCsSX8jWAFeHr05WoLTJ5G8IQVS/7vwR6ohirYM7f6HzYpogfS3R2OAAAAAElFTkSuQmCC);width:36px;height:36px}.leaflet-retina .leaflet-control-layers-toggle{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADQAAAA0CAQAAABvcdNgAAAEsklEQVR4AWL4TydIhpZK1kpWOlg0w3ZXP6D2soBtG42jeI6ZmQTHzAxiTbSJsYLjO9HhP+WOmcuhciVnmHVQcJnp7DFvScowZorad/+V/fVzMdMT2g9Cv9guXGv/7pYOrXh2U+RRR3dSd9JRx6bIFc/ekqHI29JC6pJ5ZEh1yWkhkbcFeSjxgx3L2m1cb1C7bceyxA+CNjT/Ifff+/kDk2u/w/33/IeCMOSaWZ4glosqT3DNnNZQ7Cs58/3Ce5HL78iZH/vKVIaYlqzfdLu8Vi7dnvUbEza5Idt36tquZFldl6N5Z/POLof0XLK61mZCmJSWjVF9tEjUluu74IUXvgttuVIHE7YxSkaYhJZam7yiM9Pv82JYfl9nptxZaxMJE4YSPty+vF0+Y2up9d3wwijfjZbabqm/3bZ9ecKHsiGmRflnn1MW4pjHf9oLufyn2z3y1D6n8g8TZhxyzipLNPnAUpsOiuWimg52psrTZYnOWYNDTMuWBWa0tJb4rgq1UvmutpaYEbZlwU3CLJm/ayYjHW5/h7xWLn9Hh1vepDkyf7dE7MtT5LR4e7yYpHrkhOUpEfssBLq2pPhAqoSWKUkk7EDqkmK6RrCEzqDjhNDWNE+XSMvkJRDWlZTmCW0l0PHQGRZY5t1L83kT0Y3l2SItk5JAWHl2dCOBm+fPu3fo5/3v61RMCO9Jx2EEYYhb0rmNQMX/vm7gqOEJLcXTGw3CAuRNeyaPWwjR8PRqKQ1PDA/dpv+on9Shox52WFnx0KY8onHayrJzm87i5h9xGw/tfkev0jGsQizqezUKjk12hBMKJ4kbCqGPVNXudyyrShovGw5CgxsRICxF6aRmSjlBnHRzg7Gx8fKqEubI2rahQYdR1YgDIRQO7JvQyD52hoIQx0mxa0ODtW2Iozn1le2iIRdzwWewedyZzewidueOGqlsn1MvcnQpuVwLGG3/IR1hIKxCjelIDZ8ldqWz25jWAsnldEnK0Zxro19TGVb2ffIZEsIO89EIEDvKMPrzmBOQcKQ+rroye6NgRRxqR4U8EAkz0CL6uSGOm6KQCdWjvjRiSP1BPalCRS5iQYiEIvxuBMJEWgzSoHADcVMuN7IuqqTeyUPq22qFimFtxDyBBJEwNyt6TM88blFHao/6tWWhuuOM4SAK4EI4QmFHA+SEyWlp4EQoJ13cYGzMu7yszEIBOm2rVmHUNqwAIQabISNMRstmdhNWcFLsSm+0tjJH1MdRxO5Nx0WDMhCtgD6OKgZeljJqJKc9po8juskR9XN0Y1lZ3mWjLR9JCO1jRDMd0fpYC2VnvjBSEFg7wBENc0R9HFlb0xvF1+TBEpF68d+DHR6IOWVv2BECtxo46hOFUBd/APU57WIoEwJhIi2CdpyZX0m93BZicktMj1AS9dClteUFAUNUIEygRZCtik5zSxI9MubTBH1GOiHsiLJ3OCoSZkILa9PxiN0EbvhsAo8tdAf9Seepd36lGWHmtNANTv5Jd0z4QYyeo/UEJqxKRpg5LZx6btLPsOaEmdMyxYdlc8LMaJnikDlhclqmPiQnTEpLUIZEwkRagjYkEibQErwhkTAKCLQEbUgkzJQWc/0PstHHcfEdQ+UAAAAASUVORK5CYII=);background-size:26px 26px}.leaflet-touch .leaflet-control-layers-toggle{width:44px;height:44px}.leaflet-control-layers .leaflet-control-layers-list,.leaflet-control-layers-expanded .leaflet-control-layers-toggle{display:none}.leaflet-control-layers-expanded .leaflet-control-layers-list{display:block;position:relative}.leaflet-control-layers-expanded{padding:6px 10px 6px 6px;color:#333;background:#fff}.leaflet-control-layers-scrollbar{overflow-y:scroll;overflow-x:hidden;padding-right:5px}.leaflet-control-layers-selector{margin-top:2px;position:relative;top:1px}.leaflet-control-layers label{display:block;font-size:13px;font-size:1.08333em}.leaflet-control-layers-separator{height:0;border-top:1px solid #ddd;margin:5px -10px 5px -6px}.leaflet-default-icon-path{background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABkAAAApCAYAAADAk4LOAAAFgUlEQVR4Aa1XA5BjWRTN2oW17d3YaZtr2962HUzbDNpjszW24mRt28p47v7zq/bXZtrp/lWnXr337j3nPCe85NcypgSFdugCpW5YoDAMRaIMqRi6aKq5E3YqDQO3qAwjVWrD8Ncq/RBpykd8oZUb/kaJutow8r1aP9II0WmLKLIsJyv1w/kqw9Ch2MYdB++12Onxee/QMwvf4/Dk/Lfp/i4nxTXtOoQ4pW5Aj7wpici1A9erdAN2OH64x8OSP9j3Ft3b7aWkTg/Fm91siTra0f9on5sQr9INejH6CUUUpavjFNq1B+Oadhxmnfa8RfEmN8VNAsQhPqF55xHkMzz3jSmChWU6f7/XZKNH+9+hBLOHYozuKQPxyMPUKkrX/K0uWnfFaJGS1QPRtZsOPtr3NsW0uyh6NNCOkU3Yz+bXbT3I8G3xE5EXLXtCXbbqwCO9zPQYPRTZ5vIDXD7U+w7rFDEoUUf7ibHIR4y6bLVPXrz8JVZEql13trxwue/uDivd3fkWRbS6/IA2bID4uk0UpF1N8qLlbBlXs4Ee7HLTfV1j54APvODnSfOWBqtKVvjgLKzF5YdEk5ewRkGlK0i33Eofffc7HT56jD7/6U+qH3Cx7SBLNntH5YIPvODnyfIXZYRVDPqgHtLs5ABHD3YzLuespb7t79FY34DjMwrVrcTuwlT55YMPvOBnRrJ4VXTdNnYug5ucHLBjEpt30701A3Ts+HEa73u6dT3FNWwflY86eMHPk+Yu+i6pzUpRrW7SNDg5JHR4KapmM5Wv2E8Tfcb1HoqqHMHU+uWDD7zg54mz5/2BSnizi9T1Dg4QQXLToGNCkb6tb1NU+QAlGr1++eADrzhn/u8Q2YZhQVlZ5+CAOtqfbhmaUCS1ezNFVm2imDbPmPng5wmz+gwh+oHDce0eUtQ6OGDIyR0uUhUsoO3vfDmmgOezH0mZN59x7MBi++WDL1g/eEiU3avlidO671bkLfwbw5XV2P8Pzo0ydy4t2/0eu33xYSOMOD8hTf4CrBtGMSoXfPLchX+J0ruSePw3LZeK0juPJbYzrhkH0io7B3k164hiGvawhOKMLkrQLyVpZg8rHFW7E2uHOL888IBPlNZ1FPzstSJM694fWr6RwpvcJK60+0HCILTBzZLFNdtAzJaohze60T8qBzyh5ZuOg5e7uwQppofEmf2++DYvmySqGBuKaicF1blQjhuHdvCIMvp8whTTfZzI7RldpwtSzL+F1+wkdZ2TBOW2gIF88PBTzD/gpeREAMEbxnJcaJHNHrpzji0gQCS6hdkEeYt9DF/2qPcEC8RM28Hwmr3sdNyht00byAut2k3gufWNtgtOEOFGUwcXWNDbdNbpgBGxEvKkOQsxivJx33iow0Vw5S6SVTrpVq11ysA2Rp7gTfPfktc6zhtXBBC+adRLshf6sG2RfHPZ5EAc4sVZ83yCN00Fk/4kggu40ZTvIEm5g24qtU4KjBrx/BTTH8ifVASAG7gKrnWxJDcU7x8X6Ecczhm3o6YicvsLXWfh3Ch1W0k8x0nXF+0fFxgt4phz8QvypiwCCFKMqXCnqXExjq10beH+UUA7+nG6mdG/Pu0f3LgFcGrl2s0kNNjpmoJ9o4B29CMO8dMT4Q5ox8uitF6fqsrJOr8qnwNbRzv6hSnG5wP+64C7h9lp30hKNtKdWjtdkbuPA19nJ7Tz3zR/ibgARbhb4AlhavcBebmTHcFl2fvYEnW0ox9xMxKBS8btJ+KiEbq9zA4RthQXDhPa0T9TEe69gWupwc6uBUphquXgf+/FrIjweHQS4/pduMe5ERUMHUd9xv8ZR98CxkS4F2n3EUrUZ10EYNw7BWm9x1GiPssi3GgiGRDKWRYZfXlON+dfNbM+GgIwYdwAAAAASUVORK5CYII=)}.leaflet-container .leaflet-control-attribution{background:#fff;background:#fffc;margin:0}.leaflet-control-attribution,.leaflet-control-scale-line{padding:0 5px;color:#333;line-height:1.4}.leaflet-control-attribution a{text-decoration:none}.leaflet-control-attribution a:hover,.leaflet-control-attribution a:focus{text-decoration:underline}.leaflet-attribution-flag{display:inline!important;vertical-align:baseline!important;width:1em;height:.6669em}.leaflet-left .leaflet-control-scale{margin-left:5px}.leaflet-bottom .leaflet-control-scale{margin-bottom:5px}.leaflet-control-scale-line{border:2px solid #777;border-top:none;line-height:1.1;padding:2px 5px 1px;white-space:nowrap;-moz-box-sizing:border-box;box-sizing:border-box;background:#fffc;text-shadow:1px 1px #fff}.leaflet-control-scale-line:not(:first-child){border-top:2px solid #777;border-bottom:none;margin-top:-2px}.leaflet-control-scale-line:not(:first-child):not(:last-child){border-bottom:2px solid #777}.leaflet-touch .leaflet-control-attribution,.leaflet-touch .leaflet-control-layers,.leaflet-touch .leaflet-bar{box-shadow:none}.leaflet-touch .leaflet-control-layers,.leaflet-touch .leaflet-bar{border:2px solid rgba(0,0,0,.2);background-clip:padding-box}.leaflet-popup{position:absolute;text-align:center;margin-bottom:20px}.leaflet-popup-content-wrapper{padding:1px;text-align:left;border-radius:12px}.leaflet-popup-content{margin:13px 24px 13px 20px;line-height:1.3;font-size:13px;font-size:1.08333em;min-height:1px}.leaflet-popup-content p{margin:1.3em 0}.leaflet-popup-tip-container{width:40px;height:20px;position:absolute;left:50%;margin-top:-1px;margin-left:-20px;overflow:hidden;pointer-events:none}.leaflet-popup-tip{width:17px;height:17px;padding:1px;margin:-10px auto 0;pointer-events:auto;-webkit-transform:rotate(45deg);-moz-transform:rotate(45deg);-ms-transform:rotate(45deg);transform:rotate(45deg)}.leaflet-popup-content-wrapper,.leaflet-popup-tip{background:#fff;color:#333;box-shadow:0 3px 14px #0006}.leaflet-container a.leaflet-popup-close-button{position:absolute;top:0;right:0;border:none;text-align:center;width:24px;height:24px;font:16px/24px Tahoma,Verdana,sans-serif;color:#757575;text-decoration:none;background:transparent}.leaflet-container a.leaflet-popup-close-button:hover,.leaflet-container a.leaflet-popup-close-button:focus{color:#585858}.leaflet-popup-scrolled{overflow:auto}.leaflet-oldie .leaflet-popup-content-wrapper{-ms-zoom:1}.leaflet-oldie .leaflet-popup-tip{width:24px;margin:0 auto;-ms-filter:"progid:DXImageTransform.Microsoft.Matrix(M11=0.70710678, M12=0.70710678, M21=-0.70710678, M22=0.70710678)";filter:progid:DXImageTransform.Microsoft.Matrix(M11=.70710678,M12=.70710678,M21=-.70710678,M22=.70710678)}.leaflet-oldie .leaflet-control-zoom,.leaflet-oldie .leaflet-control-layers,.leaflet-oldie .leaflet-popup-content-wrapper,.leaflet-oldie .leaflet-popup-tip{border:1px solid #999}.leaflet-div-icon{background:#fff;border:1px solid #666}.leaflet-tooltip{position:absolute;padding:6px;background-color:#fff;border:1px solid #fff;border-radius:3px;color:#222;white-space:nowrap;-webkit-user-select:none;-moz-user-select:none;-ms-user-select:none;user-select:none;pointer-events:none;box-shadow:0 1px 3px #0006}.leaflet-tooltip.leaflet-interactive{cursor:pointer;pointer-events:auto}.leaflet-tooltip-top:before,.leaflet-tooltip-bottom:before,.leaflet-tooltip-left:before,.leaflet-tooltip-right:before{position:absolute;pointer-events:none;border:6px solid transparent;background:transparent;content:""}.leaflet-tooltip-bottom{margin-top:6px}.leaflet-tooltip-top{margin-top:-6px}.leaflet-tooltip-bottom:before,.leaflet-tooltip-top:before{left:50%;margin-left:-6px}.leaflet-tooltip-top:before{bottom:0;margin-bottom:-12px;border-top-color:#fff}.leaflet-tooltip-bottom:before{top:0;margin-top:-12px;margin-left:-6px;border-bottom-color:#fff}.leaflet-tooltip-left{margin-left:-6px}.leaflet-tooltip-right{margin-left:6px}.leaflet-tooltip-left:before,.leaflet-tooltip-right:before{top:50%;margin-top:-6px}.leaflet-tooltip-left:before{right:0;margin-right:-12px;border-left-color:#fff}.leaflet-tooltip-right:before{left:0;margin-left:-12px;border-right-color:#fff}@media print{.leaflet-control{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
function da(u) {
  return u && u.__esModule && Object.prototype.hasOwnProperty.call(u, "default") ? u.default : u;
}
var ge = { exports: {} };
/* @preserve
 * Leaflet 1.9.4, a JS library for interactive maps. https://leafletjs.com
 * (c) 2010-2023 Vladimir Agafonkin, (c) 2010-2011 CloudMade
 */
var fa = ge.exports, Io;
function pa() {
  return Io || (Io = 1, (function(u, n) {
    (function(s, a) {
      a(n);
    })(fa, (function(s) {
      var a = "1.9.4";
      function l(t) {
        var e, i, o, r;
        for (i = 1, o = arguments.length; i < o; i++) {
          r = arguments[i];
          for (e in r)
            t[e] = r[e];
        }
        return t;
      }
      var c = Object.create || /* @__PURE__ */ (function() {
        function t() {
        }
        return function(e) {
          return t.prototype = e, new t();
        };
      })();
      function f(t, e) {
        var i = Array.prototype.slice;
        if (t.bind)
          return t.bind.apply(t, i.call(arguments, 1));
        var o = i.call(arguments, 2);
        return function() {
          return t.apply(e, o.length ? o.concat(i.call(arguments)) : arguments);
        };
      }
      var g = 0;
      function _(t) {
        return "_leaflet_id" in t || (t._leaflet_id = ++g), t._leaflet_id;
      }
      function y(t, e, i) {
        var o, r, h, d;
        return d = function() {
          o = !1, r && (h.apply(i, r), r = !1);
        }, h = function() {
          o ? r = arguments : (t.apply(i, arguments), setTimeout(d, e), o = !0);
        }, h;
      }
      function x(t, e, i) {
        var o = e[1], r = e[0], h = o - r;
        return t === o && i ? t : ((t - r) % h + h) % h + r;
      }
      function w() {
        return !1;
      }
      function $(t, e) {
        if (e === !1)
          return t;
        var i = Math.pow(10, e === void 0 ? 6 : e);
        return Math.round(t * i) / i;
      }
      function Z(t) {
        return t.trim ? t.trim() : t.replace(/^\s+|\s+$/g, "");
      }
      function H(t) {
        return Z(t).split(/\s+/);
      }
      function D(t, e) {
        Object.prototype.hasOwnProperty.call(t, "options") || (t.options = t.options ? c(t.options) : {});
        for (var i in e)
          t.options[i] = e[i];
        return t.options;
      }
      function Qt(t, e, i) {
        var o = [];
        for (var r in t)
          o.push(encodeURIComponent(i ? r.toUpperCase() : r) + "=" + encodeURIComponent(t[r]));
        return (!e || e.indexOf("?") === -1 ? "?" : "&") + o.join("&");
      }
      var fs = /\{ *([\w_ -]+) *\}/g;
      function rn(t, e) {
        return t.replace(fs, function(i, o) {
          var r = e[o];
          if (r === void 0)
            throw new Error("No value provided for variable " + i);
          return typeof r == "function" && (r = r(e)), r;
        });
      }
      var at = Array.isArray || function(t) {
        return Object.prototype.toString.call(t) === "[object Array]";
      };
      function ii(t, e) {
        for (var i = 0; i < t.length; i++)
          if (t[i] === e)
            return i;
        return -1;
      }
      var Te = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
      function ni(t) {
        return window["webkit" + t] || window["moz" + t] || window["ms" + t];
      }
      var an = 0;
      function ln(t) {
        var e = +/* @__PURE__ */ new Date(), i = Math.max(0, 16 - (e - an));
        return an = e + i, window.setTimeout(t, i);
      }
      var oi = window.requestAnimationFrame || ni("RequestAnimationFrame") || ln, hn = window.cancelAnimationFrame || ni("CancelAnimationFrame") || ni("CancelRequestAnimationFrame") || function(t) {
        window.clearTimeout(t);
      };
      function J(t, e, i) {
        if (i && oi === ln)
          t.call(e);
        else
          return oi.call(window, f(t, e));
      }
      function nt(t) {
        t && hn.call(window, t);
      }
      var ps = {
        __proto__: null,
        extend: l,
        create: c,
        bind: f,
        get lastId() {
          return g;
        },
        stamp: _,
        throttle: y,
        wrapNum: x,
        falseFn: w,
        formatNum: $,
        trim: Z,
        splitWords: H,
        setOptions: D,
        getParamString: Qt,
        template: rn,
        isArray: at,
        indexOf: ii,
        emptyImageUrl: Te,
        requestFn: oi,
        cancelFn: hn,
        requestAnimFrame: J,
        cancelAnimFrame: nt
      };
      function mt() {
      }
      mt.extend = function(t) {
        var e = function() {
          D(this), this.initialize && this.initialize.apply(this, arguments), this.callInitHooks();
        }, i = e.__super__ = this.prototype, o = c(i);
        o.constructor = e, e.prototype = o;
        for (var r in this)
          Object.prototype.hasOwnProperty.call(this, r) && r !== "prototype" && r !== "__super__" && (e[r] = this[r]);
        return t.statics && l(e, t.statics), t.includes && (ms(t.includes), l.apply(null, [o].concat(t.includes))), l(o, t), delete o.statics, delete o.includes, o.options && (o.options = i.options ? c(i.options) : {}, l(o.options, t.options)), o._initHooks = [], o.callInitHooks = function() {
          if (!this._initHooksCalled) {
            i.callInitHooks && i.callInitHooks.call(this), this._initHooksCalled = !0;
            for (var h = 0, d = o._initHooks.length; h < d; h++)
              o._initHooks[h].call(this);
          }
        }, e;
      }, mt.include = function(t) {
        var e = this.prototype.options;
        return l(this.prototype, t), t.options && (this.prototype.options = e, this.mergeOptions(t.options)), this;
      }, mt.mergeOptions = function(t) {
        return l(this.prototype.options, t), this;
      }, mt.addInitHook = function(t) {
        var e = Array.prototype.slice.call(arguments, 1), i = typeof t == "function" ? t : function() {
          this[t].apply(this, e);
        };
        return this.prototype._initHooks = this.prototype._initHooks || [], this.prototype._initHooks.push(i), this;
      };
      function ms(t) {
        if (!(typeof L > "u" || !L || !L.Mixin)) {
          t = at(t) ? t : [t];
          for (var e = 0; e < t.length; e++)
            t[e] === L.Mixin.Events && console.warn("Deprecated include of L.Mixin.Events: this property will be removed in future releases, please inherit from L.Evented instead.", new Error().stack);
        }
      }
      var et = {
        /* @method on(type: String, fn: Function, context?: Object): this
         * Adds a listener function (`fn`) to a particular event type of the object. You can optionally specify the context of the listener (object the this keyword will point to). You can also pass several space-separated types (e.g. `'click dblclick'`).
         *
         * @alternative
         * @method on(eventMap: Object): this
         * Adds a set of type/listener pairs, e.g. `{click: onClick, mousemove: onMouseMove}`
         */
        on: function(t, e, i) {
          if (typeof t == "object")
            for (var o in t)
              this._on(o, t[o], e);
          else {
            t = H(t);
            for (var r = 0, h = t.length; r < h; r++)
              this._on(t[r], e, i);
          }
          return this;
        },
        /* @method off(type: String, fn?: Function, context?: Object): this
         * Removes a previously added listener function. If no function is specified, it will remove all the listeners of that particular event from the object. Note that if you passed a custom context to `on`, you must pass the same context to `off` in order to remove the listener.
         *
         * @alternative
         * @method off(eventMap: Object): this
         * Removes a set of type/listener pairs.
         *
         * @alternative
         * @method off: this
         * Removes all listeners to all events on the object. This includes implicitly attached events.
         */
        off: function(t, e, i) {
          if (!arguments.length)
            delete this._events;
          else if (typeof t == "object")
            for (var o in t)
              this._off(o, t[o], e);
          else {
            t = H(t);
            for (var r = arguments.length === 1, h = 0, d = t.length; h < d; h++)
              r ? this._off(t[h]) : this._off(t[h], e, i);
          }
          return this;
        },
        // attach listener (without syntactic sugar now)
        _on: function(t, e, i, o) {
          if (typeof e != "function") {
            console.warn("wrong listener type: " + typeof e);
            return;
          }
          if (this._listens(t, e, i) === !1) {
            i === this && (i = void 0);
            var r = { fn: e, ctx: i };
            o && (r.once = !0), this._events = this._events || {}, this._events[t] = this._events[t] || [], this._events[t].push(r);
          }
        },
        _off: function(t, e, i) {
          var o, r, h;
          if (this._events && (o = this._events[t], !!o)) {
            if (arguments.length === 1) {
              if (this._firingCount)
                for (r = 0, h = o.length; r < h; r++)
                  o[r].fn = w;
              delete this._events[t];
              return;
            }
            if (typeof e != "function") {
              console.warn("wrong listener type: " + typeof e);
              return;
            }
            var d = this._listens(t, e, i);
            if (d !== !1) {
              var p = o[d];
              this._firingCount && (p.fn = w, this._events[t] = o = o.slice()), o.splice(d, 1);
            }
          }
        },
        // @method fire(type: String, data?: Object, propagate?: Boolean): this
        // Fires an event of the specified type. You can optionally provide a data
        // object — the first argument of the listener function will contain its
        // properties. The event can optionally be propagated to event parents.
        fire: function(t, e, i) {
          if (!this.listens(t, i))
            return this;
          var o = l({}, e, {
            type: t,
            target: this,
            sourceTarget: e && e.sourceTarget || this
          });
          if (this._events) {
            var r = this._events[t];
            if (r) {
              this._firingCount = this._firingCount + 1 || 1;
              for (var h = 0, d = r.length; h < d; h++) {
                var p = r[h], m = p.fn;
                p.once && this.off(t, m, p.ctx), m.call(p.ctx || this, o);
              }
              this._firingCount--;
            }
          }
          return i && this._propagateEvent(o), this;
        },
        // @method listens(type: String, propagate?: Boolean): Boolean
        // @method listens(type: String, fn: Function, context?: Object, propagate?: Boolean): Boolean
        // Returns `true` if a particular event type has any listeners attached to it.
        // The verification can optionally be propagated, it will return `true` if parents have the listener attached to it.
        listens: function(t, e, i, o) {
          typeof t != "string" && console.warn('"string" type argument expected');
          var r = e;
          typeof e != "function" && (o = !!e, r = void 0, i = void 0);
          var h = this._events && this._events[t];
          if (h && h.length && this._listens(t, r, i) !== !1)
            return !0;
          if (o) {
            for (var d in this._eventParents)
              if (this._eventParents[d].listens(t, e, i, o))
                return !0;
          }
          return !1;
        },
        // returns the index (number) or false
        _listens: function(t, e, i) {
          if (!this._events)
            return !1;
          var o = this._events[t] || [];
          if (!e)
            return !!o.length;
          i === this && (i = void 0);
          for (var r = 0, h = o.length; r < h; r++)
            if (o[r].fn === e && o[r].ctx === i)
              return r;
          return !1;
        },
        // @method once(…): this
        // Behaves as [`on(…)`](#evented-on), except the listener will only get fired once and then removed.
        once: function(t, e, i) {
          if (typeof t == "object")
            for (var o in t)
              this._on(o, t[o], e, !0);
          else {
            t = H(t);
            for (var r = 0, h = t.length; r < h; r++)
              this._on(t[r], e, i, !0);
          }
          return this;
        },
        // @method addEventParent(obj: Evented): this
        // Adds an event parent - an `Evented` that will receive propagated events
        addEventParent: function(t) {
          return this._eventParents = this._eventParents || {}, this._eventParents[_(t)] = t, this;
        },
        // @method removeEventParent(obj: Evented): this
        // Removes an event parent, so it will stop receiving propagated events
        removeEventParent: function(t) {
          return this._eventParents && delete this._eventParents[_(t)], this;
        },
        _propagateEvent: function(t) {
          for (var e in this._eventParents)
            this._eventParents[e].fire(t.type, l({
              layer: t.target,
              propagatedFrom: t.target
            }, t), !0);
        }
      };
      et.addEventListener = et.on, et.removeEventListener = et.clearAllEventListeners = et.off, et.addOneTimeEventListener = et.once, et.fireEvent = et.fire, et.hasEventListeners = et.listens;
      var te = mt.extend(et);
      function k(t, e, i) {
        this.x = i ? Math.round(t) : t, this.y = i ? Math.round(e) : e;
      }
      var un = Math.trunc || function(t) {
        return t > 0 ? Math.floor(t) : Math.ceil(t);
      };
      k.prototype = {
        // @method clone(): Point
        // Returns a copy of the current point.
        clone: function() {
          return new k(this.x, this.y);
        },
        // @method add(otherPoint: Point): Point
        // Returns the result of addition of the current and the given points.
        add: function(t) {
          return this.clone()._add(S(t));
        },
        _add: function(t) {
          return this.x += t.x, this.y += t.y, this;
        },
        // @method subtract(otherPoint: Point): Point
        // Returns the result of subtraction of the given point from the current.
        subtract: function(t) {
          return this.clone()._subtract(S(t));
        },
        _subtract: function(t) {
          return this.x -= t.x, this.y -= t.y, this;
        },
        // @method divideBy(num: Number): Point
        // Returns the result of division of the current point by the given number.
        divideBy: function(t) {
          return this.clone()._divideBy(t);
        },
        _divideBy: function(t) {
          return this.x /= t, this.y /= t, this;
        },
        // @method multiplyBy(num: Number): Point
        // Returns the result of multiplication of the current point by the given number.
        multiplyBy: function(t) {
          return this.clone()._multiplyBy(t);
        },
        _multiplyBy: function(t) {
          return this.x *= t, this.y *= t, this;
        },
        // @method scaleBy(scale: Point): Point
        // Multiply each coordinate of the current point by each coordinate of
        // `scale`. In linear algebra terms, multiply the point by the
        // [scaling matrix](https://en.wikipedia.org/wiki/Scaling_%28geometry%29#Matrix_representation)
        // defined by `scale`.
        scaleBy: function(t) {
          return new k(this.x * t.x, this.y * t.y);
        },
        // @method unscaleBy(scale: Point): Point
        // Inverse of `scaleBy`. Divide each coordinate of the current point by
        // each coordinate of `scale`.
        unscaleBy: function(t) {
          return new k(this.x / t.x, this.y / t.y);
        },
        // @method round(): Point
        // Returns a copy of the current point with rounded coordinates.
        round: function() {
          return this.clone()._round();
        },
        _round: function() {
          return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
        },
        // @method floor(): Point
        // Returns a copy of the current point with floored coordinates (rounded down).
        floor: function() {
          return this.clone()._floor();
        },
        _floor: function() {
          return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
        },
        // @method ceil(): Point
        // Returns a copy of the current point with ceiled coordinates (rounded up).
        ceil: function() {
          return this.clone()._ceil();
        },
        _ceil: function() {
          return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
        },
        // @method trunc(): Point
        // Returns a copy of the current point with truncated coordinates (rounded towards zero).
        trunc: function() {
          return this.clone()._trunc();
        },
        _trunc: function() {
          return this.x = un(this.x), this.y = un(this.y), this;
        },
        // @method distanceTo(otherPoint: Point): Number
        // Returns the cartesian distance between the current and the given points.
        distanceTo: function(t) {
          t = S(t);
          var e = t.x - this.x, i = t.y - this.y;
          return Math.sqrt(e * e + i * i);
        },
        // @method equals(otherPoint: Point): Boolean
        // Returns `true` if the given point has the same coordinates.
        equals: function(t) {
          return t = S(t), t.x === this.x && t.y === this.y;
        },
        // @method contains(otherPoint: Point): Boolean
        // Returns `true` if both coordinates of the given point are less than the corresponding current point coordinates (in absolute values).
        contains: function(t) {
          return t = S(t), Math.abs(t.x) <= Math.abs(this.x) && Math.abs(t.y) <= Math.abs(this.y);
        },
        // @method toString(): String
        // Returns a string representation of the point for debugging purposes.
        toString: function() {
          return "Point(" + $(this.x) + ", " + $(this.y) + ")";
        }
      };
      function S(t, e, i) {
        return t instanceof k ? t : at(t) ? new k(t[0], t[1]) : t == null ? t : typeof t == "object" && "x" in t && "y" in t ? new k(t.x, t.y) : new k(t, e, i);
      }
      function F(t, e) {
        if (t)
          for (var i = e ? [t, e] : t, o = 0, r = i.length; o < r; o++)
            this.extend(i[o]);
      }
      F.prototype = {
        // @method extend(point: Point): this
        // Extends the bounds to contain the given point.
        // @alternative
        // @method extend(otherBounds: Bounds): this
        // Extend the bounds to contain the given bounds
        extend: function(t) {
          var e, i;
          if (!t)
            return this;
          if (t instanceof k || typeof t[0] == "number" || "x" in t)
            e = i = S(t);
          else if (t = X(t), e = t.min, i = t.max, !e || !i)
            return this;
          return !this.min && !this.max ? (this.min = e.clone(), this.max = i.clone()) : (this.min.x = Math.min(e.x, this.min.x), this.max.x = Math.max(i.x, this.max.x), this.min.y = Math.min(e.y, this.min.y), this.max.y = Math.max(i.y, this.max.y)), this;
        },
        // @method getCenter(round?: Boolean): Point
        // Returns the center point of the bounds.
        getCenter: function(t) {
          return S(
            (this.min.x + this.max.x) / 2,
            (this.min.y + this.max.y) / 2,
            t
          );
        },
        // @method getBottomLeft(): Point
        // Returns the bottom-left point of the bounds.
        getBottomLeft: function() {
          return S(this.min.x, this.max.y);
        },
        // @method getTopRight(): Point
        // Returns the top-right point of the bounds.
        getTopRight: function() {
          return S(this.max.x, this.min.y);
        },
        // @method getTopLeft(): Point
        // Returns the top-left point of the bounds (i.e. [`this.min`](#bounds-min)).
        getTopLeft: function() {
          return this.min;
        },
        // @method getBottomRight(): Point
        // Returns the bottom-right point of the bounds (i.e. [`this.max`](#bounds-max)).
        getBottomRight: function() {
          return this.max;
        },
        // @method getSize(): Point
        // Returns the size of the given bounds
        getSize: function() {
          return this.max.subtract(this.min);
        },
        // @method contains(otherBounds: Bounds): Boolean
        // Returns `true` if the rectangle contains the given one.
        // @alternative
        // @method contains(point: Point): Boolean
        // Returns `true` if the rectangle contains the given point.
        contains: function(t) {
          var e, i;
          return typeof t[0] == "number" || t instanceof k ? t = S(t) : t = X(t), t instanceof F ? (e = t.min, i = t.max) : e = i = t, e.x >= this.min.x && i.x <= this.max.x && e.y >= this.min.y && i.y <= this.max.y;
        },
        // @method intersects(otherBounds: Bounds): Boolean
        // Returns `true` if the rectangle intersects the given bounds. Two bounds
        // intersect if they have at least one point in common.
        intersects: function(t) {
          t = X(t);
          var e = this.min, i = this.max, o = t.min, r = t.max, h = r.x >= e.x && o.x <= i.x, d = r.y >= e.y && o.y <= i.y;
          return h && d;
        },
        // @method overlaps(otherBounds: Bounds): Boolean
        // Returns `true` if the rectangle overlaps the given bounds. Two bounds
        // overlap if their intersection is an area.
        overlaps: function(t) {
          t = X(t);
          var e = this.min, i = this.max, o = t.min, r = t.max, h = r.x > e.x && o.x < i.x, d = r.y > e.y && o.y < i.y;
          return h && d;
        },
        // @method isValid(): Boolean
        // Returns `true` if the bounds are properly initialized.
        isValid: function() {
          return !!(this.min && this.max);
        },
        // @method pad(bufferRatio: Number): Bounds
        // Returns bounds created by extending or retracting the current bounds by a given ratio in each direction.
        // For example, a ratio of 0.5 extends the bounds by 50% in each direction.
        // Negative values will retract the bounds.
        pad: function(t) {
          var e = this.min, i = this.max, o = Math.abs(e.x - i.x) * t, r = Math.abs(e.y - i.y) * t;
          return X(
            S(e.x - o, e.y - r),
            S(i.x + o, i.y + r)
          );
        },
        // @method equals(otherBounds: Bounds): Boolean
        // Returns `true` if the rectangle is equivalent to the given bounds.
        equals: function(t) {
          return t ? (t = X(t), this.min.equals(t.getTopLeft()) && this.max.equals(t.getBottomRight())) : !1;
        }
      };
      function X(t, e) {
        return !t || t instanceof F ? t : new F(t, e);
      }
      function Q(t, e) {
        if (t)
          for (var i = e ? [t, e] : t, o = 0, r = i.length; o < r; o++)
            this.extend(i[o]);
      }
      Q.prototype = {
        // @method extend(latlng: LatLng): this
        // Extend the bounds to contain the given point
        // @alternative
        // @method extend(otherBounds: LatLngBounds): this
        // Extend the bounds to contain the given bounds
        extend: function(t) {
          var e = this._southWest, i = this._northEast, o, r;
          if (t instanceof B)
            o = t, r = t;
          else if (t instanceof Q) {
            if (o = t._southWest, r = t._northEast, !o || !r)
              return this;
          } else
            return t ? this.extend(O(t) || W(t)) : this;
          return !e && !i ? (this._southWest = new B(o.lat, o.lng), this._northEast = new B(r.lat, r.lng)) : (e.lat = Math.min(o.lat, e.lat), e.lng = Math.min(o.lng, e.lng), i.lat = Math.max(r.lat, i.lat), i.lng = Math.max(r.lng, i.lng)), this;
        },
        // @method pad(bufferRatio: Number): LatLngBounds
        // Returns bounds created by extending or retracting the current bounds by a given ratio in each direction.
        // For example, a ratio of 0.5 extends the bounds by 50% in each direction.
        // Negative values will retract the bounds.
        pad: function(t) {
          var e = this._southWest, i = this._northEast, o = Math.abs(e.lat - i.lat) * t, r = Math.abs(e.lng - i.lng) * t;
          return new Q(
            new B(e.lat - o, e.lng - r),
            new B(i.lat + o, i.lng + r)
          );
        },
        // @method getCenter(): LatLng
        // Returns the center point of the bounds.
        getCenter: function() {
          return new B(
            (this._southWest.lat + this._northEast.lat) / 2,
            (this._southWest.lng + this._northEast.lng) / 2
          );
        },
        // @method getSouthWest(): LatLng
        // Returns the south-west point of the bounds.
        getSouthWest: function() {
          return this._southWest;
        },
        // @method getNorthEast(): LatLng
        // Returns the north-east point of the bounds.
        getNorthEast: function() {
          return this._northEast;
        },
        // @method getNorthWest(): LatLng
        // Returns the north-west point of the bounds.
        getNorthWest: function() {
          return new B(this.getNorth(), this.getWest());
        },
        // @method getSouthEast(): LatLng
        // Returns the south-east point of the bounds.
        getSouthEast: function() {
          return new B(this.getSouth(), this.getEast());
        },
        // @method getWest(): Number
        // Returns the west longitude of the bounds
        getWest: function() {
          return this._southWest.lng;
        },
        // @method getSouth(): Number
        // Returns the south latitude of the bounds
        getSouth: function() {
          return this._southWest.lat;
        },
        // @method getEast(): Number
        // Returns the east longitude of the bounds
        getEast: function() {
          return this._northEast.lng;
        },
        // @method getNorth(): Number
        // Returns the north latitude of the bounds
        getNorth: function() {
          return this._northEast.lat;
        },
        // @method contains(otherBounds: LatLngBounds): Boolean
        // Returns `true` if the rectangle contains the given one.
        // @alternative
        // @method contains (latlng: LatLng): Boolean
        // Returns `true` if the rectangle contains the given point.
        contains: function(t) {
          typeof t[0] == "number" || t instanceof B || "lat" in t ? t = O(t) : t = W(t);
          var e = this._southWest, i = this._northEast, o, r;
          return t instanceof Q ? (o = t.getSouthWest(), r = t.getNorthEast()) : o = r = t, o.lat >= e.lat && r.lat <= i.lat && o.lng >= e.lng && r.lng <= i.lng;
        },
        // @method intersects(otherBounds: LatLngBounds): Boolean
        // Returns `true` if the rectangle intersects the given bounds. Two bounds intersect if they have at least one point in common.
        intersects: function(t) {
          t = W(t);
          var e = this._southWest, i = this._northEast, o = t.getSouthWest(), r = t.getNorthEast(), h = r.lat >= e.lat && o.lat <= i.lat, d = r.lng >= e.lng && o.lng <= i.lng;
          return h && d;
        },
        // @method overlaps(otherBounds: LatLngBounds): Boolean
        // Returns `true` if the rectangle overlaps the given bounds. Two bounds overlap if their intersection is an area.
        overlaps: function(t) {
          t = W(t);
          var e = this._southWest, i = this._northEast, o = t.getSouthWest(), r = t.getNorthEast(), h = r.lat > e.lat && o.lat < i.lat, d = r.lng > e.lng && o.lng < i.lng;
          return h && d;
        },
        // @method toBBoxString(): String
        // Returns a string with bounding box coordinates in a 'southwest_lng,southwest_lat,northeast_lng,northeast_lat' format. Useful for sending requests to web services that return geo data.
        toBBoxString: function() {
          return [this.getWest(), this.getSouth(), this.getEast(), this.getNorth()].join(",");
        },
        // @method equals(otherBounds: LatLngBounds, maxMargin?: Number): Boolean
        // Returns `true` if the rectangle is equivalent (within a small margin of error) to the given bounds. The margin of error can be overridden by setting `maxMargin` to a small number.
        equals: function(t, e) {
          return t ? (t = W(t), this._southWest.equals(t.getSouthWest(), e) && this._northEast.equals(t.getNorthEast(), e)) : !1;
        },
        // @method isValid(): Boolean
        // Returns `true` if the bounds are properly initialized.
        isValid: function() {
          return !!(this._southWest && this._northEast);
        }
      };
      function W(t, e) {
        return t instanceof Q ? t : new Q(t, e);
      }
      function B(t, e, i) {
        if (isNaN(t) || isNaN(e))
          throw new Error("Invalid LatLng object: (" + t + ", " + e + ")");
        this.lat = +t, this.lng = +e, i !== void 0 && (this.alt = +i);
      }
      B.prototype = {
        // @method equals(otherLatLng: LatLng, maxMargin?: Number): Boolean
        // Returns `true` if the given `LatLng` point is at the same position (within a small margin of error). The margin of error can be overridden by setting `maxMargin` to a small number.
        equals: function(t, e) {
          if (!t)
            return !1;
          t = O(t);
          var i = Math.max(
            Math.abs(this.lat - t.lat),
            Math.abs(this.lng - t.lng)
          );
          return i <= (e === void 0 ? 1e-9 : e);
        },
        // @method toString(): String
        // Returns a string representation of the point (for debugging purposes).
        toString: function(t) {
          return "LatLng(" + $(this.lat, t) + ", " + $(this.lng, t) + ")";
        },
        // @method distanceTo(otherLatLng: LatLng): Number
        // Returns the distance (in meters) to the given `LatLng` calculated using the [Spherical Law of Cosines](https://en.wikipedia.org/wiki/Spherical_law_of_cosines).
        distanceTo: function(t) {
          return xt.distance(this, O(t));
        },
        // @method wrap(): LatLng
        // Returns a new `LatLng` object with the longitude wrapped so it's always between -180 and +180 degrees.
        wrap: function() {
          return xt.wrapLatLng(this);
        },
        // @method toBounds(sizeInMeters: Number): LatLngBounds
        // Returns a new `LatLngBounds` object in which each boundary is `sizeInMeters/2` meters apart from the `LatLng`.
        toBounds: function(t) {
          var e = 180 * t / 40075017, i = e / Math.cos(Math.PI / 180 * this.lat);
          return W(
            [this.lat - e, this.lng - i],
            [this.lat + e, this.lng + i]
          );
        },
        clone: function() {
          return new B(this.lat, this.lng, this.alt);
        }
      };
      function O(t, e, i) {
        return t instanceof B ? t : at(t) && typeof t[0] != "object" ? t.length === 3 ? new B(t[0], t[1], t[2]) : t.length === 2 ? new B(t[0], t[1]) : null : t == null ? t : typeof t == "object" && "lat" in t ? new B(t.lat, "lng" in t ? t.lng : t.lon, t.alt) : e === void 0 ? null : new B(t, e, i);
      }
      var _t = {
        // @method latLngToPoint(latlng: LatLng, zoom: Number): Point
        // Projects geographical coordinates into pixel coordinates for a given zoom.
        latLngToPoint: function(t, e) {
          var i = this.projection.project(t), o = this.scale(e);
          return this.transformation._transform(i, o);
        },
        // @method pointToLatLng(point: Point, zoom: Number): LatLng
        // The inverse of `latLngToPoint`. Projects pixel coordinates on a given
        // zoom into geographical coordinates.
        pointToLatLng: function(t, e) {
          var i = this.scale(e), o = this.transformation.untransform(t, i);
          return this.projection.unproject(o);
        },
        // @method project(latlng: LatLng): Point
        // Projects geographical coordinates into coordinates in units accepted for
        // this CRS (e.g. meters for EPSG:3857, for passing it to WMS services).
        project: function(t) {
          return this.projection.project(t);
        },
        // @method unproject(point: Point): LatLng
        // Given a projected coordinate returns the corresponding LatLng.
        // The inverse of `project`.
        unproject: function(t) {
          return this.projection.unproject(t);
        },
        // @method scale(zoom: Number): Number
        // Returns the scale used when transforming projected coordinates into
        // pixel coordinates for a particular zoom. For example, it returns
        // `256 * 2^zoom` for Mercator-based CRS.
        scale: function(t) {
          return 256 * Math.pow(2, t);
        },
        // @method zoom(scale: Number): Number
        // Inverse of `scale()`, returns the zoom level corresponding to a scale
        // factor of `scale`.
        zoom: function(t) {
          return Math.log(t / 256) / Math.LN2;
        },
        // @method getProjectedBounds(zoom: Number): Bounds
        // Returns the projection's bounds scaled and transformed for the provided `zoom`.
        getProjectedBounds: function(t) {
          if (this.infinite)
            return null;
          var e = this.projection.bounds, i = this.scale(t), o = this.transformation.transform(e.min, i), r = this.transformation.transform(e.max, i);
          return new F(o, r);
        },
        // @method distance(latlng1: LatLng, latlng2: LatLng): Number
        // Returns the distance between two geographical coordinates.
        // @property code: String
        // Standard code name of the CRS passed into WMS services (e.g. `'EPSG:3857'`)
        //
        // @property wrapLng: Number[]
        // An array of two numbers defining whether the longitude (horizontal) coordinate
        // axis wraps around a given range and how. Defaults to `[-180, 180]` in most
        // geographical CRSs. If `undefined`, the longitude axis does not wrap around.
        //
        // @property wrapLat: Number[]
        // Like `wrapLng`, but for the latitude (vertical) axis.
        // wrapLng: [min, max],
        // wrapLat: [min, max],
        // @property infinite: Boolean
        // If true, the coordinate space will be unbounded (infinite in both axes)
        infinite: !1,
        // @method wrapLatLng(latlng: LatLng): LatLng
        // Returns a `LatLng` where lat and lng has been wrapped according to the
        // CRS's `wrapLat` and `wrapLng` properties, if they are outside the CRS's bounds.
        wrapLatLng: function(t) {
          var e = this.wrapLng ? x(t.lng, this.wrapLng, !0) : t.lng, i = this.wrapLat ? x(t.lat, this.wrapLat, !0) : t.lat, o = t.alt;
          return new B(i, e, o);
        },
        // @method wrapLatLngBounds(bounds: LatLngBounds): LatLngBounds
        // Returns a `LatLngBounds` with the same size as the given one, ensuring
        // that its center is within the CRS's bounds.
        // Only accepts actual `L.LatLngBounds` instances, not arrays.
        wrapLatLngBounds: function(t) {
          var e = t.getCenter(), i = this.wrapLatLng(e), o = e.lat - i.lat, r = e.lng - i.lng;
          if (o === 0 && r === 0)
            return t;
          var h = t.getSouthWest(), d = t.getNorthEast(), p = new B(h.lat - o, h.lng - r), m = new B(d.lat - o, d.lng - r);
          return new Q(p, m);
        }
      }, xt = l({}, _t, {
        wrapLng: [-180, 180],
        // Mean Earth Radius, as recommended for use by
        // the International Union of Geodesy and Geophysics,
        // see https://rosettacode.org/wiki/Haversine_formula
        R: 6371e3,
        // distance between two geographical points using spherical law of cosines approximation
        distance: function(t, e) {
          var i = Math.PI / 180, o = t.lat * i, r = e.lat * i, h = Math.sin((e.lat - t.lat) * i / 2), d = Math.sin((e.lng - t.lng) * i / 2), p = h * h + Math.cos(o) * Math.cos(r) * d * d, m = 2 * Math.atan2(Math.sqrt(p), Math.sqrt(1 - p));
          return this.R * m;
        }
      }), cn = 6378137, si = {
        R: cn,
        MAX_LATITUDE: 85.0511287798,
        project: function(t) {
          var e = Math.PI / 180, i = this.MAX_LATITUDE, o = Math.max(Math.min(i, t.lat), -i), r = Math.sin(o * e);
          return new k(
            this.R * t.lng * e,
            this.R * Math.log((1 + r) / (1 - r)) / 2
          );
        },
        unproject: function(t) {
          var e = 180 / Math.PI;
          return new B(
            (2 * Math.atan(Math.exp(t.y / this.R)) - Math.PI / 2) * e,
            t.x * e / this.R
          );
        },
        bounds: (function() {
          var t = cn * Math.PI;
          return new F([-t, -t], [t, t]);
        })()
      };
      function ri(t, e, i, o) {
        if (at(t)) {
          this._a = t[0], this._b = t[1], this._c = t[2], this._d = t[3];
          return;
        }
        this._a = t, this._b = e, this._c = i, this._d = o;
      }
      ri.prototype = {
        // @method transform(point: Point, scale?: Number): Point
        // Returns a transformed point, optionally multiplied by the given scale.
        // Only accepts actual `L.Point` instances, not arrays.
        transform: function(t, e) {
          return this._transform(t.clone(), e);
        },
        // destructive transform (faster)
        _transform: function(t, e) {
          return e = e || 1, t.x = e * (this._a * t.x + this._b), t.y = e * (this._c * t.y + this._d), t;
        },
        // @method untransform(point: Point, scale?: Number): Point
        // Returns the reverse transformation of the given point, optionally divided
        // by the given scale. Only accepts actual `L.Point` instances, not arrays.
        untransform: function(t, e) {
          return e = e || 1, new k(
            (t.x / e - this._b) / this._a,
            (t.y / e - this._d) / this._c
          );
        }
      };
      function ee(t, e, i, o) {
        return new ri(t, e, i, o);
      }
      var ai = l({}, xt, {
        code: "EPSG:3857",
        projection: si,
        transformation: (function() {
          var t = 0.5 / (Math.PI * si.R);
          return ee(t, 0.5, -t, 0.5);
        })()
      }), _s = l({}, ai, {
        code: "EPSG:900913"
      });
      function dn(t) {
        return document.createElementNS("http://www.w3.org/2000/svg", t);
      }
      function fn(t, e) {
        var i = "", o, r, h, d, p, m;
        for (o = 0, h = t.length; o < h; o++) {
          for (p = t[o], r = 0, d = p.length; r < d; r++)
            m = p[r], i += (r ? "L" : "M") + m.x + " " + m.y;
          i += e ? P.svg ? "z" : "x" : "";
        }
        return i || "M0 0";
      }
      var li = document.documentElement.style, Se = "ActiveXObject" in window, gs = Se && !document.addEventListener, pn = "msLaunchUri" in navigator && !("documentMode" in document), hi = ct("webkit"), mn = ct("android"), _n = ct("android 2") || ct("android 3"), vs = parseInt(/WebKit\/([0-9]+)|$/.exec(navigator.userAgent)[1], 10), ys = mn && ct("Google") && vs < 537 && !("AudioNode" in window), ui = !!window.opera, gn = !pn && ct("chrome"), vn = ct("gecko") && !hi && !ui && !Se, bs = !gn && ct("safari"), yn = ct("phantom"), bn = "OTransition" in li, ws = navigator.platform.indexOf("Win") === 0, wn = Se && "transition" in li, ci = "WebKitCSSMatrix" in window && "m11" in new window.WebKitCSSMatrix() && !_n, xn = "MozPerspective" in li, xs = !window.L_DISABLE_3D && (wn || ci || xn) && !bn && !yn, ie = typeof orientation < "u" || ct("mobile"), Ps = ie && hi, Ls = ie && ci, Pn = !window.PointerEvent && window.MSPointerEvent, Ln = !!(window.PointerEvent || Pn), Tn = "ontouchstart" in window || !!window.TouchEvent, Ts = !window.L_NO_TOUCH && (Tn || Ln), Ss = ie && ui, ks = ie && vn, As = (window.devicePixelRatio || window.screen.deviceXDPI / window.screen.logicalXDPI) > 1, Es = (function() {
        var t = !1;
        try {
          var e = Object.defineProperty({}, "passive", {
            get: function() {
              t = !0;
            }
          });
          window.addEventListener("testPassiveEventSupport", w, e), window.removeEventListener("testPassiveEventSupport", w, e);
        } catch {
        }
        return t;
      })(), Cs = (function() {
        return !!document.createElement("canvas").getContext;
      })(), di = !!(document.createElementNS && dn("svg").createSVGRect), Ms = !!di && (function() {
        var t = document.createElement("div");
        return t.innerHTML = "<svg/>", (t.firstChild && t.firstChild.namespaceURI) === "http://www.w3.org/2000/svg";
      })(), zs = !di && (function() {
        try {
          var t = document.createElement("div");
          t.innerHTML = '<v:shape adj="1"/>';
          var e = t.firstChild;
          return e.style.behavior = "url(#default#VML)", e && typeof e.adj == "object";
        } catch {
          return !1;
        }
      })(), Os = navigator.platform.indexOf("Mac") === 0, Rs = navigator.platform.indexOf("Linux") === 0;
      function ct(t) {
        return navigator.userAgent.toLowerCase().indexOf(t) >= 0;
      }
      var P = {
        ie: Se,
        ielt9: gs,
        edge: pn,
        webkit: hi,
        android: mn,
        android23: _n,
        androidStock: ys,
        opera: ui,
        chrome: gn,
        gecko: vn,
        safari: bs,
        phantom: yn,
        opera12: bn,
        win: ws,
        ie3d: wn,
        webkit3d: ci,
        gecko3d: xn,
        any3d: xs,
        mobile: ie,
        mobileWebkit: Ps,
        mobileWebkit3d: Ls,
        msPointer: Pn,
        pointer: Ln,
        touch: Ts,
        touchNative: Tn,
        mobileOpera: Ss,
        mobileGecko: ks,
        retina: As,
        passiveEvents: Es,
        canvas: Cs,
        svg: di,
        vml: zs,
        inlineSvg: Ms,
        mac: Os,
        linux: Rs
      }, Sn = P.msPointer ? "MSPointerDown" : "pointerdown", kn = P.msPointer ? "MSPointerMove" : "pointermove", An = P.msPointer ? "MSPointerUp" : "pointerup", En = P.msPointer ? "MSPointerCancel" : "pointercancel", fi = {
        touchstart: Sn,
        touchmove: kn,
        touchend: An,
        touchcancel: En
      }, Cn = {
        touchstart: Ns,
        touchmove: ke,
        touchend: ke,
        touchcancel: ke
      }, Dt = {}, Mn = !1;
      function Is(t, e, i) {
        return e === "touchstart" && Ds(), Cn[e] ? (i = Cn[e].bind(this, i), t.addEventListener(fi[e], i, !1), i) : (console.warn("wrong event specified:", e), w);
      }
      function $s(t, e, i) {
        if (!fi[e]) {
          console.warn("wrong event specified:", e);
          return;
        }
        t.removeEventListener(fi[e], i, !1);
      }
      function Zs(t) {
        Dt[t.pointerId] = t;
      }
      function Bs(t) {
        Dt[t.pointerId] && (Dt[t.pointerId] = t);
      }
      function zn(t) {
        delete Dt[t.pointerId];
      }
      function Ds() {
        Mn || (document.addEventListener(Sn, Zs, !0), document.addEventListener(kn, Bs, !0), document.addEventListener(An, zn, !0), document.addEventListener(En, zn, !0), Mn = !0);
      }
      function ke(t, e) {
        if (e.pointerType !== (e.MSPOINTER_TYPE_MOUSE || "mouse")) {
          e.touches = [];
          for (var i in Dt)
            e.touches.push(Dt[i]);
          e.changedTouches = [e], t(e);
        }
      }
      function Ns(t, e) {
        e.MSPOINTER_TYPE_TOUCH && e.pointerType === e.MSPOINTER_TYPE_TOUCH && K(e), ke(t, e);
      }
      function Hs(t) {
        var e = {}, i, o;
        for (o in t)
          i = t[o], e[o] = i && i.bind ? i.bind(t) : i;
        return t = e, e.type = "dblclick", e.detail = 2, e.isTrusted = !1, e._simulated = !0, e;
      }
      var Fs = 200;
      function js(t, e) {
        t.addEventListener("dblclick", e);
        var i = 0, o;
        function r(h) {
          if (h.detail !== 1) {
            o = h.detail;
            return;
          }
          if (!(h.pointerType === "mouse" || h.sourceCapabilities && !h.sourceCapabilities.firesTouchEvents)) {
            var d = Zn(h);
            if (!(d.some(function(m) {
              return m instanceof HTMLLabelElement && m.attributes.for;
            }) && !d.some(function(m) {
              return m instanceof HTMLInputElement || m instanceof HTMLSelectElement;
            }))) {
              var p = Date.now();
              p - i <= Fs ? (o++, o === 2 && e(Hs(h))) : o = 1, i = p;
            }
          }
        }
        return t.addEventListener("click", r), {
          dblclick: e,
          simDblclick: r
        };
      }
      function Us(t, e) {
        t.removeEventListener("dblclick", e.dblclick), t.removeEventListener("click", e.simDblclick);
      }
      var pi = Ce(
        ["transform", "webkitTransform", "OTransform", "MozTransform", "msTransform"]
      ), ne = Ce(
        ["webkitTransition", "transition", "OTransition", "MozTransition", "msTransition"]
      ), On = ne === "webkitTransition" || ne === "OTransition" ? ne + "End" : "transitionend";
      function Rn(t) {
        return typeof t == "string" ? document.getElementById(t) : t;
      }
      function oe(t, e) {
        var i = t.style[e] || t.currentStyle && t.currentStyle[e];
        if ((!i || i === "auto") && document.defaultView) {
          var o = document.defaultView.getComputedStyle(t, null);
          i = o ? o[e] : null;
        }
        return i === "auto" ? null : i;
      }
      function I(t, e, i) {
        var o = document.createElement(t);
        return o.className = e || "", i && i.appendChild(o), o;
      }
      function j(t) {
        var e = t.parentNode;
        e && e.removeChild(t);
      }
      function Ae(t) {
        for (; t.firstChild; )
          t.removeChild(t.firstChild);
      }
      function Nt(t) {
        var e = t.parentNode;
        e && e.lastChild !== t && e.appendChild(t);
      }
      function Ht(t) {
        var e = t.parentNode;
        e && e.firstChild !== t && e.insertBefore(t, e.firstChild);
      }
      function mi(t, e) {
        if (t.classList !== void 0)
          return t.classList.contains(e);
        var i = Ee(t);
        return i.length > 0 && new RegExp("(^|\\s)" + e + "(\\s|$)").test(i);
      }
      function E(t, e) {
        if (t.classList !== void 0)
          for (var i = H(e), o = 0, r = i.length; o < r; o++)
            t.classList.add(i[o]);
        else if (!mi(t, e)) {
          var h = Ee(t);
          _i(t, (h ? h + " " : "") + e);
        }
      }
      function U(t, e) {
        t.classList !== void 0 ? t.classList.remove(e) : _i(t, Z((" " + Ee(t) + " ").replace(" " + e + " ", " ")));
      }
      function _i(t, e) {
        t.className.baseVal === void 0 ? t.className = e : t.className.baseVal = e;
      }
      function Ee(t) {
        return t.correspondingElement && (t = t.correspondingElement), t.className.baseVal === void 0 ? t.className : t.className.baseVal;
      }
      function ot(t, e) {
        "opacity" in t.style ? t.style.opacity = e : "filter" in t.style && Ws(t, e);
      }
      function Ws(t, e) {
        var i = !1, o = "DXImageTransform.Microsoft.Alpha";
        try {
          i = t.filters.item(o);
        } catch {
          if (e === 1)
            return;
        }
        e = Math.round(e * 100), i ? (i.Enabled = e !== 100, i.Opacity = e) : t.style.filter += " progid:" + o + "(opacity=" + e + ")";
      }
      function Ce(t) {
        for (var e = document.documentElement.style, i = 0; i < t.length; i++)
          if (t[i] in e)
            return t[i];
        return !1;
      }
      function kt(t, e, i) {
        var o = e || new k(0, 0);
        t.style[pi] = (P.ie3d ? "translate(" + o.x + "px," + o.y + "px)" : "translate3d(" + o.x + "px," + o.y + "px,0)") + (i ? " scale(" + i + ")" : "");
      }
      function V(t, e) {
        t._leaflet_pos = e, P.any3d ? kt(t, e) : (t.style.left = e.x + "px", t.style.top = e.y + "px");
      }
      function At(t) {
        return t._leaflet_pos || new k(0, 0);
      }
      var se, re, gi;
      if ("onselectstart" in document)
        se = function() {
          A(window, "selectstart", K);
        }, re = function() {
          N(window, "selectstart", K);
        };
      else {
        var ae = Ce(
          ["userSelect", "WebkitUserSelect", "OUserSelect", "MozUserSelect", "msUserSelect"]
        );
        se = function() {
          if (ae) {
            var t = document.documentElement.style;
            gi = t[ae], t[ae] = "none";
          }
        }, re = function() {
          ae && (document.documentElement.style[ae] = gi, gi = void 0);
        };
      }
      function vi() {
        A(window, "dragstart", K);
      }
      function yi() {
        N(window, "dragstart", K);
      }
      var Me, bi;
      function wi(t) {
        for (; t.tabIndex === -1; )
          t = t.parentNode;
        t.style && (ze(), Me = t, bi = t.style.outlineStyle, t.style.outlineStyle = "none", A(window, "keydown", ze));
      }
      function ze() {
        Me && (Me.style.outlineStyle = bi, Me = void 0, bi = void 0, N(window, "keydown", ze));
      }
      function In(t) {
        do
          t = t.parentNode;
        while ((!t.offsetWidth || !t.offsetHeight) && t !== document.body);
        return t;
      }
      function xi(t) {
        var e = t.getBoundingClientRect();
        return {
          x: e.width / t.offsetWidth || 1,
          y: e.height / t.offsetHeight || 1,
          boundingClientRect: e
        };
      }
      var Vs = {
        __proto__: null,
        TRANSFORM: pi,
        TRANSITION: ne,
        TRANSITION_END: On,
        get: Rn,
        getStyle: oe,
        create: I,
        remove: j,
        empty: Ae,
        toFront: Nt,
        toBack: Ht,
        hasClass: mi,
        addClass: E,
        removeClass: U,
        setClass: _i,
        getClass: Ee,
        setOpacity: ot,
        testProp: Ce,
        setTransform: kt,
        setPosition: V,
        getPosition: At,
        get disableTextSelection() {
          return se;
        },
        get enableTextSelection() {
          return re;
        },
        disableImageDrag: vi,
        enableImageDrag: yi,
        preventOutline: wi,
        restoreOutline: ze,
        getSizedParentNode: In,
        getScale: xi
      };
      function A(t, e, i, o) {
        if (e && typeof e == "object")
          for (var r in e)
            Li(t, r, e[r], i);
        else {
          e = H(e);
          for (var h = 0, d = e.length; h < d; h++)
            Li(t, e[h], i, o);
        }
        return this;
      }
      var dt = "_leaflet_events";
      function N(t, e, i, o) {
        if (arguments.length === 1)
          $n(t), delete t[dt];
        else if (e && typeof e == "object")
          for (var r in e)
            Ti(t, r, e[r], i);
        else if (e = H(e), arguments.length === 2)
          $n(t, function(p) {
            return ii(e, p) !== -1;
          });
        else
          for (var h = 0, d = e.length; h < d; h++)
            Ti(t, e[h], i, o);
        return this;
      }
      function $n(t, e) {
        for (var i in t[dt]) {
          var o = i.split(/\d/)[0];
          (!e || e(o)) && Ti(t, o, null, null, i);
        }
      }
      var Pi = {
        mouseenter: "mouseover",
        mouseleave: "mouseout",
        wheel: !("onwheel" in window) && "mousewheel"
      };
      function Li(t, e, i, o) {
        var r = e + _(i) + (o ? "_" + _(o) : "");
        if (t[dt] && t[dt][r])
          return this;
        var h = function(p) {
          return i.call(o || t, p || window.event);
        }, d = h;
        !P.touchNative && P.pointer && e.indexOf("touch") === 0 ? h = Is(t, e, h) : P.touch && e === "dblclick" ? h = js(t, h) : "addEventListener" in t ? e === "touchstart" || e === "touchmove" || e === "wheel" || e === "mousewheel" ? t.addEventListener(Pi[e] || e, h, P.passiveEvents ? { passive: !1 } : !1) : e === "mouseenter" || e === "mouseleave" ? (h = function(p) {
          p = p || window.event, ki(t, p) && d(p);
        }, t.addEventListener(Pi[e], h, !1)) : t.addEventListener(e, d, !1) : t.attachEvent("on" + e, h), t[dt] = t[dt] || {}, t[dt][r] = h;
      }
      function Ti(t, e, i, o, r) {
        r = r || e + _(i) + (o ? "_" + _(o) : "");
        var h = t[dt] && t[dt][r];
        if (!h)
          return this;
        !P.touchNative && P.pointer && e.indexOf("touch") === 0 ? $s(t, e, h) : P.touch && e === "dblclick" ? Us(t, h) : "removeEventListener" in t ? t.removeEventListener(Pi[e] || e, h, !1) : t.detachEvent("on" + e, h), t[dt][r] = null;
      }
      function Et(t) {
        return t.stopPropagation ? t.stopPropagation() : t.originalEvent ? t.originalEvent._stopped = !0 : t.cancelBubble = !0, this;
      }
      function Si(t) {
        return Li(t, "wheel", Et), this;
      }
      function le(t) {
        return A(t, "mousedown touchstart dblclick contextmenu", Et), t._leaflet_disable_click = !0, this;
      }
      function K(t) {
        return t.preventDefault ? t.preventDefault() : t.returnValue = !1, this;
      }
      function Ct(t) {
        return K(t), Et(t), this;
      }
      function Zn(t) {
        if (t.composedPath)
          return t.composedPath();
        for (var e = [], i = t.target; i; )
          e.push(i), i = i.parentNode;
        return e;
      }
      function Bn(t, e) {
        if (!e)
          return new k(t.clientX, t.clientY);
        var i = xi(e), o = i.boundingClientRect;
        return new k(
          // offset.left/top values are in page scale (like clientX/Y),
          // whereas clientLeft/Top (border width) values are the original values (before CSS scale applies).
          (t.clientX - o.left) / i.x - e.clientLeft,
          (t.clientY - o.top) / i.y - e.clientTop
        );
      }
      var qs = P.linux && P.chrome ? window.devicePixelRatio : P.mac ? window.devicePixelRatio * 3 : window.devicePixelRatio > 0 ? 2 * window.devicePixelRatio : 1;
      function Dn(t) {
        return P.edge ? t.wheelDeltaY / 2 : (
          // Don't trust window-geometry-based delta
          t.deltaY && t.deltaMode === 0 ? -t.deltaY / qs : (
            // Pixels
            t.deltaY && t.deltaMode === 1 ? -t.deltaY * 20 : (
              // Lines
              t.deltaY && t.deltaMode === 2 ? -t.deltaY * 60 : (
                // Pages
                t.deltaX || t.deltaZ ? 0 : (
                  // Skip horizontal/depth wheel events
                  t.wheelDelta ? (t.wheelDeltaY || t.wheelDelta) / 2 : (
                    // Legacy IE pixels
                    t.detail && Math.abs(t.detail) < 32765 ? -t.detail * 20 : (
                      // Legacy Moz lines
                      t.detail ? t.detail / -32765 * 60 : (
                        // Legacy Moz pages
                        0
                      )
                    )
                  )
                )
              )
            )
          )
        );
      }
      function ki(t, e) {
        var i = e.relatedTarget;
        if (!i)
          return !0;
        try {
          for (; i && i !== t; )
            i = i.parentNode;
        } catch {
          return !1;
        }
        return i !== t;
      }
      var Gs = {
        __proto__: null,
        on: A,
        off: N,
        stopPropagation: Et,
        disableScrollPropagation: Si,
        disableClickPropagation: le,
        preventDefault: K,
        stop: Ct,
        getPropagationPath: Zn,
        getMousePosition: Bn,
        getWheelDelta: Dn,
        isExternalTarget: ki,
        addListener: A,
        removeListener: N
      }, Nn = te.extend({
        // @method run(el: HTMLElement, newPos: Point, duration?: Number, easeLinearity?: Number)
        // Run an animation of a given element to a new position, optionally setting
        // duration in seconds (`0.25` by default) and easing linearity factor (3rd
        // argument of the [cubic bezier curve](https://cubic-bezier.com/#0,0,.5,1),
        // `0.5` by default).
        run: function(t, e, i, o) {
          this.stop(), this._el = t, this._inProgress = !0, this._duration = i || 0.25, this._easeOutPower = 1 / Math.max(o || 0.5, 0.2), this._startPos = At(t), this._offset = e.subtract(this._startPos), this._startTime = +/* @__PURE__ */ new Date(), this.fire("start"), this._animate();
        },
        // @method stop()
        // Stops the animation (if currently running).
        stop: function() {
          this._inProgress && (this._step(!0), this._complete());
        },
        _animate: function() {
          this._animId = J(this._animate, this), this._step();
        },
        _step: function(t) {
          var e = +/* @__PURE__ */ new Date() - this._startTime, i = this._duration * 1e3;
          e < i ? this._runFrame(this._easeOut(e / i), t) : (this._runFrame(1), this._complete());
        },
        _runFrame: function(t, e) {
          var i = this._startPos.add(this._offset.multiplyBy(t));
          e && i._round(), V(this._el, i), this.fire("step");
        },
        _complete: function() {
          nt(this._animId), this._inProgress = !1, this.fire("end");
        },
        _easeOut: function(t) {
          return 1 - Math.pow(1 - t, this._easeOutPower);
        }
      }), R = te.extend({
        options: {
          // @section Map State Options
          // @option crs: CRS = L.CRS.EPSG3857
          // The [Coordinate Reference System](#crs) to use. Don't change this if you're not
          // sure what it means.
          crs: ai,
          // @option center: LatLng = undefined
          // Initial geographic center of the map
          center: void 0,
          // @option zoom: Number = undefined
          // Initial map zoom level
          zoom: void 0,
          // @option minZoom: Number = *
          // Minimum zoom level of the map.
          // If not specified and at least one `GridLayer` or `TileLayer` is in the map,
          // the lowest of their `minZoom` options will be used instead.
          minZoom: void 0,
          // @option maxZoom: Number = *
          // Maximum zoom level of the map.
          // If not specified and at least one `GridLayer` or `TileLayer` is in the map,
          // the highest of their `maxZoom` options will be used instead.
          maxZoom: void 0,
          // @option layers: Layer[] = []
          // Array of layers that will be added to the map initially
          layers: [],
          // @option maxBounds: LatLngBounds = null
          // When this option is set, the map restricts the view to the given
          // geographical bounds, bouncing the user back if the user tries to pan
          // outside the view. To set the restriction dynamically, use
          // [`setMaxBounds`](#map-setmaxbounds) method.
          maxBounds: void 0,
          // @option renderer: Renderer = *
          // The default method for drawing vector layers on the map. `L.SVG`
          // or `L.Canvas` by default depending on browser support.
          renderer: void 0,
          // @section Animation Options
          // @option zoomAnimation: Boolean = true
          // Whether the map zoom animation is enabled. By default it's enabled
          // in all browsers that support CSS3 Transitions except Android.
          zoomAnimation: !0,
          // @option zoomAnimationThreshold: Number = 4
          // Won't animate zoom if the zoom difference exceeds this value.
          zoomAnimationThreshold: 4,
          // @option fadeAnimation: Boolean = true
          // Whether the tile fade animation is enabled. By default it's enabled
          // in all browsers that support CSS3 Transitions except Android.
          fadeAnimation: !0,
          // @option markerZoomAnimation: Boolean = true
          // Whether markers animate their zoom with the zoom animation, if disabled
          // they will disappear for the length of the animation. By default it's
          // enabled in all browsers that support CSS3 Transitions except Android.
          markerZoomAnimation: !0,
          // @option transform3DLimit: Number = 2^23
          // Defines the maximum size of a CSS translation transform. The default
          // value should not be changed unless a web browser positions layers in
          // the wrong place after doing a large `panBy`.
          transform3DLimit: 8388608,
          // Precision limit of a 32-bit float
          // @section Interaction Options
          // @option zoomSnap: Number = 1
          // Forces the map's zoom level to always be a multiple of this, particularly
          // right after a [`fitBounds()`](#map-fitbounds) or a pinch-zoom.
          // By default, the zoom level snaps to the nearest integer; lower values
          // (e.g. `0.5` or `0.1`) allow for greater granularity. A value of `0`
          // means the zoom level will not be snapped after `fitBounds` or a pinch-zoom.
          zoomSnap: 1,
          // @option zoomDelta: Number = 1
          // Controls how much the map's zoom level will change after a
          // [`zoomIn()`](#map-zoomin), [`zoomOut()`](#map-zoomout), pressing `+`
          // or `-` on the keyboard, or using the [zoom controls](#control-zoom).
          // Values smaller than `1` (e.g. `0.5`) allow for greater granularity.
          zoomDelta: 1,
          // @option trackResize: Boolean = true
          // Whether the map automatically handles browser window resize to update itself.
          trackResize: !0
        },
        initialize: function(t, e) {
          e = D(this, e), this._handlers = [], this._layers = {}, this._zoomBoundLayers = {}, this._sizeChanged = !0, this._initContainer(t), this._initLayout(), this._onResize = f(this._onResize, this), this._initEvents(), e.maxBounds && this.setMaxBounds(e.maxBounds), e.zoom !== void 0 && (this._zoom = this._limitZoom(e.zoom)), e.center && e.zoom !== void 0 && this.setView(O(e.center), e.zoom, { reset: !0 }), this.callInitHooks(), this._zoomAnimated = ne && P.any3d && !P.mobileOpera && this.options.zoomAnimation, this._zoomAnimated && (this._createAnimProxy(), A(this._proxy, On, this._catchTransitionEnd, this)), this._addLayers(this.options.layers);
        },
        // @section Methods for modifying map state
        // @method setView(center: LatLng, zoom: Number, options?: Zoom/pan options): this
        // Sets the view of the map (geographical center and zoom) with the given
        // animation options.
        setView: function(t, e, i) {
          if (e = e === void 0 ? this._zoom : this._limitZoom(e), t = this._limitCenter(O(t), e, this.options.maxBounds), i = i || {}, this._stop(), this._loaded && !i.reset && i !== !0) {
            i.animate !== void 0 && (i.zoom = l({ animate: i.animate }, i.zoom), i.pan = l({ animate: i.animate, duration: i.duration }, i.pan));
            var o = this._zoom !== e ? this._tryAnimatedZoom && this._tryAnimatedZoom(t, e, i.zoom) : this._tryAnimatedPan(t, i.pan);
            if (o)
              return clearTimeout(this._sizeTimer), this;
          }
          return this._resetView(t, e, i.pan && i.pan.noMoveStart), this;
        },
        // @method setZoom(zoom: Number, options?: Zoom/pan options): this
        // Sets the zoom of the map.
        setZoom: function(t, e) {
          return this._loaded ? this.setView(this.getCenter(), t, { zoom: e }) : (this._zoom = t, this);
        },
        // @method zoomIn(delta?: Number, options?: Zoom options): this
        // Increases the zoom of the map by `delta` ([`zoomDelta`](#map-zoomdelta) by default).
        zoomIn: function(t, e) {
          return t = t || (P.any3d ? this.options.zoomDelta : 1), this.setZoom(this._zoom + t, e);
        },
        // @method zoomOut(delta?: Number, options?: Zoom options): this
        // Decreases the zoom of the map by `delta` ([`zoomDelta`](#map-zoomdelta) by default).
        zoomOut: function(t, e) {
          return t = t || (P.any3d ? this.options.zoomDelta : 1), this.setZoom(this._zoom - t, e);
        },
        // @method setZoomAround(latlng: LatLng, zoom: Number, options: Zoom options): this
        // Zooms the map while keeping a specified geographical point on the map
        // stationary (e.g. used internally for scroll zoom and double-click zoom).
        // @alternative
        // @method setZoomAround(offset: Point, zoom: Number, options: Zoom options): this
        // Zooms the map while keeping a specified pixel on the map (relative to the top-left corner) stationary.
        setZoomAround: function(t, e, i) {
          var o = this.getZoomScale(e), r = this.getSize().divideBy(2), h = t instanceof k ? t : this.latLngToContainerPoint(t), d = h.subtract(r).multiplyBy(1 - 1 / o), p = this.containerPointToLatLng(r.add(d));
          return this.setView(p, e, { zoom: i });
        },
        _getBoundsCenterZoom: function(t, e) {
          e = e || {}, t = t.getBounds ? t.getBounds() : W(t);
          var i = S(e.paddingTopLeft || e.padding || [0, 0]), o = S(e.paddingBottomRight || e.padding || [0, 0]), r = this.getBoundsZoom(t, !1, i.add(o));
          if (r = typeof e.maxZoom == "number" ? Math.min(e.maxZoom, r) : r, r === 1 / 0)
            return {
              center: t.getCenter(),
              zoom: r
            };
          var h = o.subtract(i).divideBy(2), d = this.project(t.getSouthWest(), r), p = this.project(t.getNorthEast(), r), m = this.unproject(d.add(p).divideBy(2).add(h), r);
          return {
            center: m,
            zoom: r
          };
        },
        // @method fitBounds(bounds: LatLngBounds, options?: fitBounds options): this
        // Sets a map view that contains the given geographical bounds with the
        // maximum zoom level possible.
        fitBounds: function(t, e) {
          if (t = W(t), !t.isValid())
            throw new Error("Bounds are not valid.");
          var i = this._getBoundsCenterZoom(t, e);
          return this.setView(i.center, i.zoom, e);
        },
        // @method fitWorld(options?: fitBounds options): this
        // Sets a map view that mostly contains the whole world with the maximum
        // zoom level possible.
        fitWorld: function(t) {
          return this.fitBounds([[-90, -180], [90, 180]], t);
        },
        // @method panTo(latlng: LatLng, options?: Pan options): this
        // Pans the map to a given center.
        panTo: function(t, e) {
          return this.setView(t, this._zoom, { pan: e });
        },
        // @method panBy(offset: Point, options?: Pan options): this
        // Pans the map by a given number of pixels (animated).
        panBy: function(t, e) {
          if (t = S(t).round(), e = e || {}, !t.x && !t.y)
            return this.fire("moveend");
          if (e.animate !== !0 && !this.getSize().contains(t))
            return this._resetView(this.unproject(this.project(this.getCenter()).add(t)), this.getZoom()), this;
          if (this._panAnim || (this._panAnim = new Nn(), this._panAnim.on({
            step: this._onPanTransitionStep,
            end: this._onPanTransitionEnd
          }, this)), e.noMoveStart || this.fire("movestart"), e.animate !== !1) {
            E(this._mapPane, "leaflet-pan-anim");
            var i = this._getMapPanePos().subtract(t).round();
            this._panAnim.run(this._mapPane, i, e.duration || 0.25, e.easeLinearity);
          } else
            this._rawPanBy(t), this.fire("move").fire("moveend");
          return this;
        },
        // @method flyTo(latlng: LatLng, zoom?: Number, options?: Zoom/pan options): this
        // Sets the view of the map (geographical center and zoom) performing a smooth
        // pan-zoom animation.
        flyTo: function(t, e, i) {
          if (i = i || {}, i.animate === !1 || !P.any3d)
            return this.setView(t, e, i);
          this._stop();
          var o = this.project(this.getCenter()), r = this.project(t), h = this.getSize(), d = this._zoom;
          t = O(t), e = e === void 0 ? d : e;
          var p = Math.max(h.x, h.y), m = p * this.getZoomScale(d, e), v = r.distanceTo(o) || 1, b = 1.42, T = b * b;
          function C(q) {
            var Ue = q ? -1 : 1, $r = q ? m : p, Zr = m * m - p * p + Ue * T * T * v * v, Br = 2 * $r * T * v, Bi = Zr / Br, wo = Math.sqrt(Bi * Bi + 1) - Bi, Dr = wo < 1e-9 ? -18 : Math.log(wo);
            return Dr;
          }
          function Y(q) {
            return (Math.exp(q) - Math.exp(-q)) / 2;
          }
          function G(q) {
            return (Math.exp(q) + Math.exp(-q)) / 2;
          }
          function rt(q) {
            return Y(q) / G(q);
          }
          var tt = C(0);
          function qt(q) {
            return p * (G(tt) / G(tt + b * q));
          }
          function zr(q) {
            return p * (G(tt) * rt(tt + b * q) - Y(tt)) / T;
          }
          function Or(q) {
            return 1 - Math.pow(1 - q, 1.5);
          }
          var Rr = Date.now(), yo = (C(1) - tt) / b, Ir = i.duration ? 1e3 * i.duration : 1e3 * yo * 0.8;
          function bo() {
            var q = (Date.now() - Rr) / Ir, Ue = Or(q) * yo;
            q <= 1 ? (this._flyToFrame = J(bo, this), this._move(
              this.unproject(o.add(r.subtract(o).multiplyBy(zr(Ue) / v)), d),
              this.getScaleZoom(p / qt(Ue), d),
              { flyTo: !0 }
            )) : this._move(t, e)._moveEnd(!0);
          }
          return this._moveStart(!0, i.noMoveStart), bo.call(this), this;
        },
        // @method flyToBounds(bounds: LatLngBounds, options?: fitBounds options): this
        // Sets the view of the map with a smooth animation like [`flyTo`](#map-flyto),
        // but takes a bounds parameter like [`fitBounds`](#map-fitbounds).
        flyToBounds: function(t, e) {
          var i = this._getBoundsCenterZoom(t, e);
          return this.flyTo(i.center, i.zoom, e);
        },
        // @method setMaxBounds(bounds: LatLngBounds): this
        // Restricts the map view to the given bounds (see the [maxBounds](#map-maxbounds) option).
        setMaxBounds: function(t) {
          return t = W(t), this.listens("moveend", this._panInsideMaxBounds) && this.off("moveend", this._panInsideMaxBounds), t.isValid() ? (this.options.maxBounds = t, this._loaded && this._panInsideMaxBounds(), this.on("moveend", this._panInsideMaxBounds)) : (this.options.maxBounds = null, this);
        },
        // @method setMinZoom(zoom: Number): this
        // Sets the lower limit for the available zoom levels (see the [minZoom](#map-minzoom) option).
        setMinZoom: function(t) {
          var e = this.options.minZoom;
          return this.options.minZoom = t, this._loaded && e !== t && (this.fire("zoomlevelschange"), this.getZoom() < this.options.minZoom) ? this.setZoom(t) : this;
        },
        // @method setMaxZoom(zoom: Number): this
        // Sets the upper limit for the available zoom levels (see the [maxZoom](#map-maxzoom) option).
        setMaxZoom: function(t) {
          var e = this.options.maxZoom;
          return this.options.maxZoom = t, this._loaded && e !== t && (this.fire("zoomlevelschange"), this.getZoom() > this.options.maxZoom) ? this.setZoom(t) : this;
        },
        // @method panInsideBounds(bounds: LatLngBounds, options?: Pan options): this
        // Pans the map to the closest view that would lie inside the given bounds (if it's not already), controlling the animation using the options specific, if any.
        panInsideBounds: function(t, e) {
          this._enforcingBounds = !0;
          var i = this.getCenter(), o = this._limitCenter(i, this._zoom, W(t));
          return i.equals(o) || this.panTo(o, e), this._enforcingBounds = !1, this;
        },
        // @method panInside(latlng: LatLng, options?: padding options): this
        // Pans the map the minimum amount to make the `latlng` visible. Use
        // padding options to fit the display to more restricted bounds.
        // If `latlng` is already within the (optionally padded) display bounds,
        // the map will not be panned.
        panInside: function(t, e) {
          e = e || {};
          var i = S(e.paddingTopLeft || e.padding || [0, 0]), o = S(e.paddingBottomRight || e.padding || [0, 0]), r = this.project(this.getCenter()), h = this.project(t), d = this.getPixelBounds(), p = X([d.min.add(i), d.max.subtract(o)]), m = p.getSize();
          if (!p.contains(h)) {
            this._enforcingBounds = !0;
            var v = h.subtract(p.getCenter()), b = p.extend(h).getSize().subtract(m);
            r.x += v.x < 0 ? -b.x : b.x, r.y += v.y < 0 ? -b.y : b.y, this.panTo(this.unproject(r), e), this._enforcingBounds = !1;
          }
          return this;
        },
        // @method invalidateSize(options: Zoom/pan options): this
        // Checks if the map container size changed and updates the map if so —
        // call it after you've changed the map size dynamically, also animating
        // pan by default. If `options.pan` is `false`, panning will not occur.
        // If `options.debounceMoveend` is `true`, it will delay `moveend` event so
        // that it doesn't happen often even if the method is called many
        // times in a row.
        // @alternative
        // @method invalidateSize(animate: Boolean): this
        // Checks if the map container size changed and updates the map if so —
        // call it after you've changed the map size dynamically, also animating
        // pan by default.
        invalidateSize: function(t) {
          if (!this._loaded)
            return this;
          t = l({
            animate: !1,
            pan: !0
          }, t === !0 ? { animate: !0 } : t);
          var e = this.getSize();
          this._sizeChanged = !0, this._lastCenter = null;
          var i = this.getSize(), o = e.divideBy(2).round(), r = i.divideBy(2).round(), h = o.subtract(r);
          return !h.x && !h.y ? this : (t.animate && t.pan ? this.panBy(h) : (t.pan && this._rawPanBy(h), this.fire("move"), t.debounceMoveend ? (clearTimeout(this._sizeTimer), this._sizeTimer = setTimeout(f(this.fire, this, "moveend"), 200)) : this.fire("moveend")), this.fire("resize", {
            oldSize: e,
            newSize: i
          }));
        },
        // @section Methods for modifying map state
        // @method stop(): this
        // Stops the currently running `panTo` or `flyTo` animation, if any.
        stop: function() {
          return this.setZoom(this._limitZoom(this._zoom)), this.options.zoomSnap || this.fire("viewreset"), this._stop();
        },
        // @section Geolocation methods
        // @method locate(options?: Locate options): this
        // Tries to locate the user using the Geolocation API, firing a [`locationfound`](#map-locationfound)
        // event with location data on success or a [`locationerror`](#map-locationerror) event on failure,
        // and optionally sets the map view to the user's location with respect to
        // detection accuracy (or to the world view if geolocation failed).
        // Note that, if your page doesn't use HTTPS, this method will fail in
        // modern browsers ([Chrome 50 and newer](https://sites.google.com/a/chromium.org/dev/Home/chromium-security/deprecating-powerful-features-on-insecure-origins))
        // See `Locate options` for more details.
        locate: function(t) {
          if (t = this._locateOptions = l({
            timeout: 1e4,
            watch: !1
            // setView: false
            // maxZoom: <Number>
            // maximumAge: 0
            // enableHighAccuracy: false
          }, t), !("geolocation" in navigator))
            return this._handleGeolocationError({
              code: 0,
              message: "Geolocation not supported."
            }), this;
          var e = f(this._handleGeolocationResponse, this), i = f(this._handleGeolocationError, this);
          return t.watch ? this._locationWatchId = navigator.geolocation.watchPosition(e, i, t) : navigator.geolocation.getCurrentPosition(e, i, t), this;
        },
        // @method stopLocate(): this
        // Stops watching location previously initiated by `map.locate({watch: true})`
        // and aborts resetting the map view if map.locate was called with
        // `{setView: true}`.
        stopLocate: function() {
          return navigator.geolocation && navigator.geolocation.clearWatch && navigator.geolocation.clearWatch(this._locationWatchId), this._locateOptions && (this._locateOptions.setView = !1), this;
        },
        _handleGeolocationError: function(t) {
          if (this._container._leaflet_id) {
            var e = t.code, i = t.message || (e === 1 ? "permission denied" : e === 2 ? "position unavailable" : "timeout");
            this._locateOptions.setView && !this._loaded && this.fitWorld(), this.fire("locationerror", {
              code: e,
              message: "Geolocation error: " + i + "."
            });
          }
        },
        _handleGeolocationResponse: function(t) {
          if (this._container._leaflet_id) {
            var e = t.coords.latitude, i = t.coords.longitude, o = new B(e, i), r = o.toBounds(t.coords.accuracy * 2), h = this._locateOptions;
            if (h.setView) {
              var d = this.getBoundsZoom(r);
              this.setView(o, h.maxZoom ? Math.min(d, h.maxZoom) : d);
            }
            var p = {
              latlng: o,
              bounds: r,
              timestamp: t.timestamp
            };
            for (var m in t.coords)
              typeof t.coords[m] == "number" && (p[m] = t.coords[m]);
            this.fire("locationfound", p);
          }
        },
        // TODO Appropriate docs section?
        // @section Other Methods
        // @method addHandler(name: String, HandlerClass: Function): this
        // Adds a new `Handler` to the map, given its name and constructor function.
        addHandler: function(t, e) {
          if (!e)
            return this;
          var i = this[t] = new e(this);
          return this._handlers.push(i), this.options[t] && i.enable(), this;
        },
        // @method remove(): this
        // Destroys the map and clears all related event listeners.
        remove: function() {
          if (this._initEvents(!0), this.options.maxBounds && this.off("moveend", this._panInsideMaxBounds), this._containerId !== this._container._leaflet_id)
            throw new Error("Map container is being reused by another instance");
          try {
            delete this._container._leaflet_id, delete this._containerId;
          } catch {
            this._container._leaflet_id = void 0, this._containerId = void 0;
          }
          this._locationWatchId !== void 0 && this.stopLocate(), this._stop(), j(this._mapPane), this._clearControlPos && this._clearControlPos(), this._resizeRequest && (nt(this._resizeRequest), this._resizeRequest = null), this._clearHandlers(), this._loaded && this.fire("unload");
          var t;
          for (t in this._layers)
            this._layers[t].remove();
          for (t in this._panes)
            j(this._panes[t]);
          return this._layers = [], this._panes = [], delete this._mapPane, delete this._renderer, this;
        },
        // @section Other Methods
        // @method createPane(name: String, container?: HTMLElement): HTMLElement
        // Creates a new [map pane](#map-pane) with the given name if it doesn't exist already,
        // then returns it. The pane is created as a child of `container`, or
        // as a child of the main map pane if not set.
        createPane: function(t, e) {
          var i = "leaflet-pane" + (t ? " leaflet-" + t.replace("Pane", "") + "-pane" : ""), o = I("div", i, e || this._mapPane);
          return t && (this._panes[t] = o), o;
        },
        // @section Methods for Getting Map State
        // @method getCenter(): LatLng
        // Returns the geographical center of the map view
        getCenter: function() {
          return this._checkIfLoaded(), this._lastCenter && !this._moved() ? this._lastCenter.clone() : this.layerPointToLatLng(this._getCenterLayerPoint());
        },
        // @method getZoom(): Number
        // Returns the current zoom level of the map view
        getZoom: function() {
          return this._zoom;
        },
        // @method getBounds(): LatLngBounds
        // Returns the geographical bounds visible in the current map view
        getBounds: function() {
          var t = this.getPixelBounds(), e = this.unproject(t.getBottomLeft()), i = this.unproject(t.getTopRight());
          return new Q(e, i);
        },
        // @method getMinZoom(): Number
        // Returns the minimum zoom level of the map (if set in the `minZoom` option of the map or of any layers), or `0` by default.
        getMinZoom: function() {
          return this.options.minZoom === void 0 ? this._layersMinZoom || 0 : this.options.minZoom;
        },
        // @method getMaxZoom(): Number
        // Returns the maximum zoom level of the map (if set in the `maxZoom` option of the map or of any layers).
        getMaxZoom: function() {
          return this.options.maxZoom === void 0 ? this._layersMaxZoom === void 0 ? 1 / 0 : this._layersMaxZoom : this.options.maxZoom;
        },
        // @method getBoundsZoom(bounds: LatLngBounds, inside?: Boolean, padding?: Point): Number
        // Returns the maximum zoom level on which the given bounds fit to the map
        // view in its entirety. If `inside` (optional) is set to `true`, the method
        // instead returns the minimum zoom level on which the map view fits into
        // the given bounds in its entirety.
        getBoundsZoom: function(t, e, i) {
          t = W(t), i = S(i || [0, 0]);
          var o = this.getZoom() || 0, r = this.getMinZoom(), h = this.getMaxZoom(), d = t.getNorthWest(), p = t.getSouthEast(), m = this.getSize().subtract(i), v = X(this.project(p, o), this.project(d, o)).getSize(), b = P.any3d ? this.options.zoomSnap : 1, T = m.x / v.x, C = m.y / v.y, Y = e ? Math.max(T, C) : Math.min(T, C);
          return o = this.getScaleZoom(Y, o), b && (o = Math.round(o / (b / 100)) * (b / 100), o = e ? Math.ceil(o / b) * b : Math.floor(o / b) * b), Math.max(r, Math.min(h, o));
        },
        // @method getSize(): Point
        // Returns the current size of the map container (in pixels).
        getSize: function() {
          return (!this._size || this._sizeChanged) && (this._size = new k(
            this._container.clientWidth || 0,
            this._container.clientHeight || 0
          ), this._sizeChanged = !1), this._size.clone();
        },
        // @method getPixelBounds(): Bounds
        // Returns the bounds of the current map view in projected pixel
        // coordinates (sometimes useful in layer and overlay implementations).
        getPixelBounds: function(t, e) {
          var i = this._getTopLeftPoint(t, e);
          return new F(i, i.add(this.getSize()));
        },
        // TODO: Check semantics - isn't the pixel origin the 0,0 coord relative to
        // the map pane? "left point of the map layer" can be confusing, specially
        // since there can be negative offsets.
        // @method getPixelOrigin(): Point
        // Returns the projected pixel coordinates of the top left point of
        // the map layer (useful in custom layer and overlay implementations).
        getPixelOrigin: function() {
          return this._checkIfLoaded(), this._pixelOrigin;
        },
        // @method getPixelWorldBounds(zoom?: Number): Bounds
        // Returns the world's bounds in pixel coordinates for zoom level `zoom`.
        // If `zoom` is omitted, the map's current zoom level is used.
        getPixelWorldBounds: function(t) {
          return this.options.crs.getProjectedBounds(t === void 0 ? this.getZoom() : t);
        },
        // @section Other Methods
        // @method getPane(pane: String|HTMLElement): HTMLElement
        // Returns a [map pane](#map-pane), given its name or its HTML element (its identity).
        getPane: function(t) {
          return typeof t == "string" ? this._panes[t] : t;
        },
        // @method getPanes(): Object
        // Returns a plain object containing the names of all [panes](#map-pane) as keys and
        // the panes as values.
        getPanes: function() {
          return this._panes;
        },
        // @method getContainer: HTMLElement
        // Returns the HTML element that contains the map.
        getContainer: function() {
          return this._container;
        },
        // @section Conversion Methods
        // @method getZoomScale(toZoom: Number, fromZoom: Number): Number
        // Returns the scale factor to be applied to a map transition from zoom level
        // `fromZoom` to `toZoom`. Used internally to help with zoom animations.
        getZoomScale: function(t, e) {
          var i = this.options.crs;
          return e = e === void 0 ? this._zoom : e, i.scale(t) / i.scale(e);
        },
        // @method getScaleZoom(scale: Number, fromZoom: Number): Number
        // Returns the zoom level that the map would end up at, if it is at `fromZoom`
        // level and everything is scaled by a factor of `scale`. Inverse of
        // [`getZoomScale`](#map-getZoomScale).
        getScaleZoom: function(t, e) {
          var i = this.options.crs;
          e = e === void 0 ? this._zoom : e;
          var o = i.zoom(t * i.scale(e));
          return isNaN(o) ? 1 / 0 : o;
        },
        // @method project(latlng: LatLng, zoom: Number): Point
        // Projects a geographical coordinate `LatLng` according to the projection
        // of the map's CRS, then scales it according to `zoom` and the CRS's
        // `Transformation`. The result is pixel coordinate relative to
        // the CRS origin.
        project: function(t, e) {
          return e = e === void 0 ? this._zoom : e, this.options.crs.latLngToPoint(O(t), e);
        },
        // @method unproject(point: Point, zoom: Number): LatLng
        // Inverse of [`project`](#map-project).
        unproject: function(t, e) {
          return e = e === void 0 ? this._zoom : e, this.options.crs.pointToLatLng(S(t), e);
        },
        // @method layerPointToLatLng(point: Point): LatLng
        // Given a pixel coordinate relative to the [origin pixel](#map-getpixelorigin),
        // returns the corresponding geographical coordinate (for the current zoom level).
        layerPointToLatLng: function(t) {
          var e = S(t).add(this.getPixelOrigin());
          return this.unproject(e);
        },
        // @method latLngToLayerPoint(latlng: LatLng): Point
        // Given a geographical coordinate, returns the corresponding pixel coordinate
        // relative to the [origin pixel](#map-getpixelorigin).
        latLngToLayerPoint: function(t) {
          var e = this.project(O(t))._round();
          return e._subtract(this.getPixelOrigin());
        },
        // @method wrapLatLng(latlng: LatLng): LatLng
        // Returns a `LatLng` where `lat` and `lng` has been wrapped according to the
        // map's CRS's `wrapLat` and `wrapLng` properties, if they are outside the
        // CRS's bounds.
        // By default this means longitude is wrapped around the dateline so its
        // value is between -180 and +180 degrees.
        wrapLatLng: function(t) {
          return this.options.crs.wrapLatLng(O(t));
        },
        // @method wrapLatLngBounds(bounds: LatLngBounds): LatLngBounds
        // Returns a `LatLngBounds` with the same size as the given one, ensuring that
        // its center is within the CRS's bounds.
        // By default this means the center longitude is wrapped around the dateline so its
        // value is between -180 and +180 degrees, and the majority of the bounds
        // overlaps the CRS's bounds.
        wrapLatLngBounds: function(t) {
          return this.options.crs.wrapLatLngBounds(W(t));
        },
        // @method distance(latlng1: LatLng, latlng2: LatLng): Number
        // Returns the distance between two geographical coordinates according to
        // the map's CRS. By default this measures distance in meters.
        distance: function(t, e) {
          return this.options.crs.distance(O(t), O(e));
        },
        // @method containerPointToLayerPoint(point: Point): Point
        // Given a pixel coordinate relative to the map container, returns the corresponding
        // pixel coordinate relative to the [origin pixel](#map-getpixelorigin).
        containerPointToLayerPoint: function(t) {
          return S(t).subtract(this._getMapPanePos());
        },
        // @method layerPointToContainerPoint(point: Point): Point
        // Given a pixel coordinate relative to the [origin pixel](#map-getpixelorigin),
        // returns the corresponding pixel coordinate relative to the map container.
        layerPointToContainerPoint: function(t) {
          return S(t).add(this._getMapPanePos());
        },
        // @method containerPointToLatLng(point: Point): LatLng
        // Given a pixel coordinate relative to the map container, returns
        // the corresponding geographical coordinate (for the current zoom level).
        containerPointToLatLng: function(t) {
          var e = this.containerPointToLayerPoint(S(t));
          return this.layerPointToLatLng(e);
        },
        // @method latLngToContainerPoint(latlng: LatLng): Point
        // Given a geographical coordinate, returns the corresponding pixel coordinate
        // relative to the map container.
        latLngToContainerPoint: function(t) {
          return this.layerPointToContainerPoint(this.latLngToLayerPoint(O(t)));
        },
        // @method mouseEventToContainerPoint(ev: MouseEvent): Point
        // Given a MouseEvent object, returns the pixel coordinate relative to the
        // map container where the event took place.
        mouseEventToContainerPoint: function(t) {
          return Bn(t, this._container);
        },
        // @method mouseEventToLayerPoint(ev: MouseEvent): Point
        // Given a MouseEvent object, returns the pixel coordinate relative to
        // the [origin pixel](#map-getpixelorigin) where the event took place.
        mouseEventToLayerPoint: function(t) {
          return this.containerPointToLayerPoint(this.mouseEventToContainerPoint(t));
        },
        // @method mouseEventToLatLng(ev: MouseEvent): LatLng
        // Given a MouseEvent object, returns geographical coordinate where the
        // event took place.
        mouseEventToLatLng: function(t) {
          return this.layerPointToLatLng(this.mouseEventToLayerPoint(t));
        },
        // map initialization methods
        _initContainer: function(t) {
          var e = this._container = Rn(t);
          if (e) {
            if (e._leaflet_id)
              throw new Error("Map container is already initialized.");
          } else throw new Error("Map container not found.");
          A(e, "scroll", this._onScroll, this), this._containerId = _(e);
        },
        _initLayout: function() {
          var t = this._container;
          this._fadeAnimated = this.options.fadeAnimation && P.any3d, E(t, "leaflet-container" + (P.touch ? " leaflet-touch" : "") + (P.retina ? " leaflet-retina" : "") + (P.ielt9 ? " leaflet-oldie" : "") + (P.safari ? " leaflet-safari" : "") + (this._fadeAnimated ? " leaflet-fade-anim" : ""));
          var e = oe(t, "position");
          e !== "absolute" && e !== "relative" && e !== "fixed" && e !== "sticky" && (t.style.position = "relative"), this._initPanes(), this._initControlPos && this._initControlPos();
        },
        _initPanes: function() {
          var t = this._panes = {};
          this._paneRenderers = {}, this._mapPane = this.createPane("mapPane", this._container), V(this._mapPane, new k(0, 0)), this.createPane("tilePane"), this.createPane("overlayPane"), this.createPane("shadowPane"), this.createPane("markerPane"), this.createPane("tooltipPane"), this.createPane("popupPane"), this.options.markerZoomAnimation || (E(t.markerPane, "leaflet-zoom-hide"), E(t.shadowPane, "leaflet-zoom-hide"));
        },
        // private methods that modify map state
        // @section Map state change events
        _resetView: function(t, e, i) {
          V(this._mapPane, new k(0, 0));
          var o = !this._loaded;
          this._loaded = !0, e = this._limitZoom(e), this.fire("viewprereset");
          var r = this._zoom !== e;
          this._moveStart(r, i)._move(t, e)._moveEnd(r), this.fire("viewreset"), o && this.fire("load");
        },
        _moveStart: function(t, e) {
          return t && this.fire("zoomstart"), e || this.fire("movestart"), this;
        },
        _move: function(t, e, i, o) {
          e === void 0 && (e = this._zoom);
          var r = this._zoom !== e;
          return this._zoom = e, this._lastCenter = t, this._pixelOrigin = this._getNewPixelOrigin(t), o ? i && i.pinch && this.fire("zoom", i) : ((r || i && i.pinch) && this.fire("zoom", i), this.fire("move", i)), this;
        },
        _moveEnd: function(t) {
          return t && this.fire("zoomend"), this.fire("moveend");
        },
        _stop: function() {
          return nt(this._flyToFrame), this._panAnim && this._panAnim.stop(), this;
        },
        _rawPanBy: function(t) {
          V(this._mapPane, this._getMapPanePos().subtract(t));
        },
        _getZoomSpan: function() {
          return this.getMaxZoom() - this.getMinZoom();
        },
        _panInsideMaxBounds: function() {
          this._enforcingBounds || this.panInsideBounds(this.options.maxBounds);
        },
        _checkIfLoaded: function() {
          if (!this._loaded)
            throw new Error("Set map center and zoom first.");
        },
        // DOM event handling
        // @section Interaction events
        _initEvents: function(t) {
          this._targets = {}, this._targets[_(this._container)] = this;
          var e = t ? N : A;
          e(this._container, "click dblclick mousedown mouseup mouseover mouseout mousemove contextmenu keypress keydown keyup", this._handleDOMEvent, this), this.options.trackResize && e(window, "resize", this._onResize, this), P.any3d && this.options.transform3DLimit && (t ? this.off : this.on).call(this, "moveend", this._onMoveEnd);
        },
        _onResize: function() {
          nt(this._resizeRequest), this._resizeRequest = J(
            function() {
              this.invalidateSize({ debounceMoveend: !0 });
            },
            this
          );
        },
        _onScroll: function() {
          this._container.scrollTop = 0, this._container.scrollLeft = 0;
        },
        _onMoveEnd: function() {
          var t = this._getMapPanePos();
          Math.max(Math.abs(t.x), Math.abs(t.y)) >= this.options.transform3DLimit && this._resetView(this.getCenter(), this.getZoom());
        },
        _findEventTargets: function(t, e) {
          for (var i = [], o, r = e === "mouseout" || e === "mouseover", h = t.target || t.srcElement, d = !1; h; ) {
            if (o = this._targets[_(h)], o && (e === "click" || e === "preclick") && this._draggableMoved(o)) {
              d = !0;
              break;
            }
            if (o && o.listens(e, !0) && (r && !ki(h, t) || (i.push(o), r)) || h === this._container)
              break;
            h = h.parentNode;
          }
          return !i.length && !d && !r && this.listens(e, !0) && (i = [this]), i;
        },
        _isClickDisabled: function(t) {
          for (; t && t !== this._container; ) {
            if (t._leaflet_disable_click)
              return !0;
            t = t.parentNode;
          }
        },
        _handleDOMEvent: function(t) {
          var e = t.target || t.srcElement;
          if (!(!this._loaded || e._leaflet_disable_events || t.type === "click" && this._isClickDisabled(e))) {
            var i = t.type;
            i === "mousedown" && wi(e), this._fireDOMEvent(t, i);
          }
        },
        _mouseEvents: ["click", "dblclick", "mouseover", "mouseout", "contextmenu"],
        _fireDOMEvent: function(t, e, i) {
          if (t.type === "click") {
            var o = l({}, t);
            o.type = "preclick", this._fireDOMEvent(o, o.type, i);
          }
          var r = this._findEventTargets(t, e);
          if (i) {
            for (var h = [], d = 0; d < i.length; d++)
              i[d].listens(e, !0) && h.push(i[d]);
            r = h.concat(r);
          }
          if (r.length) {
            e === "contextmenu" && K(t);
            var p = r[0], m = {
              originalEvent: t
            };
            if (t.type !== "keypress" && t.type !== "keydown" && t.type !== "keyup") {
              var v = p.getLatLng && (!p._radius || p._radius <= 10);
              m.containerPoint = v ? this.latLngToContainerPoint(p.getLatLng()) : this.mouseEventToContainerPoint(t), m.layerPoint = this.containerPointToLayerPoint(m.containerPoint), m.latlng = v ? p.getLatLng() : this.layerPointToLatLng(m.layerPoint);
            }
            for (d = 0; d < r.length; d++)
              if (r[d].fire(e, m, !0), m.originalEvent._stopped || r[d].options.bubblingMouseEvents === !1 && ii(this._mouseEvents, e) !== -1)
                return;
          }
        },
        _draggableMoved: function(t) {
          return t = t.dragging && t.dragging.enabled() ? t : this, t.dragging && t.dragging.moved() || this.boxZoom && this.boxZoom.moved();
        },
        _clearHandlers: function() {
          for (var t = 0, e = this._handlers.length; t < e; t++)
            this._handlers[t].disable();
        },
        // @section Other Methods
        // @method whenReady(fn: Function, context?: Object): this
        // Runs the given function `fn` when the map gets initialized with
        // a view (center and zoom) and at least one layer, or immediately
        // if it's already initialized, optionally passing a function context.
        whenReady: function(t, e) {
          return this._loaded ? t.call(e || this, { target: this }) : this.on("load", t, e), this;
        },
        // private methods for getting map state
        _getMapPanePos: function() {
          return At(this._mapPane) || new k(0, 0);
        },
        _moved: function() {
          var t = this._getMapPanePos();
          return t && !t.equals([0, 0]);
        },
        _getTopLeftPoint: function(t, e) {
          var i = t && e !== void 0 ? this._getNewPixelOrigin(t, e) : this.getPixelOrigin();
          return i.subtract(this._getMapPanePos());
        },
        _getNewPixelOrigin: function(t, e) {
          var i = this.getSize()._divideBy(2);
          return this.project(t, e)._subtract(i)._add(this._getMapPanePos())._round();
        },
        _latLngToNewLayerPoint: function(t, e, i) {
          var o = this._getNewPixelOrigin(i, e);
          return this.project(t, e)._subtract(o);
        },
        _latLngBoundsToNewLayerBounds: function(t, e, i) {
          var o = this._getNewPixelOrigin(i, e);
          return X([
            this.project(t.getSouthWest(), e)._subtract(o),
            this.project(t.getNorthWest(), e)._subtract(o),
            this.project(t.getSouthEast(), e)._subtract(o),
            this.project(t.getNorthEast(), e)._subtract(o)
          ]);
        },
        // layer point of the current center
        _getCenterLayerPoint: function() {
          return this.containerPointToLayerPoint(this.getSize()._divideBy(2));
        },
        // offset of the specified place to the current center in pixels
        _getCenterOffset: function(t) {
          return this.latLngToLayerPoint(t).subtract(this._getCenterLayerPoint());
        },
        // adjust center for view to get inside bounds
        _limitCenter: function(t, e, i) {
          if (!i)
            return t;
          var o = this.project(t, e), r = this.getSize().divideBy(2), h = new F(o.subtract(r), o.add(r)), d = this._getBoundsOffset(h, i, e);
          return Math.abs(d.x) <= 1 && Math.abs(d.y) <= 1 ? t : this.unproject(o.add(d), e);
        },
        // adjust offset for view to get inside bounds
        _limitOffset: function(t, e) {
          if (!e)
            return t;
          var i = this.getPixelBounds(), o = new F(i.min.add(t), i.max.add(t));
          return t.add(this._getBoundsOffset(o, e));
        },
        // returns offset needed for pxBounds to get inside maxBounds at a specified zoom
        _getBoundsOffset: function(t, e, i) {
          var o = X(
            this.project(e.getNorthEast(), i),
            this.project(e.getSouthWest(), i)
          ), r = o.min.subtract(t.min), h = o.max.subtract(t.max), d = this._rebound(r.x, -h.x), p = this._rebound(r.y, -h.y);
          return new k(d, p);
        },
        _rebound: function(t, e) {
          return t + e > 0 ? Math.round(t - e) / 2 : Math.max(0, Math.ceil(t)) - Math.max(0, Math.floor(e));
        },
        _limitZoom: function(t) {
          var e = this.getMinZoom(), i = this.getMaxZoom(), o = P.any3d ? this.options.zoomSnap : 1;
          return o && (t = Math.round(t / o) * o), Math.max(e, Math.min(i, t));
        },
        _onPanTransitionStep: function() {
          this.fire("move");
        },
        _onPanTransitionEnd: function() {
          U(this._mapPane, "leaflet-pan-anim"), this.fire("moveend");
        },
        _tryAnimatedPan: function(t, e) {
          var i = this._getCenterOffset(t)._trunc();
          return (e && e.animate) !== !0 && !this.getSize().contains(i) ? !1 : (this.panBy(i, e), !0);
        },
        _createAnimProxy: function() {
          var t = this._proxy = I("div", "leaflet-proxy leaflet-zoom-animated");
          this._panes.mapPane.appendChild(t), this.on("zoomanim", function(e) {
            var i = pi, o = this._proxy.style[i];
            kt(this._proxy, this.project(e.center, e.zoom), this.getZoomScale(e.zoom, 1)), o === this._proxy.style[i] && this._animatingZoom && this._onZoomTransitionEnd();
          }, this), this.on("load moveend", this._animMoveEnd, this), this._on("unload", this._destroyAnimProxy, this);
        },
        _destroyAnimProxy: function() {
          j(this._proxy), this.off("load moveend", this._animMoveEnd, this), delete this._proxy;
        },
        _animMoveEnd: function() {
          var t = this.getCenter(), e = this.getZoom();
          kt(this._proxy, this.project(t, e), this.getZoomScale(e, 1));
        },
        _catchTransitionEnd: function(t) {
          this._animatingZoom && t.propertyName.indexOf("transform") >= 0 && this._onZoomTransitionEnd();
        },
        _nothingToAnimate: function() {
          return !this._container.getElementsByClassName("leaflet-zoom-animated").length;
        },
        _tryAnimatedZoom: function(t, e, i) {
          if (this._animatingZoom)
            return !0;
          if (i = i || {}, !this._zoomAnimated || i.animate === !1 || this._nothingToAnimate() || Math.abs(e - this._zoom) > this.options.zoomAnimationThreshold)
            return !1;
          var o = this.getZoomScale(e), r = this._getCenterOffset(t)._divideBy(1 - 1 / o);
          return i.animate !== !0 && !this.getSize().contains(r) ? !1 : (J(function() {
            this._moveStart(!0, i.noMoveStart || !1)._animateZoom(t, e, !0);
          }, this), !0);
        },
        _animateZoom: function(t, e, i, o) {
          this._mapPane && (i && (this._animatingZoom = !0, this._animateToCenter = t, this._animateToZoom = e, E(this._mapPane, "leaflet-zoom-anim")), this.fire("zoomanim", {
            center: t,
            zoom: e,
            noUpdate: o
          }), this._tempFireZoomEvent || (this._tempFireZoomEvent = this._zoom !== this._animateToZoom), this._move(this._animateToCenter, this._animateToZoom, void 0, !0), setTimeout(f(this._onZoomTransitionEnd, this), 250));
        },
        _onZoomTransitionEnd: function() {
          this._animatingZoom && (this._mapPane && U(this._mapPane, "leaflet-zoom-anim"), this._animatingZoom = !1, this._move(this._animateToCenter, this._animateToZoom, void 0, !0), this._tempFireZoomEvent && this.fire("zoom"), delete this._tempFireZoomEvent, this.fire("move"), this._moveEnd(!0));
        }
      });
      function Ks(t, e) {
        return new R(t, e);
      }
      var lt = mt.extend({
        // @section
        // @aka Control Options
        options: {
          // @option position: String = 'topright'
          // The position of the control (one of the map corners). Possible values are `'topleft'`,
          // `'topright'`, `'bottomleft'` or `'bottomright'`
          position: "topright"
        },
        initialize: function(t) {
          D(this, t);
        },
        /* @section
         * Classes extending L.Control will inherit the following methods:
         *
         * @method getPosition: string
         * Returns the position of the control.
         */
        getPosition: function() {
          return this.options.position;
        },
        // @method setPosition(position: string): this
        // Sets the position of the control.
        setPosition: function(t) {
          var e = this._map;
          return e && e.removeControl(this), this.options.position = t, e && e.addControl(this), this;
        },
        // @method getContainer: HTMLElement
        // Returns the HTMLElement that contains the control.
        getContainer: function() {
          return this._container;
        },
        // @method addTo(map: Map): this
        // Adds the control to the given map.
        addTo: function(t) {
          this.remove(), this._map = t;
          var e = this._container = this.onAdd(t), i = this.getPosition(), o = t._controlCorners[i];
          return E(e, "leaflet-control"), i.indexOf("bottom") !== -1 ? o.insertBefore(e, o.firstChild) : o.appendChild(e), this._map.on("unload", this.remove, this), this;
        },
        // @method remove: this
        // Removes the control from the map it is currently active on.
        remove: function() {
          return this._map ? (j(this._container), this.onRemove && this.onRemove(this._map), this._map.off("unload", this.remove, this), this._map = null, this) : this;
        },
        _refocusOnMap: function(t) {
          this._map && t && t.screenX > 0 && t.screenY > 0 && this._map.getContainer().focus();
        }
      }), he = function(t) {
        return new lt(t);
      };
      R.include({
        // @method addControl(control: Control): this
        // Adds the given control to the map
        addControl: function(t) {
          return t.addTo(this), this;
        },
        // @method removeControl(control: Control): this
        // Removes the given control from the map
        removeControl: function(t) {
          return t.remove(), this;
        },
        _initControlPos: function() {
          var t = this._controlCorners = {}, e = "leaflet-", i = this._controlContainer = I("div", e + "control-container", this._container);
          function o(r, h) {
            var d = e + r + " " + e + h;
            t[r + h] = I("div", d, i);
          }
          o("top", "left"), o("top", "right"), o("bottom", "left"), o("bottom", "right");
        },
        _clearControlPos: function() {
          for (var t in this._controlCorners)
            j(this._controlCorners[t]);
          j(this._controlContainer), delete this._controlCorners, delete this._controlContainer;
        }
      });
      var Hn = lt.extend({
        // @section
        // @aka Control.Layers options
        options: {
          // @option collapsed: Boolean = true
          // If `true`, the control will be collapsed into an icon and expanded on mouse hover, touch, or keyboard activation.
          collapsed: !0,
          position: "topright",
          // @option autoZIndex: Boolean = true
          // If `true`, the control will assign zIndexes in increasing order to all of its layers so that the order is preserved when switching them on/off.
          autoZIndex: !0,
          // @option hideSingleBase: Boolean = false
          // If `true`, the base layers in the control will be hidden when there is only one.
          hideSingleBase: !1,
          // @option sortLayers: Boolean = false
          // Whether to sort the layers. When `false`, layers will keep the order
          // in which they were added to the control.
          sortLayers: !1,
          // @option sortFunction: Function = *
          // A [compare function](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
          // that will be used for sorting the layers, when `sortLayers` is `true`.
          // The function receives both the `L.Layer` instances and their names, as in
          // `sortFunction(layerA, layerB, nameA, nameB)`.
          // By default, it sorts layers alphabetically by their name.
          sortFunction: function(t, e, i, o) {
            return i < o ? -1 : o < i ? 1 : 0;
          }
        },
        initialize: function(t, e, i) {
          D(this, i), this._layerControlInputs = [], this._layers = [], this._lastZIndex = 0, this._handlingClick = !1, this._preventClick = !1;
          for (var o in t)
            this._addLayer(t[o], o);
          for (o in e)
            this._addLayer(e[o], o, !0);
        },
        onAdd: function(t) {
          this._initLayout(), this._update(), this._map = t, t.on("zoomend", this._checkDisabledLayers, this);
          for (var e = 0; e < this._layers.length; e++)
            this._layers[e].layer.on("add remove", this._onLayerChange, this);
          return this._container;
        },
        addTo: function(t) {
          return lt.prototype.addTo.call(this, t), this._expandIfNotCollapsed();
        },
        onRemove: function() {
          this._map.off("zoomend", this._checkDisabledLayers, this);
          for (var t = 0; t < this._layers.length; t++)
            this._layers[t].layer.off("add remove", this._onLayerChange, this);
        },
        // @method addBaseLayer(layer: Layer, name: String): this
        // Adds a base layer (radio button entry) with the given name to the control.
        addBaseLayer: function(t, e) {
          return this._addLayer(t, e), this._map ? this._update() : this;
        },
        // @method addOverlay(layer: Layer, name: String): this
        // Adds an overlay (checkbox entry) with the given name to the control.
        addOverlay: function(t, e) {
          return this._addLayer(t, e, !0), this._map ? this._update() : this;
        },
        // @method removeLayer(layer: Layer): this
        // Remove the given layer from the control.
        removeLayer: function(t) {
          t.off("add remove", this._onLayerChange, this);
          var e = this._getLayer(_(t));
          return e && this._layers.splice(this._layers.indexOf(e), 1), this._map ? this._update() : this;
        },
        // @method expand(): this
        // Expand the control container if collapsed.
        expand: function() {
          E(this._container, "leaflet-control-layers-expanded"), this._section.style.height = null;
          var t = this._map.getSize().y - (this._container.offsetTop + 50);
          return t < this._section.clientHeight ? (E(this._section, "leaflet-control-layers-scrollbar"), this._section.style.height = t + "px") : U(this._section, "leaflet-control-layers-scrollbar"), this._checkDisabledLayers(), this;
        },
        // @method collapse(): this
        // Collapse the control container if expanded.
        collapse: function() {
          return U(this._container, "leaflet-control-layers-expanded"), this;
        },
        _initLayout: function() {
          var t = "leaflet-control-layers", e = this._container = I("div", t), i = this.options.collapsed;
          e.setAttribute("aria-haspopup", !0), le(e), Si(e);
          var o = this._section = I("section", t + "-list");
          i && (this._map.on("click", this.collapse, this), A(e, {
            mouseenter: this._expandSafely,
            mouseleave: this.collapse
          }, this));
          var r = this._layersLink = I("a", t + "-toggle", e);
          r.href = "#", r.title = "Layers", r.setAttribute("role", "button"), A(r, {
            keydown: function(h) {
              h.keyCode === 13 && this._expandSafely();
            },
            // Certain screen readers intercept the key event and instead send a click event
            click: function(h) {
              K(h), this._expandSafely();
            }
          }, this), i || this.expand(), this._baseLayersList = I("div", t + "-base", o), this._separator = I("div", t + "-separator", o), this._overlaysList = I("div", t + "-overlays", o), e.appendChild(o);
        },
        _getLayer: function(t) {
          for (var e = 0; e < this._layers.length; e++)
            if (this._layers[e] && _(this._layers[e].layer) === t)
              return this._layers[e];
        },
        _addLayer: function(t, e, i) {
          this._map && t.on("add remove", this._onLayerChange, this), this._layers.push({
            layer: t,
            name: e,
            overlay: i
          }), this.options.sortLayers && this._layers.sort(f(function(o, r) {
            return this.options.sortFunction(o.layer, r.layer, o.name, r.name);
          }, this)), this.options.autoZIndex && t.setZIndex && (this._lastZIndex++, t.setZIndex(this._lastZIndex)), this._expandIfNotCollapsed();
        },
        _update: function() {
          if (!this._container)
            return this;
          Ae(this._baseLayersList), Ae(this._overlaysList), this._layerControlInputs = [];
          var t, e, i, o, r = 0;
          for (i = 0; i < this._layers.length; i++)
            o = this._layers[i], this._addItem(o), e = e || o.overlay, t = t || !o.overlay, r += o.overlay ? 0 : 1;
          return this.options.hideSingleBase && (t = t && r > 1, this._baseLayersList.style.display = t ? "" : "none"), this._separator.style.display = e && t ? "" : "none", this;
        },
        _onLayerChange: function(t) {
          this._handlingClick || this._update();
          var e = this._getLayer(_(t.target)), i = e.overlay ? t.type === "add" ? "overlayadd" : "overlayremove" : t.type === "add" ? "baselayerchange" : null;
          i && this._map.fire(i, e);
        },
        // IE7 bugs out if you create a radio dynamically, so you have to do it this hacky way (see https://stackoverflow.com/a/119079)
        _createRadioElement: function(t, e) {
          var i = '<input type="radio" class="leaflet-control-layers-selector" name="' + t + '"' + (e ? ' checked="checked"' : "") + "/>", o = document.createElement("div");
          return o.innerHTML = i, o.firstChild;
        },
        _addItem: function(t) {
          var e = document.createElement("label"), i = this._map.hasLayer(t.layer), o;
          t.overlay ? (o = document.createElement("input"), o.type = "checkbox", o.className = "leaflet-control-layers-selector", o.defaultChecked = i) : o = this._createRadioElement("leaflet-base-layers_" + _(this), i), this._layerControlInputs.push(o), o.layerId = _(t.layer), A(o, "click", this._onInputClick, this);
          var r = document.createElement("span");
          r.innerHTML = " " + t.name;
          var h = document.createElement("span");
          e.appendChild(h), h.appendChild(o), h.appendChild(r);
          var d = t.overlay ? this._overlaysList : this._baseLayersList;
          return d.appendChild(e), this._checkDisabledLayers(), e;
        },
        _onInputClick: function() {
          if (!this._preventClick) {
            var t = this._layerControlInputs, e, i, o = [], r = [];
            this._handlingClick = !0;
            for (var h = t.length - 1; h >= 0; h--)
              e = t[h], i = this._getLayer(e.layerId).layer, e.checked ? o.push(i) : e.checked || r.push(i);
            for (h = 0; h < r.length; h++)
              this._map.hasLayer(r[h]) && this._map.removeLayer(r[h]);
            for (h = 0; h < o.length; h++)
              this._map.hasLayer(o[h]) || this._map.addLayer(o[h]);
            this._handlingClick = !1, this._refocusOnMap();
          }
        },
        _checkDisabledLayers: function() {
          for (var t = this._layerControlInputs, e, i, o = this._map.getZoom(), r = t.length - 1; r >= 0; r--)
            e = t[r], i = this._getLayer(e.layerId).layer, e.disabled = i.options.minZoom !== void 0 && o < i.options.minZoom || i.options.maxZoom !== void 0 && o > i.options.maxZoom;
        },
        _expandIfNotCollapsed: function() {
          return this._map && !this.options.collapsed && this.expand(), this;
        },
        _expandSafely: function() {
          var t = this._section;
          this._preventClick = !0, A(t, "click", K), this.expand();
          var e = this;
          setTimeout(function() {
            N(t, "click", K), e._preventClick = !1;
          });
        }
      }), Ys = function(t, e, i) {
        return new Hn(t, e, i);
      }, Ai = lt.extend({
        // @section
        // @aka Control.Zoom options
        options: {
          position: "topleft",
          // @option zoomInText: String = '<span aria-hidden="true">+</span>'
          // The text set on the 'zoom in' button.
          zoomInText: '<span aria-hidden="true">+</span>',
          // @option zoomInTitle: String = 'Zoom in'
          // The title set on the 'zoom in' button.
          zoomInTitle: "Zoom in",
          // @option zoomOutText: String = '<span aria-hidden="true">&#x2212;</span>'
          // The text set on the 'zoom out' button.
          zoomOutText: '<span aria-hidden="true">&#x2212;</span>',
          // @option zoomOutTitle: String = 'Zoom out'
          // The title set on the 'zoom out' button.
          zoomOutTitle: "Zoom out"
        },
        onAdd: function(t) {
          var e = "leaflet-control-zoom", i = I("div", e + " leaflet-bar"), o = this.options;
          return this._zoomInButton = this._createButton(
            o.zoomInText,
            o.zoomInTitle,
            e + "-in",
            i,
            this._zoomIn
          ), this._zoomOutButton = this._createButton(
            o.zoomOutText,
            o.zoomOutTitle,
            e + "-out",
            i,
            this._zoomOut
          ), this._updateDisabled(), t.on("zoomend zoomlevelschange", this._updateDisabled, this), i;
        },
        onRemove: function(t) {
          t.off("zoomend zoomlevelschange", this._updateDisabled, this);
        },
        disable: function() {
          return this._disabled = !0, this._updateDisabled(), this;
        },
        enable: function() {
          return this._disabled = !1, this._updateDisabled(), this;
        },
        _zoomIn: function(t) {
          !this._disabled && this._map._zoom < this._map.getMaxZoom() && this._map.zoomIn(this._map.options.zoomDelta * (t.shiftKey ? 3 : 1));
        },
        _zoomOut: function(t) {
          !this._disabled && this._map._zoom > this._map.getMinZoom() && this._map.zoomOut(this._map.options.zoomDelta * (t.shiftKey ? 3 : 1));
        },
        _createButton: function(t, e, i, o, r) {
          var h = I("a", i, o);
          return h.innerHTML = t, h.href = "#", h.title = e, h.setAttribute("role", "button"), h.setAttribute("aria-label", e), le(h), A(h, "click", Ct), A(h, "click", r, this), A(h, "click", this._refocusOnMap, this), h;
        },
        _updateDisabled: function() {
          var t = this._map, e = "leaflet-disabled";
          U(this._zoomInButton, e), U(this._zoomOutButton, e), this._zoomInButton.setAttribute("aria-disabled", "false"), this._zoomOutButton.setAttribute("aria-disabled", "false"), (this._disabled || t._zoom === t.getMinZoom()) && (E(this._zoomOutButton, e), this._zoomOutButton.setAttribute("aria-disabled", "true")), (this._disabled || t._zoom === t.getMaxZoom()) && (E(this._zoomInButton, e), this._zoomInButton.setAttribute("aria-disabled", "true"));
        }
      });
      R.mergeOptions({
        zoomControl: !0
      }), R.addInitHook(function() {
        this.options.zoomControl && (this.zoomControl = new Ai(), this.addControl(this.zoomControl));
      });
      var Js = function(t) {
        return new Ai(t);
      }, Fn = lt.extend({
        // @section
        // @aka Control.Scale options
        options: {
          position: "bottomleft",
          // @option maxWidth: Number = 100
          // Maximum width of the control in pixels. The width is set dynamically to show round values (e.g. 100, 200, 500).
          maxWidth: 100,
          // @option metric: Boolean = True
          // Whether to show the metric scale line (m/km).
          metric: !0,
          // @option imperial: Boolean = True
          // Whether to show the imperial scale line (mi/ft).
          imperial: !0
          // @option updateWhenIdle: Boolean = false
          // If `true`, the control is updated on [`moveend`](#map-moveend), otherwise it's always up-to-date (updated on [`move`](#map-move)).
        },
        onAdd: function(t) {
          var e = "leaflet-control-scale", i = I("div", e), o = this.options;
          return this._addScales(o, e + "-line", i), t.on(o.updateWhenIdle ? "moveend" : "move", this._update, this), t.whenReady(this._update, this), i;
        },
        onRemove: function(t) {
          t.off(this.options.updateWhenIdle ? "moveend" : "move", this._update, this);
        },
        _addScales: function(t, e, i) {
          t.metric && (this._mScale = I("div", e, i)), t.imperial && (this._iScale = I("div", e, i));
        },
        _update: function() {
          var t = this._map, e = t.getSize().y / 2, i = t.distance(
            t.containerPointToLatLng([0, e]),
            t.containerPointToLatLng([this.options.maxWidth, e])
          );
          this._updateScales(i);
        },
        _updateScales: function(t) {
          this.options.metric && t && this._updateMetric(t), this.options.imperial && t && this._updateImperial(t);
        },
        _updateMetric: function(t) {
          var e = this._getRoundNum(t), i = e < 1e3 ? e + " m" : e / 1e3 + " km";
          this._updateScale(this._mScale, i, e / t);
        },
        _updateImperial: function(t) {
          var e = t * 3.2808399, i, o, r;
          e > 5280 ? (i = e / 5280, o = this._getRoundNum(i), this._updateScale(this._iScale, o + " mi", o / i)) : (r = this._getRoundNum(e), this._updateScale(this._iScale, r + " ft", r / e));
        },
        _updateScale: function(t, e, i) {
          t.style.width = Math.round(this.options.maxWidth * i) + "px", t.innerHTML = e;
        },
        _getRoundNum: function(t) {
          var e = Math.pow(10, (Math.floor(t) + "").length - 1), i = t / e;
          return i = i >= 10 ? 10 : i >= 5 ? 5 : i >= 3 ? 3 : i >= 2 ? 2 : 1, e * i;
        }
      }), Xs = function(t) {
        return new Fn(t);
      }, Qs = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="12" height="8" viewBox="0 0 12 8" class="leaflet-attribution-flag"><path fill="#4C7BE1" d="M0 0h12v4H0z"/><path fill="#FFD500" d="M0 4h12v3H0z"/><path fill="#E0BC00" d="M0 7h12v1H0z"/></svg>', Ei = lt.extend({
        // @section
        // @aka Control.Attribution options
        options: {
          position: "bottomright",
          // @option prefix: String|false = 'Leaflet'
          // The HTML text shown before the attributions. Pass `false` to disable.
          prefix: '<a href="https://leafletjs.com" title="A JavaScript library for interactive maps">' + (P.inlineSvg ? Qs + " " : "") + "Leaflet</a>"
        },
        initialize: function(t) {
          D(this, t), this._attributions = {};
        },
        onAdd: function(t) {
          t.attributionControl = this, this._container = I("div", "leaflet-control-attribution"), le(this._container);
          for (var e in t._layers)
            t._layers[e].getAttribution && this.addAttribution(t._layers[e].getAttribution());
          return this._update(), t.on("layeradd", this._addAttribution, this), this._container;
        },
        onRemove: function(t) {
          t.off("layeradd", this._addAttribution, this);
        },
        _addAttribution: function(t) {
          t.layer.getAttribution && (this.addAttribution(t.layer.getAttribution()), t.layer.once("remove", function() {
            this.removeAttribution(t.layer.getAttribution());
          }, this));
        },
        // @method setPrefix(prefix: String|false): this
        // The HTML text shown before the attributions. Pass `false` to disable.
        setPrefix: function(t) {
          return this.options.prefix = t, this._update(), this;
        },
        // @method addAttribution(text: String): this
        // Adds an attribution text (e.g. `'&copy; OpenStreetMap contributors'`).
        addAttribution: function(t) {
          return t ? (this._attributions[t] || (this._attributions[t] = 0), this._attributions[t]++, this._update(), this) : this;
        },
        // @method removeAttribution(text: String): this
        // Removes an attribution text.
        removeAttribution: function(t) {
          return t ? (this._attributions[t] && (this._attributions[t]--, this._update()), this) : this;
        },
        _update: function() {
          if (this._map) {
            var t = [];
            for (var e in this._attributions)
              this._attributions[e] && t.push(e);
            var i = [];
            this.options.prefix && i.push(this.options.prefix), t.length && i.push(t.join(", ")), this._container.innerHTML = i.join(' <span aria-hidden="true">|</span> ');
          }
        }
      });
      R.mergeOptions({
        attributionControl: !0
      }), R.addInitHook(function() {
        this.options.attributionControl && new Ei().addTo(this);
      });
      var tr = function(t) {
        return new Ei(t);
      };
      lt.Layers = Hn, lt.Zoom = Ai, lt.Scale = Fn, lt.Attribution = Ei, he.layers = Ys, he.zoom = Js, he.scale = Xs, he.attribution = tr;
      var ft = mt.extend({
        initialize: function(t) {
          this._map = t;
        },
        // @method enable(): this
        // Enables the handler
        enable: function() {
          return this._enabled ? this : (this._enabled = !0, this.addHooks(), this);
        },
        // @method disable(): this
        // Disables the handler
        disable: function() {
          return this._enabled ? (this._enabled = !1, this.removeHooks(), this) : this;
        },
        // @method enabled(): Boolean
        // Returns `true` if the handler is enabled
        enabled: function() {
          return !!this._enabled;
        }
        // @section Extension methods
        // Classes inheriting from `Handler` must implement the two following methods:
        // @method addHooks()
        // Called when the handler is enabled, should add event hooks.
        // @method removeHooks()
        // Called when the handler is disabled, should remove the event hooks added previously.
      });
      ft.addTo = function(t, e) {
        return t.addHandler(e, this), this;
      };
      var er = { Events: et }, jn = P.touch ? "touchstart mousedown" : "mousedown", Pt = te.extend({
        options: {
          // @section
          // @aka Draggable options
          // @option clickTolerance: Number = 3
          // The max number of pixels a user can shift the mouse pointer during a click
          // for it to be considered a valid click (as opposed to a mouse drag).
          clickTolerance: 3
        },
        // @constructor L.Draggable(el: HTMLElement, dragHandle?: HTMLElement, preventOutline?: Boolean, options?: Draggable options)
        // Creates a `Draggable` object for moving `el` when you start dragging the `dragHandle` element (equals `el` itself by default).
        initialize: function(t, e, i, o) {
          D(this, o), this._element = t, this._dragStartTarget = e || t, this._preventOutline = i;
        },
        // @method enable()
        // Enables the dragging ability
        enable: function() {
          this._enabled || (A(this._dragStartTarget, jn, this._onDown, this), this._enabled = !0);
        },
        // @method disable()
        // Disables the dragging ability
        disable: function() {
          this._enabled && (Pt._dragging === this && this.finishDrag(!0), N(this._dragStartTarget, jn, this._onDown, this), this._enabled = !1, this._moved = !1);
        },
        _onDown: function(t) {
          if (this._enabled && (this._moved = !1, !mi(this._element, "leaflet-zoom-anim"))) {
            if (t.touches && t.touches.length !== 1) {
              Pt._dragging === this && this.finishDrag();
              return;
            }
            if (!(Pt._dragging || t.shiftKey || t.which !== 1 && t.button !== 1 && !t.touches) && (Pt._dragging = this, this._preventOutline && wi(this._element), vi(), se(), !this._moving)) {
              this.fire("down");
              var e = t.touches ? t.touches[0] : t, i = In(this._element);
              this._startPoint = new k(e.clientX, e.clientY), this._startPos = At(this._element), this._parentScale = xi(i);
              var o = t.type === "mousedown";
              A(document, o ? "mousemove" : "touchmove", this._onMove, this), A(document, o ? "mouseup" : "touchend touchcancel", this._onUp, this);
            }
          }
        },
        _onMove: function(t) {
          if (this._enabled) {
            if (t.touches && t.touches.length > 1) {
              this._moved = !0;
              return;
            }
            var e = t.touches && t.touches.length === 1 ? t.touches[0] : t, i = new k(e.clientX, e.clientY)._subtract(this._startPoint);
            !i.x && !i.y || Math.abs(i.x) + Math.abs(i.y) < this.options.clickTolerance || (i.x /= this._parentScale.x, i.y /= this._parentScale.y, K(t), this._moved || (this.fire("dragstart"), this._moved = !0, E(document.body, "leaflet-dragging"), this._lastTarget = t.target || t.srcElement, window.SVGElementInstance && this._lastTarget instanceof window.SVGElementInstance && (this._lastTarget = this._lastTarget.correspondingUseElement), E(this._lastTarget, "leaflet-drag-target")), this._newPos = this._startPos.add(i), this._moving = !0, this._lastEvent = t, this._updatePosition());
          }
        },
        _updatePosition: function() {
          var t = { originalEvent: this._lastEvent };
          this.fire("predrag", t), V(this._element, this._newPos), this.fire("drag", t);
        },
        _onUp: function() {
          this._enabled && this.finishDrag();
        },
        finishDrag: function(t) {
          U(document.body, "leaflet-dragging"), this._lastTarget && (U(this._lastTarget, "leaflet-drag-target"), this._lastTarget = null), N(document, "mousemove touchmove", this._onMove, this), N(document, "mouseup touchend touchcancel", this._onUp, this), yi(), re();
          var e = this._moved && this._moving;
          this._moving = !1, Pt._dragging = !1, e && this.fire("dragend", {
            noInertia: t,
            distance: this._newPos.distanceTo(this._startPos)
          });
        }
      });
      function Un(t, e, i) {
        var o, r = [1, 4, 2, 8], h, d, p, m, v, b, T, C;
        for (h = 0, b = t.length; h < b; h++)
          t[h]._code = Mt(t[h], e);
        for (p = 0; p < 4; p++) {
          for (T = r[p], o = [], h = 0, b = t.length, d = b - 1; h < b; d = h++)
            m = t[h], v = t[d], m._code & T ? v._code & T || (C = Oe(v, m, T, e, i), C._code = Mt(C, e), o.push(C)) : (v._code & T && (C = Oe(v, m, T, e, i), C._code = Mt(C, e), o.push(C)), o.push(m));
          t = o;
        }
        return t;
      }
      function Wn(t, e) {
        var i, o, r, h, d, p, m, v, b;
        if (!t || t.length === 0)
          throw new Error("latlngs not passed");
        st(t) || (console.warn("latlngs are not flat! Only the first ring will be used"), t = t[0]);
        var T = O([0, 0]), C = W(t), Y = C.getNorthWest().distanceTo(C.getSouthWest()) * C.getNorthEast().distanceTo(C.getNorthWest());
        Y < 1700 && (T = Ci(t));
        var G = t.length, rt = [];
        for (i = 0; i < G; i++) {
          var tt = O(t[i]);
          rt.push(e.project(O([tt.lat - T.lat, tt.lng - T.lng])));
        }
        for (p = m = v = 0, i = 0, o = G - 1; i < G; o = i++)
          r = rt[i], h = rt[o], d = r.y * h.x - h.y * r.x, m += (r.x + h.x) * d, v += (r.y + h.y) * d, p += d * 3;
        p === 0 ? b = rt[0] : b = [m / p, v / p];
        var qt = e.unproject(S(b));
        return O([qt.lat + T.lat, qt.lng + T.lng]);
      }
      function Ci(t) {
        for (var e = 0, i = 0, o = 0, r = 0; r < t.length; r++) {
          var h = O(t[r]);
          e += h.lat, i += h.lng, o++;
        }
        return O([e / o, i / o]);
      }
      var ir = {
        __proto__: null,
        clipPolygon: Un,
        polygonCenter: Wn,
        centroid: Ci
      };
      function Vn(t, e) {
        if (!e || !t.length)
          return t.slice();
        var i = e * e;
        return t = sr(t, i), t = or(t, i), t;
      }
      function qn(t, e, i) {
        return Math.sqrt(ue(t, e, i, !0));
      }
      function nr(t, e, i) {
        return ue(t, e, i);
      }
      function or(t, e) {
        var i = t.length, o = typeof Uint8Array < "u" ? Uint8Array : Array, r = new o(i);
        r[0] = r[i - 1] = 1, Mi(t, r, e, 0, i - 1);
        var h, d = [];
        for (h = 0; h < i; h++)
          r[h] && d.push(t[h]);
        return d;
      }
      function Mi(t, e, i, o, r) {
        var h = 0, d, p, m;
        for (p = o + 1; p <= r - 1; p++)
          m = ue(t[p], t[o], t[r], !0), m > h && (d = p, h = m);
        h > i && (e[d] = 1, Mi(t, e, i, o, d), Mi(t, e, i, d, r));
      }
      function sr(t, e) {
        for (var i = [t[0]], o = 1, r = 0, h = t.length; o < h; o++)
          rr(t[o], t[r]) > e && (i.push(t[o]), r = o);
        return r < h - 1 && i.push(t[h - 1]), i;
      }
      var Gn;
      function Kn(t, e, i, o, r) {
        var h = o ? Gn : Mt(t, i), d = Mt(e, i), p, m, v;
        for (Gn = d; ; ) {
          if (!(h | d))
            return [t, e];
          if (h & d)
            return !1;
          p = h || d, m = Oe(t, e, p, i, r), v = Mt(m, i), p === h ? (t = m, h = v) : (e = m, d = v);
        }
      }
      function Oe(t, e, i, o, r) {
        var h = e.x - t.x, d = e.y - t.y, p = o.min, m = o.max, v, b;
        return i & 8 ? (v = t.x + h * (m.y - t.y) / d, b = m.y) : i & 4 ? (v = t.x + h * (p.y - t.y) / d, b = p.y) : i & 2 ? (v = m.x, b = t.y + d * (m.x - t.x) / h) : i & 1 && (v = p.x, b = t.y + d * (p.x - t.x) / h), new k(v, b, r);
      }
      function Mt(t, e) {
        var i = 0;
        return t.x < e.min.x ? i |= 1 : t.x > e.max.x && (i |= 2), t.y < e.min.y ? i |= 4 : t.y > e.max.y && (i |= 8), i;
      }
      function rr(t, e) {
        var i = e.x - t.x, o = e.y - t.y;
        return i * i + o * o;
      }
      function ue(t, e, i, o) {
        var r = e.x, h = e.y, d = i.x - r, p = i.y - h, m = d * d + p * p, v;
        return m > 0 && (v = ((t.x - r) * d + (t.y - h) * p) / m, v > 1 ? (r = i.x, h = i.y) : v > 0 && (r += d * v, h += p * v)), d = t.x - r, p = t.y - h, o ? d * d + p * p : new k(r, h);
      }
      function st(t) {
        return !at(t[0]) || typeof t[0][0] != "object" && typeof t[0][0] < "u";
      }
      function Yn(t) {
        return console.warn("Deprecated use of _flat, please use L.LineUtil.isFlat instead."), st(t);
      }
      function Jn(t, e) {
        var i, o, r, h, d, p, m, v;
        if (!t || t.length === 0)
          throw new Error("latlngs not passed");
        st(t) || (console.warn("latlngs are not flat! Only the first ring will be used"), t = t[0]);
        var b = O([0, 0]), T = W(t), C = T.getNorthWest().distanceTo(T.getSouthWest()) * T.getNorthEast().distanceTo(T.getNorthWest());
        C < 1700 && (b = Ci(t));
        var Y = t.length, G = [];
        for (i = 0; i < Y; i++) {
          var rt = O(t[i]);
          G.push(e.project(O([rt.lat - b.lat, rt.lng - b.lng])));
        }
        for (i = 0, o = 0; i < Y - 1; i++)
          o += G[i].distanceTo(G[i + 1]) / 2;
        if (o === 0)
          v = G[0];
        else
          for (i = 0, h = 0; i < Y - 1; i++)
            if (d = G[i], p = G[i + 1], r = d.distanceTo(p), h += r, h > o) {
              m = (h - o) / r, v = [
                p.x - m * (p.x - d.x),
                p.y - m * (p.y - d.y)
              ];
              break;
            }
        var tt = e.unproject(S(v));
        return O([tt.lat + b.lat, tt.lng + b.lng]);
      }
      var ar = {
        __proto__: null,
        simplify: Vn,
        pointToSegmentDistance: qn,
        closestPointOnSegment: nr,
        clipSegment: Kn,
        _getEdgeIntersection: Oe,
        _getBitCode: Mt,
        _sqClosestPointOnSegment: ue,
        isFlat: st,
        _flat: Yn,
        polylineCenter: Jn
      }, zi = {
        project: function(t) {
          return new k(t.lng, t.lat);
        },
        unproject: function(t) {
          return new B(t.y, t.x);
        },
        bounds: new F([-180, -90], [180, 90])
      }, Oi = {
        R: 6378137,
        R_MINOR: 6356752314245179e-9,
        bounds: new F([-2003750834279e-5, -1549657073972e-5], [2003750834279e-5, 1876465623138e-5]),
        project: function(t) {
          var e = Math.PI / 180, i = this.R, o = t.lat * e, r = this.R_MINOR / i, h = Math.sqrt(1 - r * r), d = h * Math.sin(o), p = Math.tan(Math.PI / 4 - o / 2) / Math.pow((1 - d) / (1 + d), h / 2);
          return o = -i * Math.log(Math.max(p, 1e-10)), new k(t.lng * e * i, o);
        },
        unproject: function(t) {
          for (var e = 180 / Math.PI, i = this.R, o = this.R_MINOR / i, r = Math.sqrt(1 - o * o), h = Math.exp(-t.y / i), d = Math.PI / 2 - 2 * Math.atan(h), p = 0, m = 0.1, v; p < 15 && Math.abs(m) > 1e-7; p++)
            v = r * Math.sin(d), v = Math.pow((1 - v) / (1 + v), r / 2), m = Math.PI / 2 - 2 * Math.atan(h * v) - d, d += m;
          return new B(d * e, t.x * e / i);
        }
      }, lr = {
        __proto__: null,
        LonLat: zi,
        Mercator: Oi,
        SphericalMercator: si
      }, hr = l({}, xt, {
        code: "EPSG:3395",
        projection: Oi,
        transformation: (function() {
          var t = 0.5 / (Math.PI * Oi.R);
          return ee(t, 0.5, -t, 0.5);
        })()
      }), Xn = l({}, xt, {
        code: "EPSG:4326",
        projection: zi,
        transformation: ee(1 / 180, 1, -1 / 180, 0.5)
      }), ur = l({}, _t, {
        projection: zi,
        transformation: ee(1, 0, -1, 0),
        scale: function(t) {
          return Math.pow(2, t);
        },
        zoom: function(t) {
          return Math.log(t) / Math.LN2;
        },
        distance: function(t, e) {
          var i = e.lng - t.lng, o = e.lat - t.lat;
          return Math.sqrt(i * i + o * o);
        },
        infinite: !0
      });
      _t.Earth = xt, _t.EPSG3395 = hr, _t.EPSG3857 = ai, _t.EPSG900913 = _s, _t.EPSG4326 = Xn, _t.Simple = ur;
      var ht = te.extend({
        // Classes extending `L.Layer` will inherit the following options:
        options: {
          // @option pane: String = 'overlayPane'
          // By default the layer will be added to the map's [overlay pane](#map-overlaypane). Overriding this option will cause the layer to be placed on another pane by default.
          pane: "overlayPane",
          // @option attribution: String = null
          // String to be shown in the attribution control, e.g. "© OpenStreetMap contributors". It describes the layer data and is often a legal obligation towards copyright holders and tile providers.
          attribution: null,
          bubblingMouseEvents: !0
        },
        /* @section
         * Classes extending `L.Layer` will inherit the following methods:
         *
         * @method addTo(map: Map|LayerGroup): this
         * Adds the layer to the given map or layer group.
         */
        addTo: function(t) {
          return t.addLayer(this), this;
        },
        // @method remove: this
        // Removes the layer from the map it is currently active on.
        remove: function() {
          return this.removeFrom(this._map || this._mapToAdd);
        },
        // @method removeFrom(map: Map): this
        // Removes the layer from the given map
        //
        // @alternative
        // @method removeFrom(group: LayerGroup): this
        // Removes the layer from the given `LayerGroup`
        removeFrom: function(t) {
          return t && t.removeLayer(this), this;
        },
        // @method getPane(name? : String): HTMLElement
        // Returns the `HTMLElement` representing the named pane on the map. If `name` is omitted, returns the pane for this layer.
        getPane: function(t) {
          return this._map.getPane(t ? this.options[t] || t : this.options.pane);
        },
        addInteractiveTarget: function(t) {
          return this._map._targets[_(t)] = this, this;
        },
        removeInteractiveTarget: function(t) {
          return delete this._map._targets[_(t)], this;
        },
        // @method getAttribution: String
        // Used by the `attribution control`, returns the [attribution option](#gridlayer-attribution).
        getAttribution: function() {
          return this.options.attribution;
        },
        _layerAdd: function(t) {
          var e = t.target;
          if (e.hasLayer(this)) {
            if (this._map = e, this._zoomAnimated = e._zoomAnimated, this.getEvents) {
              var i = this.getEvents();
              e.on(i, this), this.once("remove", function() {
                e.off(i, this);
              }, this);
            }
            this.onAdd(e), this.fire("add"), e.fire("layeradd", { layer: this });
          }
        }
      });
      R.include({
        // @method addLayer(layer: Layer): this
        // Adds the given layer to the map
        addLayer: function(t) {
          if (!t._layerAdd)
            throw new Error("The provided object is not a Layer.");
          var e = _(t);
          return this._layers[e] ? this : (this._layers[e] = t, t._mapToAdd = this, t.beforeAdd && t.beforeAdd(this), this.whenReady(t._layerAdd, t), this);
        },
        // @method removeLayer(layer: Layer): this
        // Removes the given layer from the map.
        removeLayer: function(t) {
          var e = _(t);
          return this._layers[e] ? (this._loaded && t.onRemove(this), delete this._layers[e], this._loaded && (this.fire("layerremove", { layer: t }), t.fire("remove")), t._map = t._mapToAdd = null, this) : this;
        },
        // @method hasLayer(layer: Layer): Boolean
        // Returns `true` if the given layer is currently added to the map
        hasLayer: function(t) {
          return _(t) in this._layers;
        },
        /* @method eachLayer(fn: Function, context?: Object): this
         * Iterates over the layers of the map, optionally specifying context of the iterator function.
         * ```
         * map.eachLayer(function(layer){
         *     layer.bindPopup('Hello');
         * });
         * ```
         */
        eachLayer: function(t, e) {
          for (var i in this._layers)
            t.call(e, this._layers[i]);
          return this;
        },
        _addLayers: function(t) {
          t = t ? at(t) ? t : [t] : [];
          for (var e = 0, i = t.length; e < i; e++)
            this.addLayer(t[e]);
        },
        _addZoomLimit: function(t) {
          (!isNaN(t.options.maxZoom) || !isNaN(t.options.minZoom)) && (this._zoomBoundLayers[_(t)] = t, this._updateZoomLevels());
        },
        _removeZoomLimit: function(t) {
          var e = _(t);
          this._zoomBoundLayers[e] && (delete this._zoomBoundLayers[e], this._updateZoomLevels());
        },
        _updateZoomLevels: function() {
          var t = 1 / 0, e = -1 / 0, i = this._getZoomSpan();
          for (var o in this._zoomBoundLayers) {
            var r = this._zoomBoundLayers[o].options;
            t = r.minZoom === void 0 ? t : Math.min(t, r.minZoom), e = r.maxZoom === void 0 ? e : Math.max(e, r.maxZoom);
          }
          this._layersMaxZoom = e === -1 / 0 ? void 0 : e, this._layersMinZoom = t === 1 / 0 ? void 0 : t, i !== this._getZoomSpan() && this.fire("zoomlevelschange"), this.options.maxZoom === void 0 && this._layersMaxZoom && this.getZoom() > this._layersMaxZoom && this.setZoom(this._layersMaxZoom), this.options.minZoom === void 0 && this._layersMinZoom && this.getZoom() < this._layersMinZoom && this.setZoom(this._layersMinZoom);
        }
      });
      var Ft = ht.extend({
        initialize: function(t, e) {
          D(this, e), this._layers = {};
          var i, o;
          if (t)
            for (i = 0, o = t.length; i < o; i++)
              this.addLayer(t[i]);
        },
        // @method addLayer(layer: Layer): this
        // Adds the given layer to the group.
        addLayer: function(t) {
          var e = this.getLayerId(t);
          return this._layers[e] = t, this._map && this._map.addLayer(t), this;
        },
        // @method removeLayer(layer: Layer): this
        // Removes the given layer from the group.
        // @alternative
        // @method removeLayer(id: Number): this
        // Removes the layer with the given internal ID from the group.
        removeLayer: function(t) {
          var e = t in this._layers ? t : this.getLayerId(t);
          return this._map && this._layers[e] && this._map.removeLayer(this._layers[e]), delete this._layers[e], this;
        },
        // @method hasLayer(layer: Layer): Boolean
        // Returns `true` if the given layer is currently added to the group.
        // @alternative
        // @method hasLayer(id: Number): Boolean
        // Returns `true` if the given internal ID is currently added to the group.
        hasLayer: function(t) {
          var e = typeof t == "number" ? t : this.getLayerId(t);
          return e in this._layers;
        },
        // @method clearLayers(): this
        // Removes all the layers from the group.
        clearLayers: function() {
          return this.eachLayer(this.removeLayer, this);
        },
        // @method invoke(methodName: String, …): this
        // Calls `methodName` on every layer contained in this group, passing any
        // additional parameters. Has no effect if the layers contained do not
        // implement `methodName`.
        invoke: function(t) {
          var e = Array.prototype.slice.call(arguments, 1), i, o;
          for (i in this._layers)
            o = this._layers[i], o[t] && o[t].apply(o, e);
          return this;
        },
        onAdd: function(t) {
          this.eachLayer(t.addLayer, t);
        },
        onRemove: function(t) {
          this.eachLayer(t.removeLayer, t);
        },
        // @method eachLayer(fn: Function, context?: Object): this
        // Iterates over the layers of the group, optionally specifying context of the iterator function.
        // ```js
        // group.eachLayer(function (layer) {
        // 	layer.bindPopup('Hello');
        // });
        // ```
        eachLayer: function(t, e) {
          for (var i in this._layers)
            t.call(e, this._layers[i]);
          return this;
        },
        // @method getLayer(id: Number): Layer
        // Returns the layer with the given internal ID.
        getLayer: function(t) {
          return this._layers[t];
        },
        // @method getLayers(): Layer[]
        // Returns an array of all the layers added to the group.
        getLayers: function() {
          var t = [];
          return this.eachLayer(t.push, t), t;
        },
        // @method setZIndex(zIndex: Number): this
        // Calls `setZIndex` on every layer contained in this group, passing the z-index.
        setZIndex: function(t) {
          return this.invoke("setZIndex", t);
        },
        // @method getLayerId(layer: Layer): Number
        // Returns the internal ID for a layer
        getLayerId: function(t) {
          return _(t);
        }
      }), cr = function(t, e) {
        return new Ft(t, e);
      }, gt = Ft.extend({
        addLayer: function(t) {
          return this.hasLayer(t) ? this : (t.addEventParent(this), Ft.prototype.addLayer.call(this, t), this.fire("layeradd", { layer: t }));
        },
        removeLayer: function(t) {
          return this.hasLayer(t) ? (t in this._layers && (t = this._layers[t]), t.removeEventParent(this), Ft.prototype.removeLayer.call(this, t), this.fire("layerremove", { layer: t })) : this;
        },
        // @method setStyle(style: Path options): this
        // Sets the given path options to each layer of the group that has a `setStyle` method.
        setStyle: function(t) {
          return this.invoke("setStyle", t);
        },
        // @method bringToFront(): this
        // Brings the layer group to the top of all other layers
        bringToFront: function() {
          return this.invoke("bringToFront");
        },
        // @method bringToBack(): this
        // Brings the layer group to the back of all other layers
        bringToBack: function() {
          return this.invoke("bringToBack");
        },
        // @method getBounds(): LatLngBounds
        // Returns the LatLngBounds of the Feature Group (created from bounds and coordinates of its children).
        getBounds: function() {
          var t = new Q();
          for (var e in this._layers) {
            var i = this._layers[e];
            t.extend(i.getBounds ? i.getBounds() : i.getLatLng());
          }
          return t;
        }
      }), dr = function(t, e) {
        return new gt(t, e);
      }, jt = mt.extend({
        /* @section
         * @aka Icon options
         *
         * @option iconUrl: String = null
         * **(required)** The URL to the icon image (absolute or relative to your script path).
         *
         * @option iconRetinaUrl: String = null
         * The URL to a retina sized version of the icon image (absolute or relative to your
         * script path). Used for Retina screen devices.
         *
         * @option iconSize: Point = null
         * Size of the icon image in pixels.
         *
         * @option iconAnchor: Point = null
         * The coordinates of the "tip" of the icon (relative to its top left corner). The icon
         * will be aligned so that this point is at the marker's geographical location. Centered
         * by default if size is specified, also can be set in CSS with negative margins.
         *
         * @option popupAnchor: Point = [0, 0]
         * The coordinates of the point from which popups will "open", relative to the icon anchor.
         *
         * @option tooltipAnchor: Point = [0, 0]
         * The coordinates of the point from which tooltips will "open", relative to the icon anchor.
         *
         * @option shadowUrl: String = null
         * The URL to the icon shadow image. If not specified, no shadow image will be created.
         *
         * @option shadowRetinaUrl: String = null
         *
         * @option shadowSize: Point = null
         * Size of the shadow image in pixels.
         *
         * @option shadowAnchor: Point = null
         * The coordinates of the "tip" of the shadow (relative to its top left corner) (the same
         * as iconAnchor if not specified).
         *
         * @option className: String = ''
         * A custom class name to assign to both icon and shadow images. Empty by default.
         */
        options: {
          popupAnchor: [0, 0],
          tooltipAnchor: [0, 0],
          // @option crossOrigin: Boolean|String = false
          // Whether the crossOrigin attribute will be added to the tiles.
          // If a String is provided, all tiles will have their crossOrigin attribute set to the String provided. This is needed if you want to access tile pixel data.
          // Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
          crossOrigin: !1
        },
        initialize: function(t) {
          D(this, t);
        },
        // @method createIcon(oldIcon?: HTMLElement): HTMLElement
        // Called internally when the icon has to be shown, returns a `<img>` HTML element
        // styled according to the options.
        createIcon: function(t) {
          return this._createIcon("icon", t);
        },
        // @method createShadow(oldIcon?: HTMLElement): HTMLElement
        // As `createIcon`, but for the shadow beneath it.
        createShadow: function(t) {
          return this._createIcon("shadow", t);
        },
        _createIcon: function(t, e) {
          var i = this._getIconUrl(t);
          if (!i) {
            if (t === "icon")
              throw new Error("iconUrl not set in Icon options (see the docs).");
            return null;
          }
          var o = this._createImg(i, e && e.tagName === "IMG" ? e : null);
          return this._setIconStyles(o, t), (this.options.crossOrigin || this.options.crossOrigin === "") && (o.crossOrigin = this.options.crossOrigin === !0 ? "" : this.options.crossOrigin), o;
        },
        _setIconStyles: function(t, e) {
          var i = this.options, o = i[e + "Size"];
          typeof o == "number" && (o = [o, o]);
          var r = S(o), h = S(e === "shadow" && i.shadowAnchor || i.iconAnchor || r && r.divideBy(2, !0));
          t.className = "leaflet-marker-" + e + " " + (i.className || ""), h && (t.style.marginLeft = -h.x + "px", t.style.marginTop = -h.y + "px"), r && (t.style.width = r.x + "px", t.style.height = r.y + "px");
        },
        _createImg: function(t, e) {
          return e = e || document.createElement("img"), e.src = t, e;
        },
        _getIconUrl: function(t) {
          return P.retina && this.options[t + "RetinaUrl"] || this.options[t + "Url"];
        }
      });
      function fr(t) {
        return new jt(t);
      }
      var ce = jt.extend({
        options: {
          iconUrl: "marker-icon.png",
          iconRetinaUrl: "marker-icon-2x.png",
          shadowUrl: "marker-shadow.png",
          iconSize: [25, 41],
          iconAnchor: [12, 41],
          popupAnchor: [1, -34],
          tooltipAnchor: [16, -28],
          shadowSize: [41, 41]
        },
        _getIconUrl: function(t) {
          return typeof ce.imagePath != "string" && (ce.imagePath = this._detectIconPath()), (this.options.imagePath || ce.imagePath) + jt.prototype._getIconUrl.call(this, t);
        },
        _stripUrl: function(t) {
          var e = function(i, o, r) {
            var h = o.exec(i);
            return h && h[r];
          };
          return t = e(t, /^url\((['"])?(.+)\1\)$/, 2), t && e(t, /^(.*)marker-icon\.png$/, 1);
        },
        _detectIconPath: function() {
          var t = I("div", "leaflet-default-icon-path", document.body), e = oe(t, "background-image") || oe(t, "backgroundImage");
          if (document.body.removeChild(t), e = this._stripUrl(e), e)
            return e;
          var i = document.querySelector('link[href$="leaflet.css"]');
          return i ? i.href.substring(0, i.href.length - 11 - 1) : "";
        }
      }), Qn = ft.extend({
        initialize: function(t) {
          this._marker = t;
        },
        addHooks: function() {
          var t = this._marker._icon;
          this._draggable || (this._draggable = new Pt(t, t, !0)), this._draggable.on({
            dragstart: this._onDragStart,
            predrag: this._onPreDrag,
            drag: this._onDrag,
            dragend: this._onDragEnd
          }, this).enable(), E(t, "leaflet-marker-draggable");
        },
        removeHooks: function() {
          this._draggable.off({
            dragstart: this._onDragStart,
            predrag: this._onPreDrag,
            drag: this._onDrag,
            dragend: this._onDragEnd
          }, this).disable(), this._marker._icon && U(this._marker._icon, "leaflet-marker-draggable");
        },
        moved: function() {
          return this._draggable && this._draggable._moved;
        },
        _adjustPan: function(t) {
          var e = this._marker, i = e._map, o = this._marker.options.autoPanSpeed, r = this._marker.options.autoPanPadding, h = At(e._icon), d = i.getPixelBounds(), p = i.getPixelOrigin(), m = X(
            d.min._subtract(p).add(r),
            d.max._subtract(p).subtract(r)
          );
          if (!m.contains(h)) {
            var v = S(
              (Math.max(m.max.x, h.x) - m.max.x) / (d.max.x - m.max.x) - (Math.min(m.min.x, h.x) - m.min.x) / (d.min.x - m.min.x),
              (Math.max(m.max.y, h.y) - m.max.y) / (d.max.y - m.max.y) - (Math.min(m.min.y, h.y) - m.min.y) / (d.min.y - m.min.y)
            ).multiplyBy(o);
            i.panBy(v, { animate: !1 }), this._draggable._newPos._add(v), this._draggable._startPos._add(v), V(e._icon, this._draggable._newPos), this._onDrag(t), this._panRequest = J(this._adjustPan.bind(this, t));
          }
        },
        _onDragStart: function() {
          this._oldLatLng = this._marker.getLatLng(), this._marker.closePopup && this._marker.closePopup(), this._marker.fire("movestart").fire("dragstart");
        },
        _onPreDrag: function(t) {
          this._marker.options.autoPan && (nt(this._panRequest), this._panRequest = J(this._adjustPan.bind(this, t)));
        },
        _onDrag: function(t) {
          var e = this._marker, i = e._shadow, o = At(e._icon), r = e._map.layerPointToLatLng(o);
          i && V(i, o), e._latlng = r, t.latlng = r, t.oldLatLng = this._oldLatLng, e.fire("move", t).fire("drag", t);
        },
        _onDragEnd: function(t) {
          nt(this._panRequest), delete this._oldLatLng, this._marker.fire("moveend").fire("dragend", t);
        }
      }), Re = ht.extend({
        // @section
        // @aka Marker options
        options: {
          // @option icon: Icon = *
          // Icon instance to use for rendering the marker.
          // See [Icon documentation](#L.Icon) for details on how to customize the marker icon.
          // If not specified, a common instance of `L.Icon.Default` is used.
          icon: new ce(),
          // Option inherited from "Interactive layer" abstract class
          interactive: !0,
          // @option keyboard: Boolean = true
          // Whether the marker can be tabbed to with a keyboard and clicked by pressing enter.
          keyboard: !0,
          // @option title: String = ''
          // Text for the browser tooltip that appear on marker hover (no tooltip by default).
          // [Useful for accessibility](https://leafletjs.com/examples/accessibility/#markers-must-be-labelled).
          title: "",
          // @option alt: String = 'Marker'
          // Text for the `alt` attribute of the icon image.
          // [Useful for accessibility](https://leafletjs.com/examples/accessibility/#markers-must-be-labelled).
          alt: "Marker",
          // @option zIndexOffset: Number = 0
          // By default, marker images zIndex is set automatically based on its latitude. Use this option if you want to put the marker on top of all others (or below), specifying a high value like `1000` (or high negative value, respectively).
          zIndexOffset: 0,
          // @option opacity: Number = 1.0
          // The opacity of the marker.
          opacity: 1,
          // @option riseOnHover: Boolean = false
          // If `true`, the marker will get on top of others when you hover the mouse over it.
          riseOnHover: !1,
          // @option riseOffset: Number = 250
          // The z-index offset used for the `riseOnHover` feature.
          riseOffset: 250,
          // @option pane: String = 'markerPane'
          // `Map pane` where the markers icon will be added.
          pane: "markerPane",
          // @option shadowPane: String = 'shadowPane'
          // `Map pane` where the markers shadow will be added.
          shadowPane: "shadowPane",
          // @option bubblingMouseEvents: Boolean = false
          // When `true`, a mouse event on this marker will trigger the same event on the map
          // (unless [`L.DomEvent.stopPropagation`](#domevent-stoppropagation) is used).
          bubblingMouseEvents: !1,
          // @option autoPanOnFocus: Boolean = true
          // When `true`, the map will pan whenever the marker is focused (via
          // e.g. pressing `tab` on the keyboard) to ensure the marker is
          // visible within the map's bounds
          autoPanOnFocus: !0,
          // @section Draggable marker options
          // @option draggable: Boolean = false
          // Whether the marker is draggable with mouse/touch or not.
          draggable: !1,
          // @option autoPan: Boolean = false
          // Whether to pan the map when dragging this marker near its edge or not.
          autoPan: !1,
          // @option autoPanPadding: Point = Point(50, 50)
          // Distance (in pixels to the left/right and to the top/bottom) of the
          // map edge to start panning the map.
          autoPanPadding: [50, 50],
          // @option autoPanSpeed: Number = 10
          // Number of pixels the map should pan by.
          autoPanSpeed: 10
        },
        /* @section
         *
         * In addition to [shared layer methods](#Layer) like `addTo()` and `remove()` and [popup methods](#Popup) like bindPopup() you can also use the following methods:
         */
        initialize: function(t, e) {
          D(this, e), this._latlng = O(t);
        },
        onAdd: function(t) {
          this._zoomAnimated = this._zoomAnimated && t.options.markerZoomAnimation, this._zoomAnimated && t.on("zoomanim", this._animateZoom, this), this._initIcon(), this.update();
        },
        onRemove: function(t) {
          this.dragging && this.dragging.enabled() && (this.options.draggable = !0, this.dragging.removeHooks()), delete this.dragging, this._zoomAnimated && t.off("zoomanim", this._animateZoom, this), this._removeIcon(), this._removeShadow();
        },
        getEvents: function() {
          return {
            zoom: this.update,
            viewreset: this.update
          };
        },
        // @method getLatLng: LatLng
        // Returns the current geographical position of the marker.
        getLatLng: function() {
          return this._latlng;
        },
        // @method setLatLng(latlng: LatLng): this
        // Changes the marker position to the given point.
        setLatLng: function(t) {
          var e = this._latlng;
          return this._latlng = O(t), this.update(), this.fire("move", { oldLatLng: e, latlng: this._latlng });
        },
        // @method setZIndexOffset(offset: Number): this
        // Changes the [zIndex offset](#marker-zindexoffset) of the marker.
        setZIndexOffset: function(t) {
          return this.options.zIndexOffset = t, this.update();
        },
        // @method getIcon: Icon
        // Returns the current icon used by the marker
        getIcon: function() {
          return this.options.icon;
        },
        // @method setIcon(icon: Icon): this
        // Changes the marker icon.
        setIcon: function(t) {
          return this.options.icon = t, this._map && (this._initIcon(), this.update()), this._popup && this.bindPopup(this._popup, this._popup.options), this;
        },
        getElement: function() {
          return this._icon;
        },
        update: function() {
          if (this._icon && this._map) {
            var t = this._map.latLngToLayerPoint(this._latlng).round();
            this._setPos(t);
          }
          return this;
        },
        _initIcon: function() {
          var t = this.options, e = "leaflet-zoom-" + (this._zoomAnimated ? "animated" : "hide"), i = t.icon.createIcon(this._icon), o = !1;
          i !== this._icon && (this._icon && this._removeIcon(), o = !0, t.title && (i.title = t.title), i.tagName === "IMG" && (i.alt = t.alt || "")), E(i, e), t.keyboard && (i.tabIndex = "0", i.setAttribute("role", "button")), this._icon = i, t.riseOnHover && this.on({
            mouseover: this._bringToFront,
            mouseout: this._resetZIndex
          }), this.options.autoPanOnFocus && A(i, "focus", this._panOnFocus, this);
          var r = t.icon.createShadow(this._shadow), h = !1;
          r !== this._shadow && (this._removeShadow(), h = !0), r && (E(r, e), r.alt = ""), this._shadow = r, t.opacity < 1 && this._updateOpacity(), o && this.getPane().appendChild(this._icon), this._initInteraction(), r && h && this.getPane(t.shadowPane).appendChild(this._shadow);
        },
        _removeIcon: function() {
          this.options.riseOnHover && this.off({
            mouseover: this._bringToFront,
            mouseout: this._resetZIndex
          }), this.options.autoPanOnFocus && N(this._icon, "focus", this._panOnFocus, this), j(this._icon), this.removeInteractiveTarget(this._icon), this._icon = null;
        },
        _removeShadow: function() {
          this._shadow && j(this._shadow), this._shadow = null;
        },
        _setPos: function(t) {
          this._icon && V(this._icon, t), this._shadow && V(this._shadow, t), this._zIndex = t.y + this.options.zIndexOffset, this._resetZIndex();
        },
        _updateZIndex: function(t) {
          this._icon && (this._icon.style.zIndex = this._zIndex + t);
        },
        _animateZoom: function(t) {
          var e = this._map._latLngToNewLayerPoint(this._latlng, t.zoom, t.center).round();
          this._setPos(e);
        },
        _initInteraction: function() {
          if (this.options.interactive && (E(this._icon, "leaflet-interactive"), this.addInteractiveTarget(this._icon), Qn)) {
            var t = this.options.draggable;
            this.dragging && (t = this.dragging.enabled(), this.dragging.disable()), this.dragging = new Qn(this), t && this.dragging.enable();
          }
        },
        // @method setOpacity(opacity: Number): this
        // Changes the opacity of the marker.
        setOpacity: function(t) {
          return this.options.opacity = t, this._map && this._updateOpacity(), this;
        },
        _updateOpacity: function() {
          var t = this.options.opacity;
          this._icon && ot(this._icon, t), this._shadow && ot(this._shadow, t);
        },
        _bringToFront: function() {
          this._updateZIndex(this.options.riseOffset);
        },
        _resetZIndex: function() {
          this._updateZIndex(0);
        },
        _panOnFocus: function() {
          var t = this._map;
          if (t) {
            var e = this.options.icon.options, i = e.iconSize ? S(e.iconSize) : S(0, 0), o = e.iconAnchor ? S(e.iconAnchor) : S(0, 0);
            t.panInside(this._latlng, {
              paddingTopLeft: o,
              paddingBottomRight: i.subtract(o)
            });
          }
        },
        _getPopupAnchor: function() {
          return this.options.icon.options.popupAnchor;
        },
        _getTooltipAnchor: function() {
          return this.options.icon.options.tooltipAnchor;
        }
      });
      function pr(t, e) {
        return new Re(t, e);
      }
      var Lt = ht.extend({
        // @section
        // @aka Path options
        options: {
          // @option stroke: Boolean = true
          // Whether to draw stroke along the path. Set it to `false` to disable borders on polygons or circles.
          stroke: !0,
          // @option color: String = '#3388ff'
          // Stroke color
          color: "#3388ff",
          // @option weight: Number = 3
          // Stroke width in pixels
          weight: 3,
          // @option opacity: Number = 1.0
          // Stroke opacity
          opacity: 1,
          // @option lineCap: String= 'round'
          // A string that defines [shape to be used at the end](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-linecap) of the stroke.
          lineCap: "round",
          // @option lineJoin: String = 'round'
          // A string that defines [shape to be used at the corners](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-linejoin) of the stroke.
          lineJoin: "round",
          // @option dashArray: String = null
          // A string that defines the stroke [dash pattern](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-dasharray). Doesn't work on `Canvas`-powered layers in [some old browsers](https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/setLineDash#Browser_compatibility).
          dashArray: null,
          // @option dashOffset: String = null
          // A string that defines the [distance into the dash pattern to start the dash](https://developer.mozilla.org/docs/Web/SVG/Attribute/stroke-dashoffset). Doesn't work on `Canvas`-powered layers in [some old browsers](https://developer.mozilla.org/docs/Web/API/CanvasRenderingContext2D/setLineDash#Browser_compatibility).
          dashOffset: null,
          // @option fill: Boolean = depends
          // Whether to fill the path with color. Set it to `false` to disable filling on polygons or circles.
          fill: !1,
          // @option fillColor: String = *
          // Fill color. Defaults to the value of the [`color`](#path-color) option
          fillColor: null,
          // @option fillOpacity: Number = 0.2
          // Fill opacity.
          fillOpacity: 0.2,
          // @option fillRule: String = 'evenodd'
          // A string that defines [how the inside of a shape](https://developer.mozilla.org/docs/Web/SVG/Attribute/fill-rule) is determined.
          fillRule: "evenodd",
          // className: '',
          // Option inherited from "Interactive layer" abstract class
          interactive: !0,
          // @option bubblingMouseEvents: Boolean = true
          // When `true`, a mouse event on this path will trigger the same event on the map
          // (unless [`L.DomEvent.stopPropagation`](#domevent-stoppropagation) is used).
          bubblingMouseEvents: !0
        },
        beforeAdd: function(t) {
          this._renderer = t.getRenderer(this);
        },
        onAdd: function() {
          this._renderer._initPath(this), this._reset(), this._renderer._addPath(this);
        },
        onRemove: function() {
          this._renderer._removePath(this);
        },
        // @method redraw(): this
        // Redraws the layer. Sometimes useful after you changed the coordinates that the path uses.
        redraw: function() {
          return this._map && this._renderer._updatePath(this), this;
        },
        // @method setStyle(style: Path options): this
        // Changes the appearance of a Path based on the options in the `Path options` object.
        setStyle: function(t) {
          return D(this, t), this._renderer && (this._renderer._updateStyle(this), this.options.stroke && t && Object.prototype.hasOwnProperty.call(t, "weight") && this._updateBounds()), this;
        },
        // @method bringToFront(): this
        // Brings the layer to the top of all path layers.
        bringToFront: function() {
          return this._renderer && this._renderer._bringToFront(this), this;
        },
        // @method bringToBack(): this
        // Brings the layer to the bottom of all path layers.
        bringToBack: function() {
          return this._renderer && this._renderer._bringToBack(this), this;
        },
        getElement: function() {
          return this._path;
        },
        _reset: function() {
          this._project(), this._update();
        },
        _clickTolerance: function() {
          return (this.options.stroke ? this.options.weight / 2 : 0) + (this._renderer.options.tolerance || 0);
        }
      }), Ie = Lt.extend({
        // @section
        // @aka CircleMarker options
        options: {
          fill: !0,
          // @option radius: Number = 10
          // Radius of the circle marker, in pixels
          radius: 10
        },
        initialize: function(t, e) {
          D(this, e), this._latlng = O(t), this._radius = this.options.radius;
        },
        // @method setLatLng(latLng: LatLng): this
        // Sets the position of a circle marker to a new location.
        setLatLng: function(t) {
          var e = this._latlng;
          return this._latlng = O(t), this.redraw(), this.fire("move", { oldLatLng: e, latlng: this._latlng });
        },
        // @method getLatLng(): LatLng
        // Returns the current geographical position of the circle marker
        getLatLng: function() {
          return this._latlng;
        },
        // @method setRadius(radius: Number): this
        // Sets the radius of a circle marker. Units are in pixels.
        setRadius: function(t) {
          return this.options.radius = this._radius = t, this.redraw();
        },
        // @method getRadius(): Number
        // Returns the current radius of the circle
        getRadius: function() {
          return this._radius;
        },
        setStyle: function(t) {
          var e = t && t.radius || this._radius;
          return Lt.prototype.setStyle.call(this, t), this.setRadius(e), this;
        },
        _project: function() {
          this._point = this._map.latLngToLayerPoint(this._latlng), this._updateBounds();
        },
        _updateBounds: function() {
          var t = this._radius, e = this._radiusY || t, i = this._clickTolerance(), o = [t + i, e + i];
          this._pxBounds = new F(this._point.subtract(o), this._point.add(o));
        },
        _update: function() {
          this._map && this._updatePath();
        },
        _updatePath: function() {
          this._renderer._updateCircle(this);
        },
        _empty: function() {
          return this._radius && !this._renderer._bounds.intersects(this._pxBounds);
        },
        // Needed by the `Canvas` renderer for interactivity
        _containsPoint: function(t) {
          return t.distanceTo(this._point) <= this._radius + this._clickTolerance();
        }
      });
      function mr(t, e) {
        return new Ie(t, e);
      }
      var Ri = Ie.extend({
        initialize: function(t, e, i) {
          if (typeof e == "number" && (e = l({}, i, { radius: e })), D(this, e), this._latlng = O(t), isNaN(this.options.radius))
            throw new Error("Circle radius cannot be NaN");
          this._mRadius = this.options.radius;
        },
        // @method setRadius(radius: Number): this
        // Sets the radius of a circle. Units are in meters.
        setRadius: function(t) {
          return this._mRadius = t, this.redraw();
        },
        // @method getRadius(): Number
        // Returns the current radius of a circle. Units are in meters.
        getRadius: function() {
          return this._mRadius;
        },
        // @method getBounds(): LatLngBounds
        // Returns the `LatLngBounds` of the path.
        getBounds: function() {
          var t = [this._radius, this._radiusY || this._radius];
          return new Q(
            this._map.layerPointToLatLng(this._point.subtract(t)),
            this._map.layerPointToLatLng(this._point.add(t))
          );
        },
        setStyle: Lt.prototype.setStyle,
        _project: function() {
          var t = this._latlng.lng, e = this._latlng.lat, i = this._map, o = i.options.crs;
          if (o.distance === xt.distance) {
            var r = Math.PI / 180, h = this._mRadius / xt.R / r, d = i.project([e + h, t]), p = i.project([e - h, t]), m = d.add(p).divideBy(2), v = i.unproject(m).lat, b = Math.acos((Math.cos(h * r) - Math.sin(e * r) * Math.sin(v * r)) / (Math.cos(e * r) * Math.cos(v * r))) / r;
            (isNaN(b) || b === 0) && (b = h / Math.cos(Math.PI / 180 * e)), this._point = m.subtract(i.getPixelOrigin()), this._radius = isNaN(b) ? 0 : m.x - i.project([v, t - b]).x, this._radiusY = m.y - d.y;
          } else {
            var T = o.unproject(o.project(this._latlng).subtract([this._mRadius, 0]));
            this._point = i.latLngToLayerPoint(this._latlng), this._radius = this._point.x - i.latLngToLayerPoint(T).x;
          }
          this._updateBounds();
        }
      });
      function _r(t, e, i) {
        return new Ri(t, e, i);
      }
      var vt = Lt.extend({
        // @section
        // @aka Polyline options
        options: {
          // @option smoothFactor: Number = 1.0
          // How much to simplify the polyline on each zoom level. More means
          // better performance and smoother look, and less means more accurate representation.
          smoothFactor: 1,
          // @option noClip: Boolean = false
          // Disable polyline clipping.
          noClip: !1
        },
        initialize: function(t, e) {
          D(this, e), this._setLatLngs(t);
        },
        // @method getLatLngs(): LatLng[]
        // Returns an array of the points in the path, or nested arrays of points in case of multi-polyline.
        getLatLngs: function() {
          return this._latlngs;
        },
        // @method setLatLngs(latlngs: LatLng[]): this
        // Replaces all the points in the polyline with the given array of geographical points.
        setLatLngs: function(t) {
          return this._setLatLngs(t), this.redraw();
        },
        // @method isEmpty(): Boolean
        // Returns `true` if the Polyline has no LatLngs.
        isEmpty: function() {
          return !this._latlngs.length;
        },
        // @method closestLayerPoint(p: Point): Point
        // Returns the point closest to `p` on the Polyline.
        closestLayerPoint: function(t) {
          for (var e = 1 / 0, i = null, o = ue, r, h, d = 0, p = this._parts.length; d < p; d++)
            for (var m = this._parts[d], v = 1, b = m.length; v < b; v++) {
              r = m[v - 1], h = m[v];
              var T = o(t, r, h, !0);
              T < e && (e = T, i = o(t, r, h));
            }
          return i && (i.distance = Math.sqrt(e)), i;
        },
        // @method getCenter(): LatLng
        // Returns the center ([centroid](https://en.wikipedia.org/wiki/Centroid)) of the polyline.
        getCenter: function() {
          if (!this._map)
            throw new Error("Must add layer to map before using getCenter()");
          return Jn(this._defaultShape(), this._map.options.crs);
        },
        // @method getBounds(): LatLngBounds
        // Returns the `LatLngBounds` of the path.
        getBounds: function() {
          return this._bounds;
        },
        // @method addLatLng(latlng: LatLng, latlngs?: LatLng[]): this
        // Adds a given point to the polyline. By default, adds to the first ring of
        // the polyline in case of a multi-polyline, but can be overridden by passing
        // a specific ring as a LatLng array (that you can earlier access with [`getLatLngs`](#polyline-getlatlngs)).
        addLatLng: function(t, e) {
          return e = e || this._defaultShape(), t = O(t), e.push(t), this._bounds.extend(t), this.redraw();
        },
        _setLatLngs: function(t) {
          this._bounds = new Q(), this._latlngs = this._convertLatLngs(t);
        },
        _defaultShape: function() {
          return st(this._latlngs) ? this._latlngs : this._latlngs[0];
        },
        // recursively convert latlngs input into actual LatLng instances; calculate bounds along the way
        _convertLatLngs: function(t) {
          for (var e = [], i = st(t), o = 0, r = t.length; o < r; o++)
            i ? (e[o] = O(t[o]), this._bounds.extend(e[o])) : e[o] = this._convertLatLngs(t[o]);
          return e;
        },
        _project: function() {
          var t = new F();
          this._rings = [], this._projectLatlngs(this._latlngs, this._rings, t), this._bounds.isValid() && t.isValid() && (this._rawPxBounds = t, this._updateBounds());
        },
        _updateBounds: function() {
          var t = this._clickTolerance(), e = new k(t, t);
          this._rawPxBounds && (this._pxBounds = new F([
            this._rawPxBounds.min.subtract(e),
            this._rawPxBounds.max.add(e)
          ]));
        },
        // recursively turns latlngs into a set of rings with projected coordinates
        _projectLatlngs: function(t, e, i) {
          var o = t[0] instanceof B, r = t.length, h, d;
          if (o) {
            for (d = [], h = 0; h < r; h++)
              d[h] = this._map.latLngToLayerPoint(t[h]), i.extend(d[h]);
            e.push(d);
          } else
            for (h = 0; h < r; h++)
              this._projectLatlngs(t[h], e, i);
        },
        // clip polyline by renderer bounds so that we have less to render for performance
        _clipPoints: function() {
          var t = this._renderer._bounds;
          if (this._parts = [], !(!this._pxBounds || !this._pxBounds.intersects(t))) {
            if (this.options.noClip) {
              this._parts = this._rings;
              return;
            }
            var e = this._parts, i, o, r, h, d, p, m;
            for (i = 0, r = 0, h = this._rings.length; i < h; i++)
              for (m = this._rings[i], o = 0, d = m.length; o < d - 1; o++)
                p = Kn(m[o], m[o + 1], t, o, !0), p && (e[r] = e[r] || [], e[r].push(p[0]), (p[1] !== m[o + 1] || o === d - 2) && (e[r].push(p[1]), r++));
          }
        },
        // simplify each clipped part of the polyline for performance
        _simplifyPoints: function() {
          for (var t = this._parts, e = this.options.smoothFactor, i = 0, o = t.length; i < o; i++)
            t[i] = Vn(t[i], e);
        },
        _update: function() {
          this._map && (this._clipPoints(), this._simplifyPoints(), this._updatePath());
        },
        _updatePath: function() {
          this._renderer._updatePoly(this);
        },
        // Needed by the `Canvas` renderer for interactivity
        _containsPoint: function(t, e) {
          var i, o, r, h, d, p, m = this._clickTolerance();
          if (!this._pxBounds || !this._pxBounds.contains(t))
            return !1;
          for (i = 0, h = this._parts.length; i < h; i++)
            for (p = this._parts[i], o = 0, d = p.length, r = d - 1; o < d; r = o++)
              if (!(!e && o === 0) && qn(t, p[r], p[o]) <= m)
                return !0;
          return !1;
        }
      });
      function gr(t, e) {
        return new vt(t, e);
      }
      vt._flat = Yn;
      var Ut = vt.extend({
        options: {
          fill: !0
        },
        isEmpty: function() {
          return !this._latlngs.length || !this._latlngs[0].length;
        },
        // @method getCenter(): LatLng
        // Returns the center ([centroid](http://en.wikipedia.org/wiki/Centroid)) of the Polygon.
        getCenter: function() {
          if (!this._map)
            throw new Error("Must add layer to map before using getCenter()");
          return Wn(this._defaultShape(), this._map.options.crs);
        },
        _convertLatLngs: function(t) {
          var e = vt.prototype._convertLatLngs.call(this, t), i = e.length;
          return i >= 2 && e[0] instanceof B && e[0].equals(e[i - 1]) && e.pop(), e;
        },
        _setLatLngs: function(t) {
          vt.prototype._setLatLngs.call(this, t), st(this._latlngs) && (this._latlngs = [this._latlngs]);
        },
        _defaultShape: function() {
          return st(this._latlngs[0]) ? this._latlngs[0] : this._latlngs[0][0];
        },
        _clipPoints: function() {
          var t = this._renderer._bounds, e = this.options.weight, i = new k(e, e);
          if (t = new F(t.min.subtract(i), t.max.add(i)), this._parts = [], !(!this._pxBounds || !this._pxBounds.intersects(t))) {
            if (this.options.noClip) {
              this._parts = this._rings;
              return;
            }
            for (var o = 0, r = this._rings.length, h; o < r; o++)
              h = Un(this._rings[o], t, !0), h.length && this._parts.push(h);
          }
        },
        _updatePath: function() {
          this._renderer._updatePoly(this, !0);
        },
        // Needed by the `Canvas` renderer for interactivity
        _containsPoint: function(t) {
          var e = !1, i, o, r, h, d, p, m, v;
          if (!this._pxBounds || !this._pxBounds.contains(t))
            return !1;
          for (h = 0, m = this._parts.length; h < m; h++)
            for (i = this._parts[h], d = 0, v = i.length, p = v - 1; d < v; p = d++)
              o = i[d], r = i[p], o.y > t.y != r.y > t.y && t.x < (r.x - o.x) * (t.y - o.y) / (r.y - o.y) + o.x && (e = !e);
          return e || vt.prototype._containsPoint.call(this, t, !0);
        }
      });
      function vr(t, e) {
        return new Ut(t, e);
      }
      var yt = gt.extend({
        /* @section
         * @aka GeoJSON options
         *
         * @option pointToLayer: Function = *
         * A `Function` defining how GeoJSON points spawn Leaflet layers. It is internally
         * called when data is added, passing the GeoJSON point feature and its `LatLng`.
         * The default is to spawn a default `Marker`:
         * ```js
         * function(geoJsonPoint, latlng) {
         * 	return L.marker(latlng);
         * }
         * ```
         *
         * @option style: Function = *
         * A `Function` defining the `Path options` for styling GeoJSON lines and polygons,
         * called internally when data is added.
         * The default value is to not override any defaults:
         * ```js
         * function (geoJsonFeature) {
         * 	return {}
         * }
         * ```
         *
         * @option onEachFeature: Function = *
         * A `Function` that will be called once for each created `Feature`, after it has
         * been created and styled. Useful for attaching events and popups to features.
         * The default is to do nothing with the newly created layers:
         * ```js
         * function (feature, layer) {}
         * ```
         *
         * @option filter: Function = *
         * A `Function` that will be used to decide whether to include a feature or not.
         * The default is to include all features:
         * ```js
         * function (geoJsonFeature) {
         * 	return true;
         * }
         * ```
         * Note: dynamically changing the `filter` option will have effect only on newly
         * added data. It will _not_ re-evaluate already included features.
         *
         * @option coordsToLatLng: Function = *
         * A `Function` that will be used for converting GeoJSON coordinates to `LatLng`s.
         * The default is the `coordsToLatLng` static method.
         *
         * @option markersInheritOptions: Boolean = false
         * Whether default Markers for "Point" type Features inherit from group options.
         */
        initialize: function(t, e) {
          D(this, e), this._layers = {}, t && this.addData(t);
        },
        // @method addData( <GeoJSON> data ): this
        // Adds a GeoJSON object to the layer.
        addData: function(t) {
          var e = at(t) ? t : t.features, i, o, r;
          if (e) {
            for (i = 0, o = e.length; i < o; i++)
              r = e[i], (r.geometries || r.geometry || r.features || r.coordinates) && this.addData(r);
            return this;
          }
          var h = this.options;
          if (h.filter && !h.filter(t))
            return this;
          var d = $e(t, h);
          return d ? (d.feature = De(t), d.defaultOptions = d.options, this.resetStyle(d), h.onEachFeature && h.onEachFeature(t, d), this.addLayer(d)) : this;
        },
        // @method resetStyle( <Path> layer? ): this
        // Resets the given vector layer's style to the original GeoJSON style, useful for resetting style after hover events.
        // If `layer` is omitted, the style of all features in the current layer is reset.
        resetStyle: function(t) {
          return t === void 0 ? this.eachLayer(this.resetStyle, this) : (t.options = l({}, t.defaultOptions), this._setLayerStyle(t, this.options.style), this);
        },
        // @method setStyle( <Function> style ): this
        // Changes styles of GeoJSON vector layers with the given style function.
        setStyle: function(t) {
          return this.eachLayer(function(e) {
            this._setLayerStyle(e, t);
          }, this);
        },
        _setLayerStyle: function(t, e) {
          t.setStyle && (typeof e == "function" && (e = e(t.feature)), t.setStyle(e));
        }
      });
      function $e(t, e) {
        var i = t.type === "Feature" ? t.geometry : t, o = i ? i.coordinates : null, r = [], h = e && e.pointToLayer, d = e && e.coordsToLatLng || Ii, p, m, v, b;
        if (!o && !i)
          return null;
        switch (i.type) {
          case "Point":
            return p = d(o), to(h, t, p, e);
          case "MultiPoint":
            for (v = 0, b = o.length; v < b; v++)
              p = d(o[v]), r.push(to(h, t, p, e));
            return new gt(r);
          case "LineString":
          case "MultiLineString":
            return m = Ze(o, i.type === "LineString" ? 0 : 1, d), new vt(m, e);
          case "Polygon":
          case "MultiPolygon":
            return m = Ze(o, i.type === "Polygon" ? 1 : 2, d), new Ut(m, e);
          case "GeometryCollection":
            for (v = 0, b = i.geometries.length; v < b; v++) {
              var T = $e({
                geometry: i.geometries[v],
                type: "Feature",
                properties: t.properties
              }, e);
              T && r.push(T);
            }
            return new gt(r);
          case "FeatureCollection":
            for (v = 0, b = i.features.length; v < b; v++) {
              var C = $e(i.features[v], e);
              C && r.push(C);
            }
            return new gt(r);
          default:
            throw new Error("Invalid GeoJSON object.");
        }
      }
      function to(t, e, i, o) {
        return t ? t(e, i) : new Re(i, o && o.markersInheritOptions && o);
      }
      function Ii(t) {
        return new B(t[1], t[0], t[2]);
      }
      function Ze(t, e, i) {
        for (var o = [], r = 0, h = t.length, d; r < h; r++)
          d = e ? Ze(t[r], e - 1, i) : (i || Ii)(t[r]), o.push(d);
        return o;
      }
      function $i(t, e) {
        return t = O(t), t.alt !== void 0 ? [$(t.lng, e), $(t.lat, e), $(t.alt, e)] : [$(t.lng, e), $(t.lat, e)];
      }
      function Be(t, e, i, o) {
        for (var r = [], h = 0, d = t.length; h < d; h++)
          r.push(e ? Be(t[h], st(t[h]) ? 0 : e - 1, i, o) : $i(t[h], o));
        return !e && i && r.length > 0 && r.push(r[0].slice()), r;
      }
      function Wt(t, e) {
        return t.feature ? l({}, t.feature, { geometry: e }) : De(e);
      }
      function De(t) {
        return t.type === "Feature" || t.type === "FeatureCollection" ? t : {
          type: "Feature",
          properties: {},
          geometry: t
        };
      }
      var Zi = {
        toGeoJSON: function(t) {
          return Wt(this, {
            type: "Point",
            coordinates: $i(this.getLatLng(), t)
          });
        }
      };
      Re.include(Zi), Ri.include(Zi), Ie.include(Zi), vt.include({
        toGeoJSON: function(t) {
          var e = !st(this._latlngs), i = Be(this._latlngs, e ? 1 : 0, !1, t);
          return Wt(this, {
            type: (e ? "Multi" : "") + "LineString",
            coordinates: i
          });
        }
      }), Ut.include({
        toGeoJSON: function(t) {
          var e = !st(this._latlngs), i = e && !st(this._latlngs[0]), o = Be(this._latlngs, i ? 2 : e ? 1 : 0, !0, t);
          return e || (o = [o]), Wt(this, {
            type: (i ? "Multi" : "") + "Polygon",
            coordinates: o
          });
        }
      }), Ft.include({
        toMultiPoint: function(t) {
          var e = [];
          return this.eachLayer(function(i) {
            e.push(i.toGeoJSON(t).geometry.coordinates);
          }), Wt(this, {
            type: "MultiPoint",
            coordinates: e
          });
        },
        // @method toGeoJSON(precision?: Number|false): Object
        // Coordinates values are rounded with [`formatNum`](#util-formatnum) function with given `precision`.
        // Returns a [`GeoJSON`](https://en.wikipedia.org/wiki/GeoJSON) representation of the layer group (as a GeoJSON `FeatureCollection`, `GeometryCollection`, or `MultiPoint`).
        toGeoJSON: function(t) {
          var e = this.feature && this.feature.geometry && this.feature.geometry.type;
          if (e === "MultiPoint")
            return this.toMultiPoint(t);
          var i = e === "GeometryCollection", o = [];
          return this.eachLayer(function(r) {
            if (r.toGeoJSON) {
              var h = r.toGeoJSON(t);
              if (i)
                o.push(h.geometry);
              else {
                var d = De(h);
                d.type === "FeatureCollection" ? o.push.apply(o, d.features) : o.push(d);
              }
            }
          }), i ? Wt(this, {
            geometries: o,
            type: "GeometryCollection"
          }) : {
            type: "FeatureCollection",
            features: o
          };
        }
      });
      function eo(t, e) {
        return new yt(t, e);
      }
      var yr = eo, Ne = ht.extend({
        // @section
        // @aka ImageOverlay options
        options: {
          // @option opacity: Number = 1.0
          // The opacity of the image overlay.
          opacity: 1,
          // @option alt: String = ''
          // Text for the `alt` attribute of the image (useful for accessibility).
          alt: "",
          // @option interactive: Boolean = false
          // If `true`, the image overlay will emit [mouse events](#interactive-layer) when clicked or hovered.
          interactive: !1,
          // @option crossOrigin: Boolean|String = false
          // Whether the crossOrigin attribute will be added to the image.
          // If a String is provided, the image will have its crossOrigin attribute set to the String provided. This is needed if you want to access image pixel data.
          // Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
          crossOrigin: !1,
          // @option errorOverlayUrl: String = ''
          // URL to the overlay image to show in place of the overlay that failed to load.
          errorOverlayUrl: "",
          // @option zIndex: Number = 1
          // The explicit [zIndex](https://developer.mozilla.org/docs/Web/CSS/CSS_Positioning/Understanding_z_index) of the overlay layer.
          zIndex: 1,
          // @option className: String = ''
          // A custom class name to assign to the image. Empty by default.
          className: ""
        },
        initialize: function(t, e, i) {
          this._url = t, this._bounds = W(e), D(this, i);
        },
        onAdd: function() {
          this._image || (this._initImage(), this.options.opacity < 1 && this._updateOpacity()), this.options.interactive && (E(this._image, "leaflet-interactive"), this.addInteractiveTarget(this._image)), this.getPane().appendChild(this._image), this._reset();
        },
        onRemove: function() {
          j(this._image), this.options.interactive && this.removeInteractiveTarget(this._image);
        },
        // @method setOpacity(opacity: Number): this
        // Sets the opacity of the overlay.
        setOpacity: function(t) {
          return this.options.opacity = t, this._image && this._updateOpacity(), this;
        },
        setStyle: function(t) {
          return t.opacity && this.setOpacity(t.opacity), this;
        },
        // @method bringToFront(): this
        // Brings the layer to the top of all overlays.
        bringToFront: function() {
          return this._map && Nt(this._image), this;
        },
        // @method bringToBack(): this
        // Brings the layer to the bottom of all overlays.
        bringToBack: function() {
          return this._map && Ht(this._image), this;
        },
        // @method setUrl(url: String): this
        // Changes the URL of the image.
        setUrl: function(t) {
          return this._url = t, this._image && (this._image.src = t), this;
        },
        // @method setBounds(bounds: LatLngBounds): this
        // Update the bounds that this ImageOverlay covers
        setBounds: function(t) {
          return this._bounds = W(t), this._map && this._reset(), this;
        },
        getEvents: function() {
          var t = {
            zoom: this._reset,
            viewreset: this._reset
          };
          return this._zoomAnimated && (t.zoomanim = this._animateZoom), t;
        },
        // @method setZIndex(value: Number): this
        // Changes the [zIndex](#imageoverlay-zindex) of the image overlay.
        setZIndex: function(t) {
          return this.options.zIndex = t, this._updateZIndex(), this;
        },
        // @method getBounds(): LatLngBounds
        // Get the bounds that this ImageOverlay covers
        getBounds: function() {
          return this._bounds;
        },
        // @method getElement(): HTMLElement
        // Returns the instance of [`HTMLImageElement`](https://developer.mozilla.org/docs/Web/API/HTMLImageElement)
        // used by this overlay.
        getElement: function() {
          return this._image;
        },
        _initImage: function() {
          var t = this._url.tagName === "IMG", e = this._image = t ? this._url : I("img");
          if (E(e, "leaflet-image-layer"), this._zoomAnimated && E(e, "leaflet-zoom-animated"), this.options.className && E(e, this.options.className), e.onselectstart = w, e.onmousemove = w, e.onload = f(this.fire, this, "load"), e.onerror = f(this._overlayOnError, this, "error"), (this.options.crossOrigin || this.options.crossOrigin === "") && (e.crossOrigin = this.options.crossOrigin === !0 ? "" : this.options.crossOrigin), this.options.zIndex && this._updateZIndex(), t) {
            this._url = e.src;
            return;
          }
          e.src = this._url, e.alt = this.options.alt;
        },
        _animateZoom: function(t) {
          var e = this._map.getZoomScale(t.zoom), i = this._map._latLngBoundsToNewLayerBounds(this._bounds, t.zoom, t.center).min;
          kt(this._image, i, e);
        },
        _reset: function() {
          var t = this._image, e = new F(
            this._map.latLngToLayerPoint(this._bounds.getNorthWest()),
            this._map.latLngToLayerPoint(this._bounds.getSouthEast())
          ), i = e.getSize();
          V(t, e.min), t.style.width = i.x + "px", t.style.height = i.y + "px";
        },
        _updateOpacity: function() {
          ot(this._image, this.options.opacity);
        },
        _updateZIndex: function() {
          this._image && this.options.zIndex !== void 0 && this.options.zIndex !== null && (this._image.style.zIndex = this.options.zIndex);
        },
        _overlayOnError: function() {
          this.fire("error");
          var t = this.options.errorOverlayUrl;
          t && this._url !== t && (this._url = t, this._image.src = t);
        },
        // @method getCenter(): LatLng
        // Returns the center of the ImageOverlay.
        getCenter: function() {
          return this._bounds.getCenter();
        }
      }), br = function(t, e, i) {
        return new Ne(t, e, i);
      }, io = Ne.extend({
        // @section
        // @aka VideoOverlay options
        options: {
          // @option autoplay: Boolean = true
          // Whether the video starts playing automatically when loaded.
          // On some browsers autoplay will only work with `muted: true`
          autoplay: !0,
          // @option loop: Boolean = true
          // Whether the video will loop back to the beginning when played.
          loop: !0,
          // @option keepAspectRatio: Boolean = true
          // Whether the video will save aspect ratio after the projection.
          // Relevant for supported browsers. See [browser compatibility](https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit)
          keepAspectRatio: !0,
          // @option muted: Boolean = false
          // Whether the video starts on mute when loaded.
          muted: !1,
          // @option playsInline: Boolean = true
          // Mobile browsers will play the video right where it is instead of open it up in fullscreen mode.
          playsInline: !0
        },
        _initImage: function() {
          var t = this._url.tagName === "VIDEO", e = this._image = t ? this._url : I("video");
          if (E(e, "leaflet-image-layer"), this._zoomAnimated && E(e, "leaflet-zoom-animated"), this.options.className && E(e, this.options.className), e.onselectstart = w, e.onmousemove = w, e.onloadeddata = f(this.fire, this, "load"), t) {
            for (var i = e.getElementsByTagName("source"), o = [], r = 0; r < i.length; r++)
              o.push(i[r].src);
            this._url = i.length > 0 ? o : [e.src];
            return;
          }
          at(this._url) || (this._url = [this._url]), !this.options.keepAspectRatio && Object.prototype.hasOwnProperty.call(e.style, "objectFit") && (e.style.objectFit = "fill"), e.autoplay = !!this.options.autoplay, e.loop = !!this.options.loop, e.muted = !!this.options.muted, e.playsInline = !!this.options.playsInline;
          for (var h = 0; h < this._url.length; h++) {
            var d = I("source");
            d.src = this._url[h], e.appendChild(d);
          }
        }
        // @method getElement(): HTMLVideoElement
        // Returns the instance of [`HTMLVideoElement`](https://developer.mozilla.org/docs/Web/API/HTMLVideoElement)
        // used by this overlay.
      });
      function wr(t, e, i) {
        return new io(t, e, i);
      }
      var no = Ne.extend({
        _initImage: function() {
          var t = this._image = this._url;
          E(t, "leaflet-image-layer"), this._zoomAnimated && E(t, "leaflet-zoom-animated"), this.options.className && E(t, this.options.className), t.onselectstart = w, t.onmousemove = w;
        }
        // @method getElement(): SVGElement
        // Returns the instance of [`SVGElement`](https://developer.mozilla.org/docs/Web/API/SVGElement)
        // used by this overlay.
      });
      function xr(t, e, i) {
        return new no(t, e, i);
      }
      var pt = ht.extend({
        // @section
        // @aka DivOverlay options
        options: {
          // @option interactive: Boolean = false
          // If true, the popup/tooltip will listen to the mouse events.
          interactive: !1,
          // @option offset: Point = Point(0, 0)
          // The offset of the overlay position.
          offset: [0, 0],
          // @option className: String = ''
          // A custom CSS class name to assign to the overlay.
          className: "",
          // @option pane: String = undefined
          // `Map pane` where the overlay will be added.
          pane: void 0,
          // @option content: String|HTMLElement|Function = ''
          // Sets the HTML content of the overlay while initializing. If a function is passed the source layer will be
          // passed to the function. The function should return a `String` or `HTMLElement` to be used in the overlay.
          content: ""
        },
        initialize: function(t, e) {
          t && (t instanceof B || at(t)) ? (this._latlng = O(t), D(this, e)) : (D(this, t), this._source = e), this.options.content && (this._content = this.options.content);
        },
        // @method openOn(map: Map): this
        // Adds the overlay to the map.
        // Alternative to `map.openPopup(popup)`/`.openTooltip(tooltip)`.
        openOn: function(t) {
          return t = arguments.length ? t : this._source._map, t.hasLayer(this) || t.addLayer(this), this;
        },
        // @method close(): this
        // Closes the overlay.
        // Alternative to `map.closePopup(popup)`/`.closeTooltip(tooltip)`
        // and `layer.closePopup()`/`.closeTooltip()`.
        close: function() {
          return this._map && this._map.removeLayer(this), this;
        },
        // @method toggle(layer?: Layer): this
        // Opens or closes the overlay bound to layer depending on its current state.
        // Argument may be omitted only for overlay bound to layer.
        // Alternative to `layer.togglePopup()`/`.toggleTooltip()`.
        toggle: function(t) {
          return this._map ? this.close() : (arguments.length ? this._source = t : t = this._source, this._prepareOpen(), this.openOn(t._map)), this;
        },
        onAdd: function(t) {
          this._zoomAnimated = t._zoomAnimated, this._container || this._initLayout(), t._fadeAnimated && ot(this._container, 0), clearTimeout(this._removeTimeout), this.getPane().appendChild(this._container), this.update(), t._fadeAnimated && ot(this._container, 1), this.bringToFront(), this.options.interactive && (E(this._container, "leaflet-interactive"), this.addInteractiveTarget(this._container));
        },
        onRemove: function(t) {
          t._fadeAnimated ? (ot(this._container, 0), this._removeTimeout = setTimeout(f(j, void 0, this._container), 200)) : j(this._container), this.options.interactive && (U(this._container, "leaflet-interactive"), this.removeInteractiveTarget(this._container));
        },
        // @namespace DivOverlay
        // @method getLatLng: LatLng
        // Returns the geographical point of the overlay.
        getLatLng: function() {
          return this._latlng;
        },
        // @method setLatLng(latlng: LatLng): this
        // Sets the geographical point where the overlay will open.
        setLatLng: function(t) {
          return this._latlng = O(t), this._map && (this._updatePosition(), this._adjustPan()), this;
        },
        // @method getContent: String|HTMLElement
        // Returns the content of the overlay.
        getContent: function() {
          return this._content;
        },
        // @method setContent(htmlContent: String|HTMLElement|Function): this
        // Sets the HTML content of the overlay. If a function is passed the source layer will be passed to the function.
        // The function should return a `String` or `HTMLElement` to be used in the overlay.
        setContent: function(t) {
          return this._content = t, this.update(), this;
        },
        // @method getElement: String|HTMLElement
        // Returns the HTML container of the overlay.
        getElement: function() {
          return this._container;
        },
        // @method update: null
        // Updates the overlay content, layout and position. Useful for updating the overlay after something inside changed, e.g. image loaded.
        update: function() {
          this._map && (this._container.style.visibility = "hidden", this._updateContent(), this._updateLayout(), this._updatePosition(), this._container.style.visibility = "", this._adjustPan());
        },
        getEvents: function() {
          var t = {
            zoom: this._updatePosition,
            viewreset: this._updatePosition
          };
          return this._zoomAnimated && (t.zoomanim = this._animateZoom), t;
        },
        // @method isOpen: Boolean
        // Returns `true` when the overlay is visible on the map.
        isOpen: function() {
          return !!this._map && this._map.hasLayer(this);
        },
        // @method bringToFront: this
        // Brings this overlay in front of other overlays (in the same map pane).
        bringToFront: function() {
          return this._map && Nt(this._container), this;
        },
        // @method bringToBack: this
        // Brings this overlay to the back of other overlays (in the same map pane).
        bringToBack: function() {
          return this._map && Ht(this._container), this;
        },
        // prepare bound overlay to open: update latlng pos / content source (for FeatureGroup)
        _prepareOpen: function(t) {
          var e = this._source;
          if (!e._map)
            return !1;
          if (e instanceof gt) {
            e = null;
            var i = this._source._layers;
            for (var o in i)
              if (i[o]._map) {
                e = i[o];
                break;
              }
            if (!e)
              return !1;
            this._source = e;
          }
          if (!t)
            if (e.getCenter)
              t = e.getCenter();
            else if (e.getLatLng)
              t = e.getLatLng();
            else if (e.getBounds)
              t = e.getBounds().getCenter();
            else
              throw new Error("Unable to get source layer LatLng.");
          return this.setLatLng(t), this._map && this.update(), !0;
        },
        _updateContent: function() {
          if (this._content) {
            var t = this._contentNode, e = typeof this._content == "function" ? this._content(this._source || this) : this._content;
            if (typeof e == "string")
              t.innerHTML = e;
            else {
              for (; t.hasChildNodes(); )
                t.removeChild(t.firstChild);
              t.appendChild(e);
            }
            this.fire("contentupdate");
          }
        },
        _updatePosition: function() {
          if (this._map) {
            var t = this._map.latLngToLayerPoint(this._latlng), e = S(this.options.offset), i = this._getAnchor();
            this._zoomAnimated ? V(this._container, t.add(i)) : e = e.add(t).add(i);
            var o = this._containerBottom = -e.y, r = this._containerLeft = -Math.round(this._containerWidth / 2) + e.x;
            this._container.style.bottom = o + "px", this._container.style.left = r + "px";
          }
        },
        _getAnchor: function() {
          return [0, 0];
        }
      });
      R.include({
        _initOverlay: function(t, e, i, o) {
          var r = e;
          return r instanceof t || (r = new t(o).setContent(e)), i && r.setLatLng(i), r;
        }
      }), ht.include({
        _initOverlay: function(t, e, i, o) {
          var r = i;
          return r instanceof t ? (D(r, o), r._source = this) : (r = e && !o ? e : new t(o, this), r.setContent(i)), r;
        }
      });
      var He = pt.extend({
        // @section
        // @aka Popup options
        options: {
          // @option pane: String = 'popupPane'
          // `Map pane` where the popup will be added.
          pane: "popupPane",
          // @option offset: Point = Point(0, 7)
          // The offset of the popup position.
          offset: [0, 7],
          // @option maxWidth: Number = 300
          // Max width of the popup, in pixels.
          maxWidth: 300,
          // @option minWidth: Number = 50
          // Min width of the popup, in pixels.
          minWidth: 50,
          // @option maxHeight: Number = null
          // If set, creates a scrollable container of the given height
          // inside a popup if its content exceeds it.
          // The scrollable container can be styled using the
          // `leaflet-popup-scrolled` CSS class selector.
          maxHeight: null,
          // @option autoPan: Boolean = true
          // Set it to `false` if you don't want the map to do panning animation
          // to fit the opened popup.
          autoPan: !0,
          // @option autoPanPaddingTopLeft: Point = null
          // The margin between the popup and the top left corner of the map
          // view after autopanning was performed.
          autoPanPaddingTopLeft: null,
          // @option autoPanPaddingBottomRight: Point = null
          // The margin between the popup and the bottom right corner of the map
          // view after autopanning was performed.
          autoPanPaddingBottomRight: null,
          // @option autoPanPadding: Point = Point(5, 5)
          // Equivalent of setting both top left and bottom right autopan padding to the same value.
          autoPanPadding: [5, 5],
          // @option keepInView: Boolean = false
          // Set it to `true` if you want to prevent users from panning the popup
          // off of the screen while it is open.
          keepInView: !1,
          // @option closeButton: Boolean = true
          // Controls the presence of a close button in the popup.
          closeButton: !0,
          // @option autoClose: Boolean = true
          // Set it to `false` if you want to override the default behavior of
          // the popup closing when another popup is opened.
          autoClose: !0,
          // @option closeOnEscapeKey: Boolean = true
          // Set it to `false` if you want to override the default behavior of
          // the ESC key for closing of the popup.
          closeOnEscapeKey: !0,
          // @option closeOnClick: Boolean = *
          // Set it if you want to override the default behavior of the popup closing when user clicks
          // on the map. Defaults to the map's [`closePopupOnClick`](#map-closepopuponclick) option.
          // @option className: String = ''
          // A custom CSS class name to assign to the popup.
          className: ""
        },
        // @namespace Popup
        // @method openOn(map: Map): this
        // Alternative to `map.openPopup(popup)`.
        // Adds the popup to the map and closes the previous one.
        openOn: function(t) {
          return t = arguments.length ? t : this._source._map, !t.hasLayer(this) && t._popup && t._popup.options.autoClose && t.removeLayer(t._popup), t._popup = this, pt.prototype.openOn.call(this, t);
        },
        onAdd: function(t) {
          pt.prototype.onAdd.call(this, t), t.fire("popupopen", { popup: this }), this._source && (this._source.fire("popupopen", { popup: this }, !0), this._source instanceof Lt || this._source.on("preclick", Et));
        },
        onRemove: function(t) {
          pt.prototype.onRemove.call(this, t), t.fire("popupclose", { popup: this }), this._source && (this._source.fire("popupclose", { popup: this }, !0), this._source instanceof Lt || this._source.off("preclick", Et));
        },
        getEvents: function() {
          var t = pt.prototype.getEvents.call(this);
          return (this.options.closeOnClick !== void 0 ? this.options.closeOnClick : this._map.options.closePopupOnClick) && (t.preclick = this.close), this.options.keepInView && (t.moveend = this._adjustPan), t;
        },
        _initLayout: function() {
          var t = "leaflet-popup", e = this._container = I(
            "div",
            t + " " + (this.options.className || "") + " leaflet-zoom-animated"
          ), i = this._wrapper = I("div", t + "-content-wrapper", e);
          if (this._contentNode = I("div", t + "-content", i), le(e), Si(this._contentNode), A(e, "contextmenu", Et), this._tipContainer = I("div", t + "-tip-container", e), this._tip = I("div", t + "-tip", this._tipContainer), this.options.closeButton) {
            var o = this._closeButton = I("a", t + "-close-button", e);
            o.setAttribute("role", "button"), o.setAttribute("aria-label", "Close popup"), o.href = "#close", o.innerHTML = '<span aria-hidden="true">&#215;</span>', A(o, "click", function(r) {
              K(r), this.close();
            }, this);
          }
        },
        _updateLayout: function() {
          var t = this._contentNode, e = t.style;
          e.width = "", e.whiteSpace = "nowrap";
          var i = t.offsetWidth;
          i = Math.min(i, this.options.maxWidth), i = Math.max(i, this.options.minWidth), e.width = i + 1 + "px", e.whiteSpace = "", e.height = "";
          var o = t.offsetHeight, r = this.options.maxHeight, h = "leaflet-popup-scrolled";
          r && o > r ? (e.height = r + "px", E(t, h)) : U(t, h), this._containerWidth = this._container.offsetWidth;
        },
        _animateZoom: function(t) {
          var e = this._map._latLngToNewLayerPoint(this._latlng, t.zoom, t.center), i = this._getAnchor();
          V(this._container, e.add(i));
        },
        _adjustPan: function() {
          if (this.options.autoPan) {
            if (this._map._panAnim && this._map._panAnim.stop(), this._autopanning) {
              this._autopanning = !1;
              return;
            }
            var t = this._map, e = parseInt(oe(this._container, "marginBottom"), 10) || 0, i = this._container.offsetHeight + e, o = this._containerWidth, r = new k(this._containerLeft, -i - this._containerBottom);
            r._add(At(this._container));
            var h = t.layerPointToContainerPoint(r), d = S(this.options.autoPanPadding), p = S(this.options.autoPanPaddingTopLeft || d), m = S(this.options.autoPanPaddingBottomRight || d), v = t.getSize(), b = 0, T = 0;
            h.x + o + m.x > v.x && (b = h.x + o - v.x + m.x), h.x - b - p.x < 0 && (b = h.x - p.x), h.y + i + m.y > v.y && (T = h.y + i - v.y + m.y), h.y - T - p.y < 0 && (T = h.y - p.y), (b || T) && (this.options.keepInView && (this._autopanning = !0), t.fire("autopanstart").panBy([b, T]));
          }
        },
        _getAnchor: function() {
          return S(this._source && this._source._getPopupAnchor ? this._source._getPopupAnchor() : [0, 0]);
        }
      }), Pr = function(t, e) {
        return new He(t, e);
      };
      R.mergeOptions({
        closePopupOnClick: !0
      }), R.include({
        // @method openPopup(popup: Popup): this
        // Opens the specified popup while closing the previously opened (to make sure only one is opened at one time for usability).
        // @alternative
        // @method openPopup(content: String|HTMLElement, latlng: LatLng, options?: Popup options): this
        // Creates a popup with the specified content and options and opens it in the given point on a map.
        openPopup: function(t, e, i) {
          return this._initOverlay(He, t, e, i).openOn(this), this;
        },
        // @method closePopup(popup?: Popup): this
        // Closes the popup previously opened with [openPopup](#map-openpopup) (or the given one).
        closePopup: function(t) {
          return t = arguments.length ? t : this._popup, t && t.close(), this;
        }
      }), ht.include({
        // @method bindPopup(content: String|HTMLElement|Function|Popup, options?: Popup options): this
        // Binds a popup to the layer with the passed `content` and sets up the
        // necessary event listeners. If a `Function` is passed it will receive
        // the layer as the first argument and should return a `String` or `HTMLElement`.
        bindPopup: function(t, e) {
          return this._popup = this._initOverlay(He, this._popup, t, e), this._popupHandlersAdded || (this.on({
            click: this._openPopup,
            keypress: this._onKeyPress,
            remove: this.closePopup,
            move: this._movePopup
          }), this._popupHandlersAdded = !0), this;
        },
        // @method unbindPopup(): this
        // Removes the popup previously bound with `bindPopup`.
        unbindPopup: function() {
          return this._popup && (this.off({
            click: this._openPopup,
            keypress: this._onKeyPress,
            remove: this.closePopup,
            move: this._movePopup
          }), this._popupHandlersAdded = !1, this._popup = null), this;
        },
        // @method openPopup(latlng?: LatLng): this
        // Opens the bound popup at the specified `latlng` or at the default popup anchor if no `latlng` is passed.
        openPopup: function(t) {
          return this._popup && (this instanceof gt || (this._popup._source = this), this._popup._prepareOpen(t || this._latlng) && this._popup.openOn(this._map)), this;
        },
        // @method closePopup(): this
        // Closes the popup bound to this layer if it is open.
        closePopup: function() {
          return this._popup && this._popup.close(), this;
        },
        // @method togglePopup(): this
        // Opens or closes the popup bound to this layer depending on its current state.
        togglePopup: function() {
          return this._popup && this._popup.toggle(this), this;
        },
        // @method isPopupOpen(): boolean
        // Returns `true` if the popup bound to this layer is currently open.
        isPopupOpen: function() {
          return this._popup ? this._popup.isOpen() : !1;
        },
        // @method setPopupContent(content: String|HTMLElement|Popup): this
        // Sets the content of the popup bound to this layer.
        setPopupContent: function(t) {
          return this._popup && this._popup.setContent(t), this;
        },
        // @method getPopup(): Popup
        // Returns the popup bound to this layer.
        getPopup: function() {
          return this._popup;
        },
        _openPopup: function(t) {
          if (!(!this._popup || !this._map)) {
            Ct(t);
            var e = t.layer || t.target;
            if (this._popup._source === e && !(e instanceof Lt)) {
              this._map.hasLayer(this._popup) ? this.closePopup() : this.openPopup(t.latlng);
              return;
            }
            this._popup._source = e, this.openPopup(t.latlng);
          }
        },
        _movePopup: function(t) {
          this._popup.setLatLng(t.latlng);
        },
        _onKeyPress: function(t) {
          t.originalEvent.keyCode === 13 && this._openPopup(t);
        }
      });
      var Fe = pt.extend({
        // @section
        // @aka Tooltip options
        options: {
          // @option pane: String = 'tooltipPane'
          // `Map pane` where the tooltip will be added.
          pane: "tooltipPane",
          // @option offset: Point = Point(0, 0)
          // Optional offset of the tooltip position.
          offset: [0, 0],
          // @option direction: String = 'auto'
          // Direction where to open the tooltip. Possible values are: `right`, `left`,
          // `top`, `bottom`, `center`, `auto`.
          // `auto` will dynamically switch between `right` and `left` according to the tooltip
          // position on the map.
          direction: "auto",
          // @option permanent: Boolean = false
          // Whether to open the tooltip permanently or only on mouseover.
          permanent: !1,
          // @option sticky: Boolean = false
          // If true, the tooltip will follow the mouse instead of being fixed at the feature center.
          sticky: !1,
          // @option opacity: Number = 0.9
          // Tooltip container opacity.
          opacity: 0.9
        },
        onAdd: function(t) {
          pt.prototype.onAdd.call(this, t), this.setOpacity(this.options.opacity), t.fire("tooltipopen", { tooltip: this }), this._source && (this.addEventParent(this._source), this._source.fire("tooltipopen", { tooltip: this }, !0));
        },
        onRemove: function(t) {
          pt.prototype.onRemove.call(this, t), t.fire("tooltipclose", { tooltip: this }), this._source && (this.removeEventParent(this._source), this._source.fire("tooltipclose", { tooltip: this }, !0));
        },
        getEvents: function() {
          var t = pt.prototype.getEvents.call(this);
          return this.options.permanent || (t.preclick = this.close), t;
        },
        _initLayout: function() {
          var t = "leaflet-tooltip", e = t + " " + (this.options.className || "") + " leaflet-zoom-" + (this._zoomAnimated ? "animated" : "hide");
          this._contentNode = this._container = I("div", e), this._container.setAttribute("role", "tooltip"), this._container.setAttribute("id", "leaflet-tooltip-" + _(this));
        },
        _updateLayout: function() {
        },
        _adjustPan: function() {
        },
        _setPosition: function(t) {
          var e, i, o = this._map, r = this._container, h = o.latLngToContainerPoint(o.getCenter()), d = o.layerPointToContainerPoint(t), p = this.options.direction, m = r.offsetWidth, v = r.offsetHeight, b = S(this.options.offset), T = this._getAnchor();
          p === "top" ? (e = m / 2, i = v) : p === "bottom" ? (e = m / 2, i = 0) : p === "center" ? (e = m / 2, i = v / 2) : p === "right" ? (e = 0, i = v / 2) : p === "left" ? (e = m, i = v / 2) : d.x < h.x ? (p = "right", e = 0, i = v / 2) : (p = "left", e = m + (b.x + T.x) * 2, i = v / 2), t = t.subtract(S(e, i, !0)).add(b).add(T), U(r, "leaflet-tooltip-right"), U(r, "leaflet-tooltip-left"), U(r, "leaflet-tooltip-top"), U(r, "leaflet-tooltip-bottom"), E(r, "leaflet-tooltip-" + p), V(r, t);
        },
        _updatePosition: function() {
          var t = this._map.latLngToLayerPoint(this._latlng);
          this._setPosition(t);
        },
        setOpacity: function(t) {
          this.options.opacity = t, this._container && ot(this._container, t);
        },
        _animateZoom: function(t) {
          var e = this._map._latLngToNewLayerPoint(this._latlng, t.zoom, t.center);
          this._setPosition(e);
        },
        _getAnchor: function() {
          return S(this._source && this._source._getTooltipAnchor && !this.options.sticky ? this._source._getTooltipAnchor() : [0, 0]);
        }
      }), Lr = function(t, e) {
        return new Fe(t, e);
      };
      R.include({
        // @method openTooltip(tooltip: Tooltip): this
        // Opens the specified tooltip.
        // @alternative
        // @method openTooltip(content: String|HTMLElement, latlng: LatLng, options?: Tooltip options): this
        // Creates a tooltip with the specified content and options and open it.
        openTooltip: function(t, e, i) {
          return this._initOverlay(Fe, t, e, i).openOn(this), this;
        },
        // @method closeTooltip(tooltip: Tooltip): this
        // Closes the tooltip given as parameter.
        closeTooltip: function(t) {
          return t.close(), this;
        }
      }), ht.include({
        // @method bindTooltip(content: String|HTMLElement|Function|Tooltip, options?: Tooltip options): this
        // Binds a tooltip to the layer with the passed `content` and sets up the
        // necessary event listeners. If a `Function` is passed it will receive
        // the layer as the first argument and should return a `String` or `HTMLElement`.
        bindTooltip: function(t, e) {
          return this._tooltip && this.isTooltipOpen() && this.unbindTooltip(), this._tooltip = this._initOverlay(Fe, this._tooltip, t, e), this._initTooltipInteractions(), this._tooltip.options.permanent && this._map && this._map.hasLayer(this) && this.openTooltip(), this;
        },
        // @method unbindTooltip(): this
        // Removes the tooltip previously bound with `bindTooltip`.
        unbindTooltip: function() {
          return this._tooltip && (this._initTooltipInteractions(!0), this.closeTooltip(), this._tooltip = null), this;
        },
        _initTooltipInteractions: function(t) {
          if (!(!t && this._tooltipHandlersAdded)) {
            var e = t ? "off" : "on", i = {
              remove: this.closeTooltip,
              move: this._moveTooltip
            };
            this._tooltip.options.permanent ? i.add = this._openTooltip : (i.mouseover = this._openTooltip, i.mouseout = this.closeTooltip, i.click = this._openTooltip, this._map ? this._addFocusListeners() : i.add = this._addFocusListeners), this._tooltip.options.sticky && (i.mousemove = this._moveTooltip), this[e](i), this._tooltipHandlersAdded = !t;
          }
        },
        // @method openTooltip(latlng?: LatLng): this
        // Opens the bound tooltip at the specified `latlng` or at the default tooltip anchor if no `latlng` is passed.
        openTooltip: function(t) {
          return this._tooltip && (this instanceof gt || (this._tooltip._source = this), this._tooltip._prepareOpen(t) && (this._tooltip.openOn(this._map), this.getElement ? this._setAriaDescribedByOnLayer(this) : this.eachLayer && this.eachLayer(this._setAriaDescribedByOnLayer, this))), this;
        },
        // @method closeTooltip(): this
        // Closes the tooltip bound to this layer if it is open.
        closeTooltip: function() {
          if (this._tooltip)
            return this._tooltip.close();
        },
        // @method toggleTooltip(): this
        // Opens or closes the tooltip bound to this layer depending on its current state.
        toggleTooltip: function() {
          return this._tooltip && this._tooltip.toggle(this), this;
        },
        // @method isTooltipOpen(): boolean
        // Returns `true` if the tooltip bound to this layer is currently open.
        isTooltipOpen: function() {
          return this._tooltip.isOpen();
        },
        // @method setTooltipContent(content: String|HTMLElement|Tooltip): this
        // Sets the content of the tooltip bound to this layer.
        setTooltipContent: function(t) {
          return this._tooltip && this._tooltip.setContent(t), this;
        },
        // @method getTooltip(): Tooltip
        // Returns the tooltip bound to this layer.
        getTooltip: function() {
          return this._tooltip;
        },
        _addFocusListeners: function() {
          this.getElement ? this._addFocusListenersOnLayer(this) : this.eachLayer && this.eachLayer(this._addFocusListenersOnLayer, this);
        },
        _addFocusListenersOnLayer: function(t) {
          var e = typeof t.getElement == "function" && t.getElement();
          e && (A(e, "focus", function() {
            this._tooltip._source = t, this.openTooltip();
          }, this), A(e, "blur", this.closeTooltip, this));
        },
        _setAriaDescribedByOnLayer: function(t) {
          var e = typeof t.getElement == "function" && t.getElement();
          e && e.setAttribute("aria-describedby", this._tooltip._container.id);
        },
        _openTooltip: function(t) {
          if (!(!this._tooltip || !this._map)) {
            if (this._map.dragging && this._map.dragging.moving() && !this._openOnceFlag) {
              this._openOnceFlag = !0;
              var e = this;
              this._map.once("moveend", function() {
                e._openOnceFlag = !1, e._openTooltip(t);
              });
              return;
            }
            this._tooltip._source = t.layer || t.target, this.openTooltip(this._tooltip.options.sticky ? t.latlng : void 0);
          }
        },
        _moveTooltip: function(t) {
          var e = t.latlng, i, o;
          this._tooltip.options.sticky && t.originalEvent && (i = this._map.mouseEventToContainerPoint(t.originalEvent), o = this._map.containerPointToLayerPoint(i), e = this._map.layerPointToLatLng(o)), this._tooltip.setLatLng(e);
        }
      });
      var oo = jt.extend({
        options: {
          // @section
          // @aka DivIcon options
          iconSize: [12, 12],
          // also can be set through CSS
          // iconAnchor: (Point),
          // popupAnchor: (Point),
          // @option html: String|HTMLElement = ''
          // Custom HTML code to put inside the div element, empty by default. Alternatively,
          // an instance of `HTMLElement`.
          html: !1,
          // @option bgPos: Point = [0, 0]
          // Optional relative position of the background, in pixels
          bgPos: null,
          className: "leaflet-div-icon"
        },
        createIcon: function(t) {
          var e = t && t.tagName === "DIV" ? t : document.createElement("div"), i = this.options;
          if (i.html instanceof Element ? (Ae(e), e.appendChild(i.html)) : e.innerHTML = i.html !== !1 ? i.html : "", i.bgPos) {
            var o = S(i.bgPos);
            e.style.backgroundPosition = -o.x + "px " + -o.y + "px";
          }
          return this._setIconStyles(e, "icon"), e;
        },
        createShadow: function() {
          return null;
        }
      });
      function Tr(t) {
        return new oo(t);
      }
      jt.Default = ce;
      var de = ht.extend({
        // @section
        // @aka GridLayer options
        options: {
          // @option tileSize: Number|Point = 256
          // Width and height of tiles in the grid. Use a number if width and height are equal, or `L.point(width, height)` otherwise.
          tileSize: 256,
          // @option opacity: Number = 1.0
          // Opacity of the tiles. Can be used in the `createTile()` function.
          opacity: 1,
          // @option updateWhenIdle: Boolean = (depends)
          // Load new tiles only when panning ends.
          // `true` by default on mobile browsers, in order to avoid too many requests and keep smooth navigation.
          // `false` otherwise in order to display new tiles _during_ panning, since it is easy to pan outside the
          // [`keepBuffer`](#gridlayer-keepbuffer) option in desktop browsers.
          updateWhenIdle: P.mobile,
          // @option updateWhenZooming: Boolean = true
          // By default, a smooth zoom animation (during a [touch zoom](#map-touchzoom) or a [`flyTo()`](#map-flyto)) will update grid layers every integer zoom level. Setting this option to `false` will update the grid layer only when the smooth animation ends.
          updateWhenZooming: !0,
          // @option updateInterval: Number = 200
          // Tiles will not update more than once every `updateInterval` milliseconds when panning.
          updateInterval: 200,
          // @option zIndex: Number = 1
          // The explicit zIndex of the tile layer.
          zIndex: 1,
          // @option bounds: LatLngBounds = undefined
          // If set, tiles will only be loaded inside the set `LatLngBounds`.
          bounds: null,
          // @option minZoom: Number = 0
          // The minimum zoom level down to which this layer will be displayed (inclusive).
          minZoom: 0,
          // @option maxZoom: Number = undefined
          // The maximum zoom level up to which this layer will be displayed (inclusive).
          maxZoom: void 0,
          // @option maxNativeZoom: Number = undefined
          // Maximum zoom number the tile source has available. If it is specified,
          // the tiles on all zoom levels higher than `maxNativeZoom` will be loaded
          // from `maxNativeZoom` level and auto-scaled.
          maxNativeZoom: void 0,
          // @option minNativeZoom: Number = undefined
          // Minimum zoom number the tile source has available. If it is specified,
          // the tiles on all zoom levels lower than `minNativeZoom` will be loaded
          // from `minNativeZoom` level and auto-scaled.
          minNativeZoom: void 0,
          // @option noWrap: Boolean = false
          // Whether the layer is wrapped around the antimeridian. If `true`, the
          // GridLayer will only be displayed once at low zoom levels. Has no
          // effect when the [map CRS](#map-crs) doesn't wrap around. Can be used
          // in combination with [`bounds`](#gridlayer-bounds) to prevent requesting
          // tiles outside the CRS limits.
          noWrap: !1,
          // @option pane: String = 'tilePane'
          // `Map pane` where the grid layer will be added.
          pane: "tilePane",
          // @option className: String = ''
          // A custom class name to assign to the tile layer. Empty by default.
          className: "",
          // @option keepBuffer: Number = 2
          // When panning the map, keep this many rows and columns of tiles before unloading them.
          keepBuffer: 2
        },
        initialize: function(t) {
          D(this, t);
        },
        onAdd: function() {
          this._initContainer(), this._levels = {}, this._tiles = {}, this._resetView();
        },
        beforeAdd: function(t) {
          t._addZoomLimit(this);
        },
        onRemove: function(t) {
          this._removeAllTiles(), j(this._container), t._removeZoomLimit(this), this._container = null, this._tileZoom = void 0;
        },
        // @method bringToFront: this
        // Brings the tile layer to the top of all tile layers.
        bringToFront: function() {
          return this._map && (Nt(this._container), this._setAutoZIndex(Math.max)), this;
        },
        // @method bringToBack: this
        // Brings the tile layer to the bottom of all tile layers.
        bringToBack: function() {
          return this._map && (Ht(this._container), this._setAutoZIndex(Math.min)), this;
        },
        // @method getContainer: HTMLElement
        // Returns the HTML element that contains the tiles for this layer.
        getContainer: function() {
          return this._container;
        },
        // @method setOpacity(opacity: Number): this
        // Changes the [opacity](#gridlayer-opacity) of the grid layer.
        setOpacity: function(t) {
          return this.options.opacity = t, this._updateOpacity(), this;
        },
        // @method setZIndex(zIndex: Number): this
        // Changes the [zIndex](#gridlayer-zindex) of the grid layer.
        setZIndex: function(t) {
          return this.options.zIndex = t, this._updateZIndex(), this;
        },
        // @method isLoading: Boolean
        // Returns `true` if any tile in the grid layer has not finished loading.
        isLoading: function() {
          return this._loading;
        },
        // @method redraw: this
        // Causes the layer to clear all the tiles and request them again.
        redraw: function() {
          if (this._map) {
            this._removeAllTiles();
            var t = this._clampZoom(this._map.getZoom());
            t !== this._tileZoom && (this._tileZoom = t, this._updateLevels()), this._update();
          }
          return this;
        },
        getEvents: function() {
          var t = {
            viewprereset: this._invalidateAll,
            viewreset: this._resetView,
            zoom: this._resetView,
            moveend: this._onMoveEnd
          };
          return this.options.updateWhenIdle || (this._onMove || (this._onMove = y(this._onMoveEnd, this.options.updateInterval, this)), t.move = this._onMove), this._zoomAnimated && (t.zoomanim = this._animateZoom), t;
        },
        // @section Extension methods
        // Layers extending `GridLayer` shall reimplement the following method.
        // @method createTile(coords: Object, done?: Function): HTMLElement
        // Called only internally, must be overridden by classes extending `GridLayer`.
        // Returns the `HTMLElement` corresponding to the given `coords`. If the `done` callback
        // is specified, it must be called when the tile has finished loading and drawing.
        createTile: function() {
          return document.createElement("div");
        },
        // @section
        // @method getTileSize: Point
        // Normalizes the [tileSize option](#gridlayer-tilesize) into a point. Used by the `createTile()` method.
        getTileSize: function() {
          var t = this.options.tileSize;
          return t instanceof k ? t : new k(t, t);
        },
        _updateZIndex: function() {
          this._container && this.options.zIndex !== void 0 && this.options.zIndex !== null && (this._container.style.zIndex = this.options.zIndex);
        },
        _setAutoZIndex: function(t) {
          for (var e = this.getPane().children, i = -t(-1 / 0, 1 / 0), o = 0, r = e.length, h; o < r; o++)
            h = e[o].style.zIndex, e[o] !== this._container && h && (i = t(i, +h));
          isFinite(i) && (this.options.zIndex = i + t(-1, 1), this._updateZIndex());
        },
        _updateOpacity: function() {
          if (this._map && !P.ielt9) {
            ot(this._container, this.options.opacity);
            var t = +/* @__PURE__ */ new Date(), e = !1, i = !1;
            for (var o in this._tiles) {
              var r = this._tiles[o];
              if (!(!r.current || !r.loaded)) {
                var h = Math.min(1, (t - r.loaded) / 200);
                ot(r.el, h), h < 1 ? e = !0 : (r.active ? i = !0 : this._onOpaqueTile(r), r.active = !0);
              }
            }
            i && !this._noPrune && this._pruneTiles(), e && (nt(this._fadeFrame), this._fadeFrame = J(this._updateOpacity, this));
          }
        },
        _onOpaqueTile: w,
        _initContainer: function() {
          this._container || (this._container = I("div", "leaflet-layer " + (this.options.className || "")), this._updateZIndex(), this.options.opacity < 1 && this._updateOpacity(), this.getPane().appendChild(this._container));
        },
        _updateLevels: function() {
          var t = this._tileZoom, e = this.options.maxZoom;
          if (t !== void 0) {
            for (var i in this._levels)
              i = Number(i), this._levels[i].el.children.length || i === t ? (this._levels[i].el.style.zIndex = e - Math.abs(t - i), this._onUpdateLevel(i)) : (j(this._levels[i].el), this._removeTilesAtZoom(i), this._onRemoveLevel(i), delete this._levels[i]);
            var o = this._levels[t], r = this._map;
            return o || (o = this._levels[t] = {}, o.el = I("div", "leaflet-tile-container leaflet-zoom-animated", this._container), o.el.style.zIndex = e, o.origin = r.project(r.unproject(r.getPixelOrigin()), t).round(), o.zoom = t, this._setZoomTransform(o, r.getCenter(), r.getZoom()), w(o.el.offsetWidth), this._onCreateLevel(o)), this._level = o, o;
          }
        },
        _onUpdateLevel: w,
        _onRemoveLevel: w,
        _onCreateLevel: w,
        _pruneTiles: function() {
          if (this._map) {
            var t, e, i = this._map.getZoom();
            if (i > this.options.maxZoom || i < this.options.minZoom) {
              this._removeAllTiles();
              return;
            }
            for (t in this._tiles)
              e = this._tiles[t], e.retain = e.current;
            for (t in this._tiles)
              if (e = this._tiles[t], e.current && !e.active) {
                var o = e.coords;
                this._retainParent(o.x, o.y, o.z, o.z - 5) || this._retainChildren(o.x, o.y, o.z, o.z + 2);
              }
            for (t in this._tiles)
              this._tiles[t].retain || this._removeTile(t);
          }
        },
        _removeTilesAtZoom: function(t) {
          for (var e in this._tiles)
            this._tiles[e].coords.z === t && this._removeTile(e);
        },
        _removeAllTiles: function() {
          for (var t in this._tiles)
            this._removeTile(t);
        },
        _invalidateAll: function() {
          for (var t in this._levels)
            j(this._levels[t].el), this._onRemoveLevel(Number(t)), delete this._levels[t];
          this._removeAllTiles(), this._tileZoom = void 0;
        },
        _retainParent: function(t, e, i, o) {
          var r = Math.floor(t / 2), h = Math.floor(e / 2), d = i - 1, p = new k(+r, +h);
          p.z = +d;
          var m = this._tileCoordsToKey(p), v = this._tiles[m];
          return v && v.active ? (v.retain = !0, !0) : (v && v.loaded && (v.retain = !0), d > o ? this._retainParent(r, h, d, o) : !1);
        },
        _retainChildren: function(t, e, i, o) {
          for (var r = 2 * t; r < 2 * t + 2; r++)
            for (var h = 2 * e; h < 2 * e + 2; h++) {
              var d = new k(r, h);
              d.z = i + 1;
              var p = this._tileCoordsToKey(d), m = this._tiles[p];
              if (m && m.active) {
                m.retain = !0;
                continue;
              } else m && m.loaded && (m.retain = !0);
              i + 1 < o && this._retainChildren(r, h, i + 1, o);
            }
        },
        _resetView: function(t) {
          var e = t && (t.pinch || t.flyTo);
          this._setView(this._map.getCenter(), this._map.getZoom(), e, e);
        },
        _animateZoom: function(t) {
          this._setView(t.center, t.zoom, !0, t.noUpdate);
        },
        _clampZoom: function(t) {
          var e = this.options;
          return e.minNativeZoom !== void 0 && t < e.minNativeZoom ? e.minNativeZoom : e.maxNativeZoom !== void 0 && e.maxNativeZoom < t ? e.maxNativeZoom : t;
        },
        _setView: function(t, e, i, o) {
          var r = Math.round(e);
          this.options.maxZoom !== void 0 && r > this.options.maxZoom || this.options.minZoom !== void 0 && r < this.options.minZoom ? r = void 0 : r = this._clampZoom(r);
          var h = this.options.updateWhenZooming && r !== this._tileZoom;
          (!o || h) && (this._tileZoom = r, this._abortLoading && this._abortLoading(), this._updateLevels(), this._resetGrid(), r !== void 0 && this._update(t), i || this._pruneTiles(), this._noPrune = !!i), this._setZoomTransforms(t, e);
        },
        _setZoomTransforms: function(t, e) {
          for (var i in this._levels)
            this._setZoomTransform(this._levels[i], t, e);
        },
        _setZoomTransform: function(t, e, i) {
          var o = this._map.getZoomScale(i, t.zoom), r = t.origin.multiplyBy(o).subtract(this._map._getNewPixelOrigin(e, i)).round();
          P.any3d ? kt(t.el, r, o) : V(t.el, r);
        },
        _resetGrid: function() {
          var t = this._map, e = t.options.crs, i = this._tileSize = this.getTileSize(), o = this._tileZoom, r = this._map.getPixelWorldBounds(this._tileZoom);
          r && (this._globalTileRange = this._pxBoundsToTileRange(r)), this._wrapX = e.wrapLng && !this.options.noWrap && [
            Math.floor(t.project([0, e.wrapLng[0]], o).x / i.x),
            Math.ceil(t.project([0, e.wrapLng[1]], o).x / i.y)
          ], this._wrapY = e.wrapLat && !this.options.noWrap && [
            Math.floor(t.project([e.wrapLat[0], 0], o).y / i.x),
            Math.ceil(t.project([e.wrapLat[1], 0], o).y / i.y)
          ];
        },
        _onMoveEnd: function() {
          !this._map || this._map._animatingZoom || this._update();
        },
        _getTiledPixelBounds: function(t) {
          var e = this._map, i = e._animatingZoom ? Math.max(e._animateToZoom, e.getZoom()) : e.getZoom(), o = e.getZoomScale(i, this._tileZoom), r = e.project(t, this._tileZoom).floor(), h = e.getSize().divideBy(o * 2);
          return new F(r.subtract(h), r.add(h));
        },
        // Private method to load tiles in the grid's active zoom level according to map bounds
        _update: function(t) {
          var e = this._map;
          if (e) {
            var i = this._clampZoom(e.getZoom());
            if (t === void 0 && (t = e.getCenter()), this._tileZoom !== void 0) {
              var o = this._getTiledPixelBounds(t), r = this._pxBoundsToTileRange(o), h = r.getCenter(), d = [], p = this.options.keepBuffer, m = new F(
                r.getBottomLeft().subtract([p, -p]),
                r.getTopRight().add([p, -p])
              );
              if (!(isFinite(r.min.x) && isFinite(r.min.y) && isFinite(r.max.x) && isFinite(r.max.y)))
                throw new Error("Attempted to load an infinite number of tiles");
              for (var v in this._tiles) {
                var b = this._tiles[v].coords;
                (b.z !== this._tileZoom || !m.contains(new k(b.x, b.y))) && (this._tiles[v].current = !1);
              }
              if (Math.abs(i - this._tileZoom) > 1) {
                this._setView(t, i);
                return;
              }
              for (var T = r.min.y; T <= r.max.y; T++)
                for (var C = r.min.x; C <= r.max.x; C++) {
                  var Y = new k(C, T);
                  if (Y.z = this._tileZoom, !!this._isValidTile(Y)) {
                    var G = this._tiles[this._tileCoordsToKey(Y)];
                    G ? G.current = !0 : d.push(Y);
                  }
                }
              if (d.sort(function(tt, qt) {
                return tt.distanceTo(h) - qt.distanceTo(h);
              }), d.length !== 0) {
                this._loading || (this._loading = !0, this.fire("loading"));
                var rt = document.createDocumentFragment();
                for (C = 0; C < d.length; C++)
                  this._addTile(d[C], rt);
                this._level.el.appendChild(rt);
              }
            }
          }
        },
        _isValidTile: function(t) {
          var e = this._map.options.crs;
          if (!e.infinite) {
            var i = this._globalTileRange;
            if (!e.wrapLng && (t.x < i.min.x || t.x > i.max.x) || !e.wrapLat && (t.y < i.min.y || t.y > i.max.y))
              return !1;
          }
          if (!this.options.bounds)
            return !0;
          var o = this._tileCoordsToBounds(t);
          return W(this.options.bounds).overlaps(o);
        },
        _keyToBounds: function(t) {
          return this._tileCoordsToBounds(this._keyToTileCoords(t));
        },
        _tileCoordsToNwSe: function(t) {
          var e = this._map, i = this.getTileSize(), o = t.scaleBy(i), r = o.add(i), h = e.unproject(o, t.z), d = e.unproject(r, t.z);
          return [h, d];
        },
        // converts tile coordinates to its geographical bounds
        _tileCoordsToBounds: function(t) {
          var e = this._tileCoordsToNwSe(t), i = new Q(e[0], e[1]);
          return this.options.noWrap || (i = this._map.wrapLatLngBounds(i)), i;
        },
        // converts tile coordinates to key for the tile cache
        _tileCoordsToKey: function(t) {
          return t.x + ":" + t.y + ":" + t.z;
        },
        // converts tile cache key to coordinates
        _keyToTileCoords: function(t) {
          var e = t.split(":"), i = new k(+e[0], +e[1]);
          return i.z = +e[2], i;
        },
        _removeTile: function(t) {
          var e = this._tiles[t];
          e && (j(e.el), delete this._tiles[t], this.fire("tileunload", {
            tile: e.el,
            coords: this._keyToTileCoords(t)
          }));
        },
        _initTile: function(t) {
          E(t, "leaflet-tile");
          var e = this.getTileSize();
          t.style.width = e.x + "px", t.style.height = e.y + "px", t.onselectstart = w, t.onmousemove = w, P.ielt9 && this.options.opacity < 1 && ot(t, this.options.opacity);
        },
        _addTile: function(t, e) {
          var i = this._getTilePos(t), o = this._tileCoordsToKey(t), r = this.createTile(this._wrapCoords(t), f(this._tileReady, this, t));
          this._initTile(r), this.createTile.length < 2 && J(f(this._tileReady, this, t, null, r)), V(r, i), this._tiles[o] = {
            el: r,
            coords: t,
            current: !0
          }, e.appendChild(r), this.fire("tileloadstart", {
            tile: r,
            coords: t
          });
        },
        _tileReady: function(t, e, i) {
          e && this.fire("tileerror", {
            error: e,
            tile: i,
            coords: t
          });
          var o = this._tileCoordsToKey(t);
          i = this._tiles[o], i && (i.loaded = +/* @__PURE__ */ new Date(), this._map._fadeAnimated ? (ot(i.el, 0), nt(this._fadeFrame), this._fadeFrame = J(this._updateOpacity, this)) : (i.active = !0, this._pruneTiles()), e || (E(i.el, "leaflet-tile-loaded"), this.fire("tileload", {
            tile: i.el,
            coords: t
          })), this._noTilesToLoad() && (this._loading = !1, this.fire("load"), P.ielt9 || !this._map._fadeAnimated ? J(this._pruneTiles, this) : setTimeout(f(this._pruneTiles, this), 250)));
        },
        _getTilePos: function(t) {
          return t.scaleBy(this.getTileSize()).subtract(this._level.origin);
        },
        _wrapCoords: function(t) {
          var e = new k(
            this._wrapX ? x(t.x, this._wrapX) : t.x,
            this._wrapY ? x(t.y, this._wrapY) : t.y
          );
          return e.z = t.z, e;
        },
        _pxBoundsToTileRange: function(t) {
          var e = this.getTileSize();
          return new F(
            t.min.unscaleBy(e).floor(),
            t.max.unscaleBy(e).ceil().subtract([1, 1])
          );
        },
        _noTilesToLoad: function() {
          for (var t in this._tiles)
            if (!this._tiles[t].loaded)
              return !1;
          return !0;
        }
      });
      function Sr(t) {
        return new de(t);
      }
      var Vt = de.extend({
        // @section
        // @aka TileLayer options
        options: {
          // @option minZoom: Number = 0
          // The minimum zoom level down to which this layer will be displayed (inclusive).
          minZoom: 0,
          // @option maxZoom: Number = 18
          // The maximum zoom level up to which this layer will be displayed (inclusive).
          maxZoom: 18,
          // @option subdomains: String|String[] = 'abc'
          // Subdomains of the tile service. Can be passed in the form of one string (where each letter is a subdomain name) or an array of strings.
          subdomains: "abc",
          // @option errorTileUrl: String = ''
          // URL to the tile image to show in place of the tile that failed to load.
          errorTileUrl: "",
          // @option zoomOffset: Number = 0
          // The zoom number used in tile URLs will be offset with this value.
          zoomOffset: 0,
          // @option tms: Boolean = false
          // If `true`, inverses Y axis numbering for tiles (turn this on for [TMS](https://en.wikipedia.org/wiki/Tile_Map_Service) services).
          tms: !1,
          // @option zoomReverse: Boolean = false
          // If set to true, the zoom number used in tile URLs will be reversed (`maxZoom - zoom` instead of `zoom`)
          zoomReverse: !1,
          // @option detectRetina: Boolean = false
          // If `true` and user is on a retina display, it will request four tiles of half the specified size and a bigger zoom level in place of one to utilize the high resolution.
          detectRetina: !1,
          // @option crossOrigin: Boolean|String = false
          // Whether the crossOrigin attribute will be added to the tiles.
          // If a String is provided, all tiles will have their crossOrigin attribute set to the String provided. This is needed if you want to access tile pixel data.
          // Refer to [CORS Settings](https://developer.mozilla.org/en-US/docs/Web/HTML/CORS_settings_attributes) for valid String values.
          crossOrigin: !1,
          // @option referrerPolicy: Boolean|String = false
          // Whether the referrerPolicy attribute will be added to the tiles.
          // If a String is provided, all tiles will have their referrerPolicy attribute set to the String provided.
          // This may be needed if your map's rendering context has a strict default but your tile provider expects a valid referrer
          // (e.g. to validate an API token).
          // Refer to [HTMLImageElement.referrerPolicy](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/referrerPolicy) for valid String values.
          referrerPolicy: !1
        },
        initialize: function(t, e) {
          this._url = t, e = D(this, e), e.detectRetina && P.retina && e.maxZoom > 0 ? (e.tileSize = Math.floor(e.tileSize / 2), e.zoomReverse ? (e.zoomOffset--, e.minZoom = Math.min(e.maxZoom, e.minZoom + 1)) : (e.zoomOffset++, e.maxZoom = Math.max(e.minZoom, e.maxZoom - 1)), e.minZoom = Math.max(0, e.minZoom)) : e.zoomReverse ? e.minZoom = Math.min(e.maxZoom, e.minZoom) : e.maxZoom = Math.max(e.minZoom, e.maxZoom), typeof e.subdomains == "string" && (e.subdomains = e.subdomains.split("")), this.on("tileunload", this._onTileRemove);
        },
        // @method setUrl(url: String, noRedraw?: Boolean): this
        // Updates the layer's URL template and redraws it (unless `noRedraw` is set to `true`).
        // If the URL does not change, the layer will not be redrawn unless
        // the noRedraw parameter is set to false.
        setUrl: function(t, e) {
          return this._url === t && e === void 0 && (e = !0), this._url = t, e || this.redraw(), this;
        },
        // @method createTile(coords: Object, done?: Function): HTMLElement
        // Called only internally, overrides GridLayer's [`createTile()`](#gridlayer-createtile)
        // to return an `<img>` HTML element with the appropriate image URL given `coords`. The `done`
        // callback is called when the tile has been loaded.
        createTile: function(t, e) {
          var i = document.createElement("img");
          return A(i, "load", f(this._tileOnLoad, this, e, i)), A(i, "error", f(this._tileOnError, this, e, i)), (this.options.crossOrigin || this.options.crossOrigin === "") && (i.crossOrigin = this.options.crossOrigin === !0 ? "" : this.options.crossOrigin), typeof this.options.referrerPolicy == "string" && (i.referrerPolicy = this.options.referrerPolicy), i.alt = "", i.src = this.getTileUrl(t), i;
        },
        // @section Extension methods
        // @uninheritable
        // Layers extending `TileLayer` might reimplement the following method.
        // @method getTileUrl(coords: Object): String
        // Called only internally, returns the URL for a tile given its coordinates.
        // Classes extending `TileLayer` can override this function to provide custom tile URL naming schemes.
        getTileUrl: function(t) {
          var e = {
            r: P.retina ? "@2x" : "",
            s: this._getSubdomain(t),
            x: t.x,
            y: t.y,
            z: this._getZoomForUrl()
          };
          if (this._map && !this._map.options.crs.infinite) {
            var i = this._globalTileRange.max.y - t.y;
            this.options.tms && (e.y = i), e["-y"] = i;
          }
          return rn(this._url, l(e, this.options));
        },
        _tileOnLoad: function(t, e) {
          P.ielt9 ? setTimeout(f(t, this, null, e), 0) : t(null, e);
        },
        _tileOnError: function(t, e, i) {
          var o = this.options.errorTileUrl;
          o && e.getAttribute("src") !== o && (e.src = o), t(i, e);
        },
        _onTileRemove: function(t) {
          t.tile.onload = null;
        },
        _getZoomForUrl: function() {
          var t = this._tileZoom, e = this.options.maxZoom, i = this.options.zoomReverse, o = this.options.zoomOffset;
          return i && (t = e - t), t + o;
        },
        _getSubdomain: function(t) {
          var e = Math.abs(t.x + t.y) % this.options.subdomains.length;
          return this.options.subdomains[e];
        },
        // stops loading all tiles in the background layer
        _abortLoading: function() {
          var t, e;
          for (t in this._tiles)
            if (this._tiles[t].coords.z !== this._tileZoom && (e = this._tiles[t].el, e.onload = w, e.onerror = w, !e.complete)) {
              e.src = Te;
              var i = this._tiles[t].coords;
              j(e), delete this._tiles[t], this.fire("tileabort", {
                tile: e,
                coords: i
              });
            }
        },
        _removeTile: function(t) {
          var e = this._tiles[t];
          if (e)
            return e.el.setAttribute("src", Te), de.prototype._removeTile.call(this, t);
        },
        _tileReady: function(t, e, i) {
          if (!(!this._map || i && i.getAttribute("src") === Te))
            return de.prototype._tileReady.call(this, t, e, i);
        }
      });
      function so(t, e) {
        return new Vt(t, e);
      }
      var ro = Vt.extend({
        // @section
        // @aka TileLayer.WMS options
        // If any custom options not documented here are used, they will be sent to the
        // WMS server as extra parameters in each request URL. This can be useful for
        // [non-standard vendor WMS parameters](https://docs.geoserver.org/stable/en/user/services/wms/vendor.html).
        defaultWmsParams: {
          service: "WMS",
          request: "GetMap",
          // @option layers: String = ''
          // **(required)** Comma-separated list of WMS layers to show.
          layers: "",
          // @option styles: String = ''
          // Comma-separated list of WMS styles.
          styles: "",
          // @option format: String = 'image/jpeg'
          // WMS image format (use `'image/png'` for layers with transparency).
          format: "image/jpeg",
          // @option transparent: Boolean = false
          // If `true`, the WMS service will return images with transparency.
          transparent: !1,
          // @option version: String = '1.1.1'
          // Version of the WMS service to use
          version: "1.1.1"
        },
        options: {
          // @option crs: CRS = null
          // Coordinate Reference System to use for the WMS requests, defaults to
          // map CRS. Don't change this if you're not sure what it means.
          crs: null,
          // @option uppercase: Boolean = false
          // If `true`, WMS request parameter keys will be uppercase.
          uppercase: !1
        },
        initialize: function(t, e) {
          this._url = t;
          var i = l({}, this.defaultWmsParams);
          for (var o in e)
            o in this.options || (i[o] = e[o]);
          e = D(this, e);
          var r = e.detectRetina && P.retina ? 2 : 1, h = this.getTileSize();
          i.width = h.x * r, i.height = h.y * r, this.wmsParams = i;
        },
        onAdd: function(t) {
          this._crs = this.options.crs || t.options.crs, this._wmsVersion = parseFloat(this.wmsParams.version);
          var e = this._wmsVersion >= 1.3 ? "crs" : "srs";
          this.wmsParams[e] = this._crs.code, Vt.prototype.onAdd.call(this, t);
        },
        getTileUrl: function(t) {
          var e = this._tileCoordsToNwSe(t), i = this._crs, o = X(i.project(e[0]), i.project(e[1])), r = o.min, h = o.max, d = (this._wmsVersion >= 1.3 && this._crs === Xn ? [r.y, r.x, h.y, h.x] : [r.x, r.y, h.x, h.y]).join(","), p = Vt.prototype.getTileUrl.call(this, t);
          return p + Qt(this.wmsParams, p, this.options.uppercase) + (this.options.uppercase ? "&BBOX=" : "&bbox=") + d;
        },
        // @method setParams(params: Object, noRedraw?: Boolean): this
        // Merges an object with the new parameters and re-requests tiles on the current screen (unless `noRedraw` was set to true).
        setParams: function(t, e) {
          return l(this.wmsParams, t), e || this.redraw(), this;
        }
      });
      function kr(t, e) {
        return new ro(t, e);
      }
      Vt.WMS = ro, so.wms = kr;
      var bt = ht.extend({
        // @section
        // @aka Renderer options
        options: {
          // @option padding: Number = 0.1
          // How much to extend the clip area around the map view (relative to its size)
          // e.g. 0.1 would be 10% of map view in each direction
          padding: 0.1
        },
        initialize: function(t) {
          D(this, t), _(this), this._layers = this._layers || {};
        },
        onAdd: function() {
          this._container || (this._initContainer(), E(this._container, "leaflet-zoom-animated")), this.getPane().appendChild(this._container), this._update(), this.on("update", this._updatePaths, this);
        },
        onRemove: function() {
          this.off("update", this._updatePaths, this), this._destroyContainer();
        },
        getEvents: function() {
          var t = {
            viewreset: this._reset,
            zoom: this._onZoom,
            moveend: this._update,
            zoomend: this._onZoomEnd
          };
          return this._zoomAnimated && (t.zoomanim = this._onAnimZoom), t;
        },
        _onAnimZoom: function(t) {
          this._updateTransform(t.center, t.zoom);
        },
        _onZoom: function() {
          this._updateTransform(this._map.getCenter(), this._map.getZoom());
        },
        _updateTransform: function(t, e) {
          var i = this._map.getZoomScale(e, this._zoom), o = this._map.getSize().multiplyBy(0.5 + this.options.padding), r = this._map.project(this._center, e), h = o.multiplyBy(-i).add(r).subtract(this._map._getNewPixelOrigin(t, e));
          P.any3d ? kt(this._container, h, i) : V(this._container, h);
        },
        _reset: function() {
          this._update(), this._updateTransform(this._center, this._zoom);
          for (var t in this._layers)
            this._layers[t]._reset();
        },
        _onZoomEnd: function() {
          for (var t in this._layers)
            this._layers[t]._project();
        },
        _updatePaths: function() {
          for (var t in this._layers)
            this._layers[t]._update();
        },
        _update: function() {
          var t = this.options.padding, e = this._map.getSize(), i = this._map.containerPointToLayerPoint(e.multiplyBy(-t)).round();
          this._bounds = new F(i, i.add(e.multiplyBy(1 + t * 2)).round()), this._center = this._map.getCenter(), this._zoom = this._map.getZoom();
        }
      }), ao = bt.extend({
        // @section
        // @aka Canvas options
        options: {
          // @option tolerance: Number = 0
          // How much to extend the click tolerance around a path/object on the map.
          tolerance: 0
        },
        getEvents: function() {
          var t = bt.prototype.getEvents.call(this);
          return t.viewprereset = this._onViewPreReset, t;
        },
        _onViewPreReset: function() {
          this._postponeUpdatePaths = !0;
        },
        onAdd: function() {
          bt.prototype.onAdd.call(this), this._draw();
        },
        _initContainer: function() {
          var t = this._container = document.createElement("canvas");
          A(t, "mousemove", this._onMouseMove, this), A(t, "click dblclick mousedown mouseup contextmenu", this._onClick, this), A(t, "mouseout", this._handleMouseOut, this), t._leaflet_disable_events = !0, this._ctx = t.getContext("2d");
        },
        _destroyContainer: function() {
          nt(this._redrawRequest), delete this._ctx, j(this._container), N(this._container), delete this._container;
        },
        _updatePaths: function() {
          if (!this._postponeUpdatePaths) {
            var t;
            this._redrawBounds = null;
            for (var e in this._layers)
              t = this._layers[e], t._update();
            this._redraw();
          }
        },
        _update: function() {
          if (!(this._map._animatingZoom && this._bounds)) {
            bt.prototype._update.call(this);
            var t = this._bounds, e = this._container, i = t.getSize(), o = P.retina ? 2 : 1;
            V(e, t.min), e.width = o * i.x, e.height = o * i.y, e.style.width = i.x + "px", e.style.height = i.y + "px", P.retina && this._ctx.scale(2, 2), this._ctx.translate(-t.min.x, -t.min.y), this.fire("update");
          }
        },
        _reset: function() {
          bt.prototype._reset.call(this), this._postponeUpdatePaths && (this._postponeUpdatePaths = !1, this._updatePaths());
        },
        _initPath: function(t) {
          this._updateDashArray(t), this._layers[_(t)] = t;
          var e = t._order = {
            layer: t,
            prev: this._drawLast,
            next: null
          };
          this._drawLast && (this._drawLast.next = e), this._drawLast = e, this._drawFirst = this._drawFirst || this._drawLast;
        },
        _addPath: function(t) {
          this._requestRedraw(t);
        },
        _removePath: function(t) {
          var e = t._order, i = e.next, o = e.prev;
          i ? i.prev = o : this._drawLast = o, o ? o.next = i : this._drawFirst = i, delete t._order, delete this._layers[_(t)], this._requestRedraw(t);
        },
        _updatePath: function(t) {
          this._extendRedrawBounds(t), t._project(), t._update(), this._requestRedraw(t);
        },
        _updateStyle: function(t) {
          this._updateDashArray(t), this._requestRedraw(t);
        },
        _updateDashArray: function(t) {
          if (typeof t.options.dashArray == "string") {
            var e = t.options.dashArray.split(/[, ]+/), i = [], o, r;
            for (r = 0; r < e.length; r++) {
              if (o = Number(e[r]), isNaN(o))
                return;
              i.push(o);
            }
            t.options._dashArray = i;
          } else
            t.options._dashArray = t.options.dashArray;
        },
        _requestRedraw: function(t) {
          this._map && (this._extendRedrawBounds(t), this._redrawRequest = this._redrawRequest || J(this._redraw, this));
        },
        _extendRedrawBounds: function(t) {
          if (t._pxBounds) {
            var e = (t.options.weight || 0) + 1;
            this._redrawBounds = this._redrawBounds || new F(), this._redrawBounds.extend(t._pxBounds.min.subtract([e, e])), this._redrawBounds.extend(t._pxBounds.max.add([e, e]));
          }
        },
        _redraw: function() {
          this._redrawRequest = null, this._redrawBounds && (this._redrawBounds.min._floor(), this._redrawBounds.max._ceil()), this._clear(), this._draw(), this._redrawBounds = null;
        },
        _clear: function() {
          var t = this._redrawBounds;
          if (t) {
            var e = t.getSize();
            this._ctx.clearRect(t.min.x, t.min.y, e.x, e.y);
          } else
            this._ctx.save(), this._ctx.setTransform(1, 0, 0, 1, 0, 0), this._ctx.clearRect(0, 0, this._container.width, this._container.height), this._ctx.restore();
        },
        _draw: function() {
          var t, e = this._redrawBounds;
          if (this._ctx.save(), e) {
            var i = e.getSize();
            this._ctx.beginPath(), this._ctx.rect(e.min.x, e.min.y, i.x, i.y), this._ctx.clip();
          }
          this._drawing = !0;
          for (var o = this._drawFirst; o; o = o.next)
            t = o.layer, (!e || t._pxBounds && t._pxBounds.intersects(e)) && t._updatePath();
          this._drawing = !1, this._ctx.restore();
        },
        _updatePoly: function(t, e) {
          if (this._drawing) {
            var i, o, r, h, d = t._parts, p = d.length, m = this._ctx;
            if (p) {
              for (m.beginPath(), i = 0; i < p; i++) {
                for (o = 0, r = d[i].length; o < r; o++)
                  h = d[i][o], m[o ? "lineTo" : "moveTo"](h.x, h.y);
                e && m.closePath();
              }
              this._fillStroke(m, t);
            }
          }
        },
        _updateCircle: function(t) {
          if (!(!this._drawing || t._empty())) {
            var e = t._point, i = this._ctx, o = Math.max(Math.round(t._radius), 1), r = (Math.max(Math.round(t._radiusY), 1) || o) / o;
            r !== 1 && (i.save(), i.scale(1, r)), i.beginPath(), i.arc(e.x, e.y / r, o, 0, Math.PI * 2, !1), r !== 1 && i.restore(), this._fillStroke(i, t);
          }
        },
        _fillStroke: function(t, e) {
          var i = e.options;
          i.fill && (t.globalAlpha = i.fillOpacity, t.fillStyle = i.fillColor || i.color, t.fill(i.fillRule || "evenodd")), i.stroke && i.weight !== 0 && (t.setLineDash && t.setLineDash(e.options && e.options._dashArray || []), t.globalAlpha = i.opacity, t.lineWidth = i.weight, t.strokeStyle = i.color, t.lineCap = i.lineCap, t.lineJoin = i.lineJoin, t.stroke());
        },
        // Canvas obviously doesn't have mouse events for individual drawn objects,
        // so we emulate that by calculating what's under the mouse on mousemove/click manually
        _onClick: function(t) {
          for (var e = this._map.mouseEventToLayerPoint(t), i, o, r = this._drawFirst; r; r = r.next)
            i = r.layer, i.options.interactive && i._containsPoint(e) && (!(t.type === "click" || t.type === "preclick") || !this._map._draggableMoved(i)) && (o = i);
          this._fireEvent(o ? [o] : !1, t);
        },
        _onMouseMove: function(t) {
          if (!(!this._map || this._map.dragging.moving() || this._map._animatingZoom)) {
            var e = this._map.mouseEventToLayerPoint(t);
            this._handleMouseHover(t, e);
          }
        },
        _handleMouseOut: function(t) {
          var e = this._hoveredLayer;
          e && (U(this._container, "leaflet-interactive"), this._fireEvent([e], t, "mouseout"), this._hoveredLayer = null, this._mouseHoverThrottled = !1);
        },
        _handleMouseHover: function(t, e) {
          if (!this._mouseHoverThrottled) {
            for (var i, o, r = this._drawFirst; r; r = r.next)
              i = r.layer, i.options.interactive && i._containsPoint(e) && (o = i);
            o !== this._hoveredLayer && (this._handleMouseOut(t), o && (E(this._container, "leaflet-interactive"), this._fireEvent([o], t, "mouseover"), this._hoveredLayer = o)), this._fireEvent(this._hoveredLayer ? [this._hoveredLayer] : !1, t), this._mouseHoverThrottled = !0, setTimeout(f(function() {
              this._mouseHoverThrottled = !1;
            }, this), 32);
          }
        },
        _fireEvent: function(t, e, i) {
          this._map._fireDOMEvent(e, i || e.type, t);
        },
        _bringToFront: function(t) {
          var e = t._order;
          if (e) {
            var i = e.next, o = e.prev;
            if (i)
              i.prev = o;
            else
              return;
            o ? o.next = i : i && (this._drawFirst = i), e.prev = this._drawLast, this._drawLast.next = e, e.next = null, this._drawLast = e, this._requestRedraw(t);
          }
        },
        _bringToBack: function(t) {
          var e = t._order;
          if (e) {
            var i = e.next, o = e.prev;
            if (o)
              o.next = i;
            else
              return;
            i ? i.prev = o : o && (this._drawLast = o), e.prev = null, e.next = this._drawFirst, this._drawFirst.prev = e, this._drawFirst = e, this._requestRedraw(t);
          }
        }
      });
      function lo(t) {
        return P.canvas ? new ao(t) : null;
      }
      var fe = (function() {
        try {
          return document.namespaces.add("lvml", "urn:schemas-microsoft-com:vml"), function(t) {
            return document.createElement("<lvml:" + t + ' class="lvml">');
          };
        } catch {
        }
        return function(t) {
          return document.createElement("<" + t + ' xmlns="urn:schemas-microsoft.com:vml" class="lvml">');
        };
      })(), Ar = {
        _initContainer: function() {
          this._container = I("div", "leaflet-vml-container");
        },
        _update: function() {
          this._map._animatingZoom || (bt.prototype._update.call(this), this.fire("update"));
        },
        _initPath: function(t) {
          var e = t._container = fe("shape");
          E(e, "leaflet-vml-shape " + (this.options.className || "")), e.coordsize = "1 1", t._path = fe("path"), e.appendChild(t._path), this._updateStyle(t), this._layers[_(t)] = t;
        },
        _addPath: function(t) {
          var e = t._container;
          this._container.appendChild(e), t.options.interactive && t.addInteractiveTarget(e);
        },
        _removePath: function(t) {
          var e = t._container;
          j(e), t.removeInteractiveTarget(e), delete this._layers[_(t)];
        },
        _updateStyle: function(t) {
          var e = t._stroke, i = t._fill, o = t.options, r = t._container;
          r.stroked = !!o.stroke, r.filled = !!o.fill, o.stroke ? (e || (e = t._stroke = fe("stroke")), r.appendChild(e), e.weight = o.weight + "px", e.color = o.color, e.opacity = o.opacity, o.dashArray ? e.dashStyle = at(o.dashArray) ? o.dashArray.join(" ") : o.dashArray.replace(/( *, *)/g, " ") : e.dashStyle = "", e.endcap = o.lineCap.replace("butt", "flat"), e.joinstyle = o.lineJoin) : e && (r.removeChild(e), t._stroke = null), o.fill ? (i || (i = t._fill = fe("fill")), r.appendChild(i), i.color = o.fillColor || o.color, i.opacity = o.fillOpacity) : i && (r.removeChild(i), t._fill = null);
        },
        _updateCircle: function(t) {
          var e = t._point.round(), i = Math.round(t._radius), o = Math.round(t._radiusY || i);
          this._setPath(t, t._empty() ? "M0 0" : "AL " + e.x + "," + e.y + " " + i + "," + o + " 0," + 65535 * 360);
        },
        _setPath: function(t, e) {
          t._path.v = e;
        },
        _bringToFront: function(t) {
          Nt(t._container);
        },
        _bringToBack: function(t) {
          Ht(t._container);
        }
      }, je = P.vml ? fe : dn, pe = bt.extend({
        _initContainer: function() {
          this._container = je("svg"), this._container.setAttribute("pointer-events", "none"), this._rootGroup = je("g"), this._container.appendChild(this._rootGroup);
        },
        _destroyContainer: function() {
          j(this._container), N(this._container), delete this._container, delete this._rootGroup, delete this._svgSize;
        },
        _update: function() {
          if (!(this._map._animatingZoom && this._bounds)) {
            bt.prototype._update.call(this);
            var t = this._bounds, e = t.getSize(), i = this._container;
            (!this._svgSize || !this._svgSize.equals(e)) && (this._svgSize = e, i.setAttribute("width", e.x), i.setAttribute("height", e.y)), V(i, t.min), i.setAttribute("viewBox", [t.min.x, t.min.y, e.x, e.y].join(" ")), this.fire("update");
          }
        },
        // methods below are called by vector layers implementations
        _initPath: function(t) {
          var e = t._path = je("path");
          t.options.className && E(e, t.options.className), t.options.interactive && E(e, "leaflet-interactive"), this._updateStyle(t), this._layers[_(t)] = t;
        },
        _addPath: function(t) {
          this._rootGroup || this._initContainer(), this._rootGroup.appendChild(t._path), t.addInteractiveTarget(t._path);
        },
        _removePath: function(t) {
          j(t._path), t.removeInteractiveTarget(t._path), delete this._layers[_(t)];
        },
        _updatePath: function(t) {
          t._project(), t._update();
        },
        _updateStyle: function(t) {
          var e = t._path, i = t.options;
          e && (i.stroke ? (e.setAttribute("stroke", i.color), e.setAttribute("stroke-opacity", i.opacity), e.setAttribute("stroke-width", i.weight), e.setAttribute("stroke-linecap", i.lineCap), e.setAttribute("stroke-linejoin", i.lineJoin), i.dashArray ? e.setAttribute("stroke-dasharray", i.dashArray) : e.removeAttribute("stroke-dasharray"), i.dashOffset ? e.setAttribute("stroke-dashoffset", i.dashOffset) : e.removeAttribute("stroke-dashoffset")) : e.setAttribute("stroke", "none"), i.fill ? (e.setAttribute("fill", i.fillColor || i.color), e.setAttribute("fill-opacity", i.fillOpacity), e.setAttribute("fill-rule", i.fillRule || "evenodd")) : e.setAttribute("fill", "none"));
        },
        _updatePoly: function(t, e) {
          this._setPath(t, fn(t._parts, e));
        },
        _updateCircle: function(t) {
          var e = t._point, i = Math.max(Math.round(t._radius), 1), o = Math.max(Math.round(t._radiusY), 1) || i, r = "a" + i + "," + o + " 0 1,0 ", h = t._empty() ? "M0 0" : "M" + (e.x - i) + "," + e.y + r + i * 2 + ",0 " + r + -i * 2 + ",0 ";
          this._setPath(t, h);
        },
        _setPath: function(t, e) {
          t._path.setAttribute("d", e);
        },
        // SVG does not have the concept of zIndex so we resort to changing the DOM order of elements
        _bringToFront: function(t) {
          Nt(t._path);
        },
        _bringToBack: function(t) {
          Ht(t._path);
        }
      });
      P.vml && pe.include(Ar);
      function ho(t) {
        return P.svg || P.vml ? new pe(t) : null;
      }
      R.include({
        // @namespace Map; @method getRenderer(layer: Path): Renderer
        // Returns the instance of `Renderer` that should be used to render the given
        // `Path`. It will ensure that the `renderer` options of the map and paths
        // are respected, and that the renderers do exist on the map.
        getRenderer: function(t) {
          var e = t.options.renderer || this._getPaneRenderer(t.options.pane) || this.options.renderer || this._renderer;
          return e || (e = this._renderer = this._createRenderer()), this.hasLayer(e) || this.addLayer(e), e;
        },
        _getPaneRenderer: function(t) {
          if (t === "overlayPane" || t === void 0)
            return !1;
          var e = this._paneRenderers[t];
          return e === void 0 && (e = this._createRenderer({ pane: t }), this._paneRenderers[t] = e), e;
        },
        _createRenderer: function(t) {
          return this.options.preferCanvas && lo(t) || ho(t);
        }
      });
      var uo = Ut.extend({
        initialize: function(t, e) {
          Ut.prototype.initialize.call(this, this._boundsToLatLngs(t), e);
        },
        // @method setBounds(latLngBounds: LatLngBounds): this
        // Redraws the rectangle with the passed bounds.
        setBounds: function(t) {
          return this.setLatLngs(this._boundsToLatLngs(t));
        },
        _boundsToLatLngs: function(t) {
          return t = W(t), [
            t.getSouthWest(),
            t.getNorthWest(),
            t.getNorthEast(),
            t.getSouthEast()
          ];
        }
      });
      function Er(t, e) {
        return new uo(t, e);
      }
      pe.create = je, pe.pointsToPath = fn, yt.geometryToLayer = $e, yt.coordsToLatLng = Ii, yt.coordsToLatLngs = Ze, yt.latLngToCoords = $i, yt.latLngsToCoords = Be, yt.getFeature = Wt, yt.asFeature = De, R.mergeOptions({
        // @option boxZoom: Boolean = true
        // Whether the map can be zoomed to a rectangular area specified by
        // dragging the mouse while pressing the shift key.
        boxZoom: !0
      });
      var co = ft.extend({
        initialize: function(t) {
          this._map = t, this._container = t._container, this._pane = t._panes.overlayPane, this._resetStateTimeout = 0, t.on("unload", this._destroy, this);
        },
        addHooks: function() {
          A(this._container, "mousedown", this._onMouseDown, this);
        },
        removeHooks: function() {
          N(this._container, "mousedown", this._onMouseDown, this);
        },
        moved: function() {
          return this._moved;
        },
        _destroy: function() {
          j(this._pane), delete this._pane;
        },
        _resetState: function() {
          this._resetStateTimeout = 0, this._moved = !1;
        },
        _clearDeferredResetState: function() {
          this._resetStateTimeout !== 0 && (clearTimeout(this._resetStateTimeout), this._resetStateTimeout = 0);
        },
        _onMouseDown: function(t) {
          if (!t.shiftKey || t.which !== 1 && t.button !== 1)
            return !1;
          this._clearDeferredResetState(), this._resetState(), se(), vi(), this._startPoint = this._map.mouseEventToContainerPoint(t), A(document, {
            contextmenu: Ct,
            mousemove: this._onMouseMove,
            mouseup: this._onMouseUp,
            keydown: this._onKeyDown
          }, this);
        },
        _onMouseMove: function(t) {
          this._moved || (this._moved = !0, this._box = I("div", "leaflet-zoom-box", this._container), E(this._container, "leaflet-crosshair"), this._map.fire("boxzoomstart")), this._point = this._map.mouseEventToContainerPoint(t);
          var e = new F(this._point, this._startPoint), i = e.getSize();
          V(this._box, e.min), this._box.style.width = i.x + "px", this._box.style.height = i.y + "px";
        },
        _finish: function() {
          this._moved && (j(this._box), U(this._container, "leaflet-crosshair")), re(), yi(), N(document, {
            contextmenu: Ct,
            mousemove: this._onMouseMove,
            mouseup: this._onMouseUp,
            keydown: this._onKeyDown
          }, this);
        },
        _onMouseUp: function(t) {
          if (!(t.which !== 1 && t.button !== 1) && (this._finish(), !!this._moved)) {
            this._clearDeferredResetState(), this._resetStateTimeout = setTimeout(f(this._resetState, this), 0);
            var e = new Q(
              this._map.containerPointToLatLng(this._startPoint),
              this._map.containerPointToLatLng(this._point)
            );
            this._map.fitBounds(e).fire("boxzoomend", { boxZoomBounds: e });
          }
        },
        _onKeyDown: function(t) {
          t.keyCode === 27 && (this._finish(), this._clearDeferredResetState(), this._resetState());
        }
      });
      R.addInitHook("addHandler", "boxZoom", co), R.mergeOptions({
        // @option doubleClickZoom: Boolean|String = true
        // Whether the map can be zoomed in by double clicking on it and
        // zoomed out by double clicking while holding shift. If passed
        // `'center'`, double-click zoom will zoom to the center of the
        //  view regardless of where the mouse was.
        doubleClickZoom: !0
      });
      var fo = ft.extend({
        addHooks: function() {
          this._map.on("dblclick", this._onDoubleClick, this);
        },
        removeHooks: function() {
          this._map.off("dblclick", this._onDoubleClick, this);
        },
        _onDoubleClick: function(t) {
          var e = this._map, i = e.getZoom(), o = e.options.zoomDelta, r = t.originalEvent.shiftKey ? i - o : i + o;
          e.options.doubleClickZoom === "center" ? e.setZoom(r) : e.setZoomAround(t.containerPoint, r);
        }
      });
      R.addInitHook("addHandler", "doubleClickZoom", fo), R.mergeOptions({
        // @option dragging: Boolean = true
        // Whether the map is draggable with mouse/touch or not.
        dragging: !0,
        // @section Panning Inertia Options
        // @option inertia: Boolean = *
        // If enabled, panning of the map will have an inertia effect where
        // the map builds momentum while dragging and continues moving in
        // the same direction for some time. Feels especially nice on touch
        // devices. Enabled by default.
        inertia: !0,
        // @option inertiaDeceleration: Number = 3000
        // The rate with which the inertial movement slows down, in pixels/second².
        inertiaDeceleration: 3400,
        // px/s^2
        // @option inertiaMaxSpeed: Number = Infinity
        // Max speed of the inertial movement, in pixels/second.
        inertiaMaxSpeed: 1 / 0,
        // px/s
        // @option easeLinearity: Number = 0.2
        easeLinearity: 0.2,
        // TODO refactor, move to CRS
        // @option worldCopyJump: Boolean = false
        // With this option enabled, the map tracks when you pan to another "copy"
        // of the world and seamlessly jumps to the original one so that all overlays
        // like markers and vector layers are still visible.
        worldCopyJump: !1,
        // @option maxBoundsViscosity: Number = 0.0
        // If `maxBounds` is set, this option will control how solid the bounds
        // are when dragging the map around. The default value of `0.0` allows the
        // user to drag outside the bounds at normal speed, higher values will
        // slow down map dragging outside bounds, and `1.0` makes the bounds fully
        // solid, preventing the user from dragging outside the bounds.
        maxBoundsViscosity: 0
      });
      var po = ft.extend({
        addHooks: function() {
          if (!this._draggable) {
            var t = this._map;
            this._draggable = new Pt(t._mapPane, t._container), this._draggable.on({
              dragstart: this._onDragStart,
              drag: this._onDrag,
              dragend: this._onDragEnd
            }, this), this._draggable.on("predrag", this._onPreDragLimit, this), t.options.worldCopyJump && (this._draggable.on("predrag", this._onPreDragWrap, this), t.on("zoomend", this._onZoomEnd, this), t.whenReady(this._onZoomEnd, this));
          }
          E(this._map._container, "leaflet-grab leaflet-touch-drag"), this._draggable.enable(), this._positions = [], this._times = [];
        },
        removeHooks: function() {
          U(this._map._container, "leaflet-grab"), U(this._map._container, "leaflet-touch-drag"), this._draggable.disable();
        },
        moved: function() {
          return this._draggable && this._draggable._moved;
        },
        moving: function() {
          return this._draggable && this._draggable._moving;
        },
        _onDragStart: function() {
          var t = this._map;
          if (t._stop(), this._map.options.maxBounds && this._map.options.maxBoundsViscosity) {
            var e = W(this._map.options.maxBounds);
            this._offsetLimit = X(
              this._map.latLngToContainerPoint(e.getNorthWest()).multiplyBy(-1),
              this._map.latLngToContainerPoint(e.getSouthEast()).multiplyBy(-1).add(this._map.getSize())
            ), this._viscosity = Math.min(1, Math.max(0, this._map.options.maxBoundsViscosity));
          } else
            this._offsetLimit = null;
          t.fire("movestart").fire("dragstart"), t.options.inertia && (this._positions = [], this._times = []);
        },
        _onDrag: function(t) {
          if (this._map.options.inertia) {
            var e = this._lastTime = +/* @__PURE__ */ new Date(), i = this._lastPos = this._draggable._absPos || this._draggable._newPos;
            this._positions.push(i), this._times.push(e), this._prunePositions(e);
          }
          this._map.fire("move", t).fire("drag", t);
        },
        _prunePositions: function(t) {
          for (; this._positions.length > 1 && t - this._times[0] > 50; )
            this._positions.shift(), this._times.shift();
        },
        _onZoomEnd: function() {
          var t = this._map.getSize().divideBy(2), e = this._map.latLngToLayerPoint([0, 0]);
          this._initialWorldOffset = e.subtract(t).x, this._worldWidth = this._map.getPixelWorldBounds().getSize().x;
        },
        _viscousLimit: function(t, e) {
          return t - (t - e) * this._viscosity;
        },
        _onPreDragLimit: function() {
          if (!(!this._viscosity || !this._offsetLimit)) {
            var t = this._draggable._newPos.subtract(this._draggable._startPos), e = this._offsetLimit;
            t.x < e.min.x && (t.x = this._viscousLimit(t.x, e.min.x)), t.y < e.min.y && (t.y = this._viscousLimit(t.y, e.min.y)), t.x > e.max.x && (t.x = this._viscousLimit(t.x, e.max.x)), t.y > e.max.y && (t.y = this._viscousLimit(t.y, e.max.y)), this._draggable._newPos = this._draggable._startPos.add(t);
          }
        },
        _onPreDragWrap: function() {
          var t = this._worldWidth, e = Math.round(t / 2), i = this._initialWorldOffset, o = this._draggable._newPos.x, r = (o - e + i) % t + e - i, h = (o + e + i) % t - e - i, d = Math.abs(r + i) < Math.abs(h + i) ? r : h;
          this._draggable._absPos = this._draggable._newPos.clone(), this._draggable._newPos.x = d;
        },
        _onDragEnd: function(t) {
          var e = this._map, i = e.options, o = !i.inertia || t.noInertia || this._times.length < 2;
          if (e.fire("dragend", t), o)
            e.fire("moveend");
          else {
            this._prunePositions(+/* @__PURE__ */ new Date());
            var r = this._lastPos.subtract(this._positions[0]), h = (this._lastTime - this._times[0]) / 1e3, d = i.easeLinearity, p = r.multiplyBy(d / h), m = p.distanceTo([0, 0]), v = Math.min(i.inertiaMaxSpeed, m), b = p.multiplyBy(v / m), T = v / (i.inertiaDeceleration * d), C = b.multiplyBy(-T / 2).round();
            !C.x && !C.y ? e.fire("moveend") : (C = e._limitOffset(C, e.options.maxBounds), J(function() {
              e.panBy(C, {
                duration: T,
                easeLinearity: d,
                noMoveStart: !0,
                animate: !0
              });
            }));
          }
        }
      });
      R.addInitHook("addHandler", "dragging", po), R.mergeOptions({
        // @option keyboard: Boolean = true
        // Makes the map focusable and allows users to navigate the map with keyboard
        // arrows and `+`/`-` keys.
        keyboard: !0,
        // @option keyboardPanDelta: Number = 80
        // Amount of pixels to pan when pressing an arrow key.
        keyboardPanDelta: 80
      });
      var mo = ft.extend({
        keyCodes: {
          left: [37],
          right: [39],
          down: [40],
          up: [38],
          zoomIn: [187, 107, 61, 171],
          zoomOut: [189, 109, 54, 173]
        },
        initialize: function(t) {
          this._map = t, this._setPanDelta(t.options.keyboardPanDelta), this._setZoomDelta(t.options.zoomDelta);
        },
        addHooks: function() {
          var t = this._map._container;
          t.tabIndex <= 0 && (t.tabIndex = "0"), A(t, {
            focus: this._onFocus,
            blur: this._onBlur,
            mousedown: this._onMouseDown
          }, this), this._map.on({
            focus: this._addHooks,
            blur: this._removeHooks
          }, this);
        },
        removeHooks: function() {
          this._removeHooks(), N(this._map._container, {
            focus: this._onFocus,
            blur: this._onBlur,
            mousedown: this._onMouseDown
          }, this), this._map.off({
            focus: this._addHooks,
            blur: this._removeHooks
          }, this);
        },
        _onMouseDown: function() {
          if (!this._focused) {
            var t = document.body, e = document.documentElement, i = t.scrollTop || e.scrollTop, o = t.scrollLeft || e.scrollLeft;
            this._map._container.focus(), window.scrollTo(o, i);
          }
        },
        _onFocus: function() {
          this._focused = !0, this._map.fire("focus");
        },
        _onBlur: function() {
          this._focused = !1, this._map.fire("blur");
        },
        _setPanDelta: function(t) {
          var e = this._panKeys = {}, i = this.keyCodes, o, r;
          for (o = 0, r = i.left.length; o < r; o++)
            e[i.left[o]] = [-1 * t, 0];
          for (o = 0, r = i.right.length; o < r; o++)
            e[i.right[o]] = [t, 0];
          for (o = 0, r = i.down.length; o < r; o++)
            e[i.down[o]] = [0, t];
          for (o = 0, r = i.up.length; o < r; o++)
            e[i.up[o]] = [0, -1 * t];
        },
        _setZoomDelta: function(t) {
          var e = this._zoomKeys = {}, i = this.keyCodes, o, r;
          for (o = 0, r = i.zoomIn.length; o < r; o++)
            e[i.zoomIn[o]] = t;
          for (o = 0, r = i.zoomOut.length; o < r; o++)
            e[i.zoomOut[o]] = -t;
        },
        _addHooks: function() {
          A(document, "keydown", this._onKeyDown, this);
        },
        _removeHooks: function() {
          N(document, "keydown", this._onKeyDown, this);
        },
        _onKeyDown: function(t) {
          if (!(t.altKey || t.ctrlKey || t.metaKey)) {
            var e = t.keyCode, i = this._map, o;
            if (e in this._panKeys) {
              if (!i._panAnim || !i._panAnim._inProgress)
                if (o = this._panKeys[e], t.shiftKey && (o = S(o).multiplyBy(3)), i.options.maxBounds && (o = i._limitOffset(S(o), i.options.maxBounds)), i.options.worldCopyJump) {
                  var r = i.wrapLatLng(i.unproject(i.project(i.getCenter()).add(o)));
                  i.panTo(r);
                } else
                  i.panBy(o);
            } else if (e in this._zoomKeys)
              i.setZoom(i.getZoom() + (t.shiftKey ? 3 : 1) * this._zoomKeys[e]);
            else if (e === 27 && i._popup && i._popup.options.closeOnEscapeKey)
              i.closePopup();
            else
              return;
            Ct(t);
          }
        }
      });
      R.addInitHook("addHandler", "keyboard", mo), R.mergeOptions({
        // @section Mouse wheel options
        // @option scrollWheelZoom: Boolean|String = true
        // Whether the map can be zoomed by using the mouse wheel. If passed `'center'`,
        // it will zoom to the center of the view regardless of where the mouse was.
        scrollWheelZoom: !0,
        // @option wheelDebounceTime: Number = 40
        // Limits the rate at which a wheel can fire (in milliseconds). By default
        // user can't zoom via wheel more often than once per 40 ms.
        wheelDebounceTime: 40,
        // @option wheelPxPerZoomLevel: Number = 60
        // How many scroll pixels (as reported by [L.DomEvent.getWheelDelta](#domevent-getwheeldelta))
        // mean a change of one full zoom level. Smaller values will make wheel-zooming
        // faster (and vice versa).
        wheelPxPerZoomLevel: 60
      });
      var _o = ft.extend({
        addHooks: function() {
          A(this._map._container, "wheel", this._onWheelScroll, this), this._delta = 0;
        },
        removeHooks: function() {
          N(this._map._container, "wheel", this._onWheelScroll, this);
        },
        _onWheelScroll: function(t) {
          var e = Dn(t), i = this._map.options.wheelDebounceTime;
          this._delta += e, this._lastMousePos = this._map.mouseEventToContainerPoint(t), this._startTime || (this._startTime = +/* @__PURE__ */ new Date());
          var o = Math.max(i - (+/* @__PURE__ */ new Date() - this._startTime), 0);
          clearTimeout(this._timer), this._timer = setTimeout(f(this._performZoom, this), o), Ct(t);
        },
        _performZoom: function() {
          var t = this._map, e = t.getZoom(), i = this._map.options.zoomSnap || 0;
          t._stop();
          var o = this._delta / (this._map.options.wheelPxPerZoomLevel * 4), r = 4 * Math.log(2 / (1 + Math.exp(-Math.abs(o)))) / Math.LN2, h = i ? Math.ceil(r / i) * i : r, d = t._limitZoom(e + (this._delta > 0 ? h : -h)) - e;
          this._delta = 0, this._startTime = null, d && (t.options.scrollWheelZoom === "center" ? t.setZoom(e + d) : t.setZoomAround(this._lastMousePos, e + d));
        }
      });
      R.addInitHook("addHandler", "scrollWheelZoom", _o);
      var Cr = 600;
      R.mergeOptions({
        // @section Touch interaction options
        // @option tapHold: Boolean
        // Enables simulation of `contextmenu` event, default is `true` for mobile Safari.
        tapHold: P.touchNative && P.safari && P.mobile,
        // @option tapTolerance: Number = 15
        // The max number of pixels a user can shift his finger during touch
        // for it to be considered a valid tap.
        tapTolerance: 15
      });
      var go = ft.extend({
        addHooks: function() {
          A(this._map._container, "touchstart", this._onDown, this);
        },
        removeHooks: function() {
          N(this._map._container, "touchstart", this._onDown, this);
        },
        _onDown: function(t) {
          if (clearTimeout(this._holdTimeout), t.touches.length === 1) {
            var e = t.touches[0];
            this._startPos = this._newPos = new k(e.clientX, e.clientY), this._holdTimeout = setTimeout(f(function() {
              this._cancel(), this._isTapValid() && (A(document, "touchend", K), A(document, "touchend touchcancel", this._cancelClickPrevent), this._simulateEvent("contextmenu", e));
            }, this), Cr), A(document, "touchend touchcancel contextmenu", this._cancel, this), A(document, "touchmove", this._onMove, this);
          }
        },
        _cancelClickPrevent: function t() {
          N(document, "touchend", K), N(document, "touchend touchcancel", t);
        },
        _cancel: function() {
          clearTimeout(this._holdTimeout), N(document, "touchend touchcancel contextmenu", this._cancel, this), N(document, "touchmove", this._onMove, this);
        },
        _onMove: function(t) {
          var e = t.touches[0];
          this._newPos = new k(e.clientX, e.clientY);
        },
        _isTapValid: function() {
          return this._newPos.distanceTo(this._startPos) <= this._map.options.tapTolerance;
        },
        _simulateEvent: function(t, e) {
          var i = new MouseEvent(t, {
            bubbles: !0,
            cancelable: !0,
            view: window,
            // detail: 1,
            screenX: e.screenX,
            screenY: e.screenY,
            clientX: e.clientX,
            clientY: e.clientY
            // button: 2,
            // buttons: 2
          });
          i._simulated = !0, e.target.dispatchEvent(i);
        }
      });
      R.addInitHook("addHandler", "tapHold", go), R.mergeOptions({
        // @section Touch interaction options
        // @option touchZoom: Boolean|String = *
        // Whether the map can be zoomed by touch-dragging with two fingers. If
        // passed `'center'`, it will zoom to the center of the view regardless of
        // where the touch events (fingers) were. Enabled for touch-capable web
        // browsers.
        touchZoom: P.touch,
        // @option bounceAtZoomLimits: Boolean = true
        // Set it to false if you don't want the map to zoom beyond min/max zoom
        // and then bounce back when pinch-zooming.
        bounceAtZoomLimits: !0
      });
      var vo = ft.extend({
        addHooks: function() {
          E(this._map._container, "leaflet-touch-zoom"), A(this._map._container, "touchstart", this._onTouchStart, this);
        },
        removeHooks: function() {
          U(this._map._container, "leaflet-touch-zoom"), N(this._map._container, "touchstart", this._onTouchStart, this);
        },
        _onTouchStart: function(t) {
          var e = this._map;
          if (!(!t.touches || t.touches.length !== 2 || e._animatingZoom || this._zooming)) {
            var i = e.mouseEventToContainerPoint(t.touches[0]), o = e.mouseEventToContainerPoint(t.touches[1]);
            this._centerPoint = e.getSize()._divideBy(2), this._startLatLng = e.containerPointToLatLng(this._centerPoint), e.options.touchZoom !== "center" && (this._pinchStartLatLng = e.containerPointToLatLng(i.add(o)._divideBy(2))), this._startDist = i.distanceTo(o), this._startZoom = e.getZoom(), this._moved = !1, this._zooming = !0, e._stop(), A(document, "touchmove", this._onTouchMove, this), A(document, "touchend touchcancel", this._onTouchEnd, this), K(t);
          }
        },
        _onTouchMove: function(t) {
          if (!(!t.touches || t.touches.length !== 2 || !this._zooming)) {
            var e = this._map, i = e.mouseEventToContainerPoint(t.touches[0]), o = e.mouseEventToContainerPoint(t.touches[1]), r = i.distanceTo(o) / this._startDist;
            if (this._zoom = e.getScaleZoom(r, this._startZoom), !e.options.bounceAtZoomLimits && (this._zoom < e.getMinZoom() && r < 1 || this._zoom > e.getMaxZoom() && r > 1) && (this._zoom = e._limitZoom(this._zoom)), e.options.touchZoom === "center") {
              if (this._center = this._startLatLng, r === 1)
                return;
            } else {
              var h = i._add(o)._divideBy(2)._subtract(this._centerPoint);
              if (r === 1 && h.x === 0 && h.y === 0)
                return;
              this._center = e.unproject(e.project(this._pinchStartLatLng, this._zoom).subtract(h), this._zoom);
            }
            this._moved || (e._moveStart(!0, !1), this._moved = !0), nt(this._animRequest);
            var d = f(e._move, e, this._center, this._zoom, { pinch: !0, round: !1 }, void 0);
            this._animRequest = J(d, this, !0), K(t);
          }
        },
        _onTouchEnd: function() {
          if (!this._moved || !this._zooming) {
            this._zooming = !1;
            return;
          }
          this._zooming = !1, nt(this._animRequest), N(document, "touchmove", this._onTouchMove, this), N(document, "touchend touchcancel", this._onTouchEnd, this), this._map.options.zoomAnimation ? this._map._animateZoom(this._center, this._map._limitZoom(this._zoom), !0, this._map.options.zoomSnap) : this._map._resetView(this._center, this._map._limitZoom(this._zoom));
        }
      });
      R.addInitHook("addHandler", "touchZoom", vo), R.BoxZoom = co, R.DoubleClickZoom = fo, R.Drag = po, R.Keyboard = mo, R.ScrollWheelZoom = _o, R.TapHold = go, R.TouchZoom = vo, s.Bounds = F, s.Browser = P, s.CRS = _t, s.Canvas = ao, s.Circle = Ri, s.CircleMarker = Ie, s.Class = mt, s.Control = lt, s.DivIcon = oo, s.DivOverlay = pt, s.DomEvent = Gs, s.DomUtil = Vs, s.Draggable = Pt, s.Evented = te, s.FeatureGroup = gt, s.GeoJSON = yt, s.GridLayer = de, s.Handler = ft, s.Icon = jt, s.ImageOverlay = Ne, s.LatLng = B, s.LatLngBounds = Q, s.Layer = ht, s.LayerGroup = Ft, s.LineUtil = ar, s.Map = R, s.Marker = Re, s.Mixin = er, s.Path = Lt, s.Point = k, s.PolyUtil = ir, s.Polygon = Ut, s.Polyline = vt, s.Popup = He, s.PosAnimation = Nn, s.Projection = lr, s.Rectangle = uo, s.Renderer = bt, s.SVG = pe, s.SVGOverlay = no, s.TileLayer = Vt, s.Tooltip = Fe, s.Transformation = ri, s.Util = ps, s.VideoOverlay = io, s.bind = f, s.bounds = X, s.canvas = lo, s.circle = _r, s.circleMarker = mr, s.control = he, s.divIcon = Tr, s.extend = l, s.featureGroup = dr, s.geoJSON = eo, s.geoJson = yr, s.gridLayer = Sr, s.icon = fr, s.imageOverlay = br, s.latLng = O, s.latLngBounds = W, s.layerGroup = cr, s.map = Ks, s.marker = pr, s.point = S, s.polygon = vr, s.polyline = gr, s.popup = Pr, s.rectangle = Er, s.setOptions = D, s.stamp = _, s.svg = ho, s.svgOverlay = xr, s.tileLayer = so, s.tooltip = Lr, s.transformation = ee, s.version = a, s.videoOverlay = wr;
      var Mr = window.L;
      s.noConflict = function() {
        return window.L = Mr, this;
      }, window.L = s;
    }));
  })(ge, ge.exports)), ge.exports;
}
var ma = pa();
const wt = /* @__PURE__ */ da(ma);
function _a(u) {
  if (Array.isArray(u)) return u;
  if (u && typeof u == "object" && "trips" in u) {
    const n = u.trips;
    if (Array.isArray(n)) return n;
  }
  return [];
}
function ga(u, n) {
  if (!u?.states) return [];
  const s = [];
  for (const a of n) {
    if (!a.entity) continue;
    const l = u.states[a.entity];
    if (!l?.attributes) continue;
    const c = _a(l.attributes.trips);
    for (const f of c)
      f && typeof f == "object" && s.push({ ...f, source: f.source ?? a.name, source_entity: a.entity });
  }
  return s;
}
function Ot(u) {
  return `${u.source_entity ?? ""}|${u.id ?? u.start_ts}`;
}
function va(u, n, s) {
  const a = u[n];
  return (s === "newest_first" ? u.slice(n + 1) : u.slice(0, n).reverse()).find(
    (c) => c.source_entity === a.source_entity && c.activity_type === a.activity_type
  );
}
function ya(u, n) {
  const s = u.slice();
  return s.sort((a, l) => {
    const c = Date.parse(a.start_ts ?? "") || 0, f = Date.parse(l.start_ts ?? "") || 0;
    return n === "newest_first" ? f - c : c - f;
  }), s;
}
const Ve = {
  show_counter: !0,
  wrap: !1,
  keyboard: !0
}, nn = {
  height: 280,
  padding_pct: 10,
  gestures: "locked",
  tile_provider: "auto",
  zoom_to_fit: !0
}, qe = {
  color_by: "solid",
  weight: 4,
  opacity: 0.9
}, ns = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>', os = { maxZoom: 20, maxNativeZoom: 19 };
let $o = !1;
function ss(u) {
  return u === "openstreetmap" || u === "osm" ? "openstreetmap" : (u && u !== "auto" && !$o && ($o = !0, console.warn(
    `journey-viewer-card: map.tile_provider "${u}" is no longer available, using "auto". CARTO tiles need an API key now; set map.tile_url to use your own source.`
  )), "auto");
}
function ba(u) {
  for (const s of ["{z}", "{x}"]) if (!u.includes(s)) return `${s} is missing`;
  if (!/\{-?y\}/.test(u)) return "{y} is missing";
  const n = u.match(/\{(?!(?:z|x|-?y|s|r)\})[^}]*\}/);
  return n ? `unknown placeholder ${n[0]}` : void 0;
}
const Hi = 20 * 6e4, Fi = 1e3, wa = 5 * 6e4;
let ji, Zo = 0, Ui;
function xa(u, n) {
  return ji && Date.now() - Zo < n ? Promise.resolve(ji) : (Ui ??= (async () => {
    try {
      const s = await u.connection.sendMessagePromise({
        type: "map_tiles/access_token"
      });
      return Zo = Date.now(), ji = s.token;
    } catch {
      return;
    } finally {
      Ui = void 0;
    }
  })(), Ui);
}
function Pa(u, n) {
  const s = `${n.auth?.data?.hassUrl ?? ""}/api/map_tiles/raster/{z}/{x}/{y}.png?token={token}`, a = {
    ...os,
    attribution: ns,
    token: ""
  }, l = wt.tileLayer(s, a);
  let c = !1, f = !1, g = Fi, _;
  const y = async ($) => {
    const Z = await xa(n, $);
    if (!c) {
      if (!Z) return x();
      l.options.token = Z, u.hasLayer(l) ? f && (f = !1, l.redraw()) : l.addTo(u);
    }
  }, x = () => {
    _ || (_ = setTimeout(() => {
      _ = void 0, y(Fi);
    }, g), g = Math.min(g * 2, wa));
  };
  l.on("tileerror", () => {
    f = !0, x();
  }), l.on("load", () => {
    f || (g = Fi);
  });
  const w = setInterval(() => void y(Hi / 2), Hi);
  return y(Hi), () => {
    c = !0, clearTimeout(_), clearInterval(w);
  };
}
function La(u, n, s) {
  const a = !n.tile_url && ss(n.tile_provider) === "auto";
  if (u.getContainer().classList.toggle("tv-map-auto", a), !n.tile_url && s?.config?.components?.includes("map_tiles"))
    return Pa(u, s);
  const l = document.createElement("span");
  return l.textContent = n.attribution ?? "", wt.tileLayer(n.tile_url || "https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    ...os,
    attribution: n.tile_url ? l.innerHTML : ns,
    // Home Assistant's page sends no referrer to other sites, and OSM answers
    // such requests with a placeholder image.
    referrerPolicy: "strict-origin-when-cross-origin"
  }).addTo(u), () => {
  };
}
const Bo = {
  solid: "#e63946",
  ev: "#1d8cf8",
  ice: "#f6a800",
  overspeed: "#e63946",
  highway: "#7b2cbf",
  mode_0: "#1d8cf8",
  mode_1: "#f6a800",
  mode_2: "#7b2cbf"
};
function rs(u, n, s) {
  const a = n?.color_by ?? "solid", l = n?.palette?.[u] || a === "solid" && s;
  if (l) return l;
  const c = u === "solid" && a === "overspeed" ? "#5c7c99" : Bo[u] ?? Bo.solid;
  return `var(--journey-viewer-polyline-${u}, ${c})`;
}
class Ta {
  constructor(n, s, a) {
    this.container = n, this.cfg = s, this.hass = a, this.pendingTimeouts = /* @__PURE__ */ new Set(), this.pendingFrames = /* @__PURE__ */ new Set(), this.lastSize = { w: 0, h: 0 }, this.resizeObserver = new ResizeObserver(([l]) => this.onResize(l)), this.resizeObserver.observe(n);
  }
  isBoundTo(n) {
    return this.container === n;
  }
  onResize(n) {
    if (!n) return;
    const { width: s, height: a } = n.contentRect;
    if (s === 0 || a === 0) {
      this.lastSize = { w: 0, h: 0 };
      return;
    }
    if (!this.map) {
      this.last && this.render(this.last.trip, this.last.sourceColor);
      return;
    }
    this.map.invalidateSize();
    const l = Math.abs(s - this.lastSize.w) > 1 || Math.abs(a - this.lastSize.h) > 1;
    this.lastSize = { w: s, h: a }, l && this.last && this.deferFrame(() => {
      this.drawn && (this.drawn.content = ""), this.last && this.render(this.last.trip, this.last.sourceColor);
    });
  }
  /** Track a macrotask-deferred callback so destroy() can cancel it. */
  deferTimeout(n) {
    const s = setTimeout(() => {
      this.pendingTimeouts.delete(s), n();
    }, 0);
    this.pendingTimeouts.add(s);
  }
  /** Track a frame-deferred callback so destroy() can cancel it. */
  deferFrame(n) {
    const s = requestAnimationFrame(() => {
      this.pendingFrames.delete(s), n();
    });
    this.pendingFrames.add(s);
  }
  /**
   * Init Leaflet once the container has real dimensions.
   *
   * The zero-size container trap: when Lit first renders us into the DOM,
   * the .tv-map div is laid out asynchronously. If we call L.map(container)
   * during that window, Leaflet captures size 0×0 and bakes that into its
   * pixel arithmetic - every later fitBounds works off that stale viewport.
   * Symptoms: tiles render, polyline doesn't, bounds calculation is wrong.
   *
   * Fix: defer init until the container has a non-zero box, then attach a
   * ResizeObserver so subsequent resizes call invalidateSize() too.
   */
  ensure() {
    if (this.map) return this.map;
    const n = this.container.getBoundingClientRect();
    if (n.width === 0 || n.height === 0) return;
    const s = this.cfg.gestures !== "enabled", a = wt.map(this.container, {
      zoomControl: !0,
      // OSM requires a visible credit.
      attributionControl: !0,
      scrollWheelZoom: !s,
      dragging: !s,
      touchZoom: !s,
      doubleClickZoom: !s,
      boxZoom: !s,
      keyboard: !s
    });
    return a.attributionControl.setPrefix(!1), this.stopTiles = La(a, this.cfg, this.hass), this.map = a, this.deferTimeout(() => a.invalidateSize()), this.deferFrame(() => a.invalidateSize()), a;
  }
  /** Show this trip. Redraws only when something on the map changed, and keeps
   *  the user's zoom unless it is another trip or its route just arrived. */
  render(n, s) {
    this.last = { trip: n, sourceColor: s };
    const a = this.ensure();
    if (!a) return;
    const l = (Array.isArray(n.route) ? n.route : []).filter(_e), c = Ot(n), f = JSON.stringify([l, n.start, n.end, n.behaviours, s]), g = this.drawn;
    if (g?.key === c && g.content === f) return;
    this.drawn = { key: c, content: f, hasRoute: l.length > 0 }, this.layer?.remove(), this.layer = wt.layerGroup().addTo(a), this.drawPolyline(l, s), this.dropEndpoints(n), this.dropBehaviours(n);
    const _ = l.length > 0 && !g?.hasRoute;
    if (g?.key === c && !_ && this.userMoved(a)) return;
    const y = l.map((x) => [x.lat, x.lon]);
    for (const x of [n.start, n.end]) _e(x) && y.push([x.lat, x.lon]);
    this.fitAndSettle(a, y);
  }
  userMoved(n) {
    if (!this.fitted) return !1;
    const { zoom: s, center: a } = this.fitted;
    return n.getZoom() !== s || n.project(n.getCenter()).distanceTo(n.project(a)) > 5;
  }
  /**
   * Fit + invalidateSize at multiple staggered checkpoints.
   *
   * In a Lit shadow DOM with HA's grid sections layout, Leaflet's internal
   * size cache can lag the actual container size. We hit invalidateSize at
   * three checkpoints: now (best-effort), next macrotask (post-layout), next
   * frame (post-paint). Each is idempotent + cheap, and at least one will
   * land at the right time across the timing variations we've observed.
   */
  fitAndSettle(n, s) {
    n.invalidateSize(), this.fitToBounds(n, s);
    const a = () => {
      n.invalidateSize(), this.fitToBounds(n, s);
    };
    this.deferTimeout(a), this.deferFrame(a);
  }
  // ─── Polyline ─────────────────────────────────────────────────────────────
  drawPolyline(n, s) {
    const a = this.cfg.polyline ?? {}, l = {
      weight: a.weight ?? qe.weight,
      opacity: a.opacity ?? qe.opacity
    }, c = a.color_by ?? qe.color_by, f = (g) => c === "ev" ? g.isEv ? "ev" : "ice" : c === "mode" ? `mode_${g.mode ?? 0}` : (c === "overspeed" || c === "highway") && g[c] ? c : "solid";
    for (const g of Sa(n, f))
      wt.polyline(g.coords, {
        ...l,
        color: rs(g.key, this.cfg.polyline, s)
      }).addTo(this.layer);
  }
  // ─── Endpoint pins ────────────────────────────────────────────────────────
  dropEndpoints(n) {
    const s = this.cfg.markers ?? {}, a = s.start?.color ?? "#2a9d8f", l = s.end?.color ?? "#e63946";
    _e(n.start) && wt.circleMarker([n.start.lat, n.start.lon], {
      radius: 8,
      color: "#fff",
      weight: 2,
      fillColor: a,
      fillOpacity: 1
    }).bindTooltip("Start").addTo(this.layer), _e(n.end) && wt.circleMarker([n.end.lat, n.end.lon], {
      radius: 8,
      color: "#fff",
      weight: 2,
      fillColor: l,
      fillOpacity: 1
    }).bindTooltip("End").addTo(this.layer);
  }
  // ─── Behaviour markers ────────────────────────────────────────────────────
  dropBehaviours(n) {
    const s = this.cfg.markers?.behaviours;
    if (!s?.enabled || !Array.isArray(n.behaviours)) return;
    const a = s.style?.good ?? { color: "#2a9d8f", radius: 6 }, l = s.style?.bad ?? { color: "#e63946", radius: 8 }, c = s.tooltip ?? "{type} severity={severity}";
    for (const f of n.behaviours) {
      if (!_e(f)) continue;
      const g = f.good ? a : l, _ = document.createElement("span");
      _.textContent = c.replace(
        /\{(type|severity|ts)\}/g,
        (y, x) => String(f[x] ?? (x === "ts" ? "" : "?"))
      ), wt.circleMarker([f.lat, f.lon], {
        radius: g.radius ?? 5,
        color: "#fff",
        weight: 1,
        fillColor: g.color ?? "#000",
        fillOpacity: 0.9
      }).bindTooltip(_).addTo(this.layer);
    }
  }
  // ─── Bounds ───────────────────────────────────────────────────────────────
  fitToBounds(n, s) {
    if (!s.length)
      n.setView([0, 0], 2, { animate: !1 });
    else if (this.cfg.zoom_to_fit === !1)
      n.setView(s[0], 14, { animate: !1 });
    else {
      const a = this.cfg.padding_pct ?? nn.padding_pct;
      n.fitBounds(wt.latLngBounds(s), {
        padding: [a, a],
        maxZoom: 17,
        animate: !1
      });
    }
    this.fitted = { zoom: n.getZoom(), center: n.getCenter() };
  }
  destroy() {
    for (const n of this.pendingTimeouts) clearTimeout(n);
    this.pendingTimeouts.clear();
    for (const n of this.pendingFrames) cancelAnimationFrame(n);
    this.pendingFrames.clear(), this.resizeObserver?.disconnect(), this.resizeObserver = void 0, this.stopTiles?.(), this.map?.remove(), this.map = void 0, this.layer = void 0, this.last = void 0, this.lastSize = { w: 0, h: 0 };
  }
}
function _e(u) {
  return Number.isFinite(u?.lat) && Number.isFinite(u?.lon);
}
function Sa(u, n) {
  const s = [];
  let a;
  for (const l of u) {
    const c = n(l);
    if (a?.key !== c) {
      const f = a?.coords.at(-1);
      a = { key: c, coords: f ? [f] : [] }, s.push(a);
    }
    a.coords.push([l.lat, l.lon]);
  }
  return s;
}
function ka(u, n) {
  const s = u;
  return {
    imperial: n === "imperial" || n !== "metric" && s?.config?.unit_system?.length === "mi",
    locale: s?.locale,
    serverTimeZone: s?.config?.time_zone
  };
}
const ut = "—", on = 1.609344, as = 0.3048, Pe = (u) => String(u).padStart(2, "0");
function Aa(u) {
  switch (u.number_format) {
    case "comma_decimal":
      return ["en-US", "en"];
    case "decimal_comma":
      return ["de", "es", "it"];
    case "space_comma":
      return ["fr", "sv", "cs"];
    case "quote_decimal":
      return ["de-CH"];
    case "none":
      return "en-US";
    case "system":
      return;
    default:
      return u.language;
  }
}
function it(u, n, s) {
  return s.locale ? new Intl.NumberFormat(Aa(s.locale), {
    minimumFractionDigits: n ?? 0,
    maximumFractionDigits: n ?? 20,
    useGrouping: n != null && s.locale.number_format !== "none"
  }).format(u) : n == null ? String(u) : u.toFixed(n);
}
function Je(u) {
  return u.locale?.time_zone === "server" ? u.serverTimeZone : void 0;
}
function Xe(u, n = {}) {
  const s = {};
  for (const a of new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: Je(n)
  }).formatToParts(u))
    s[a.type] = a.value;
  return Date.UTC(+s.year, +s.month - 1, +s.day) / 864e5;
}
function ls(u) {
  const n = u ? new Date(u) : void 0;
  return n && !Number.isNaN(n.getTime()) ? n : void 0;
}
function Ea(u, n = {}) {
  const s = ls(u);
  if (!s) return ut;
  const a = Xe(/* @__PURE__ */ new Date(), n) - Xe(s, n);
  if (a === 0) return "Today";
  if (a === 1) return "Yesterday";
  const l = n.locale?.date_format, c = l === "system" ? void 0 : n.locale?.language;
  if (a > 0 && a < 7)
    return s.toLocaleDateString(c, { weekday: "short", timeZone: Je(n) });
  const f = new Intl.DateTimeFormat(c, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: Je(n)
  }).formatToParts(s);
  if (l === "DMY" || l === "MDY" || l === "YMD") {
    const g = (y) => f.find((x) => x.type === y)?.value ?? "", _ = { D: g("day"), M: g("month"), Y: g("year") };
    return [...l].map((y) => _[y]).join(g("literal"));
  }
  return f.map((g) => g.value).join("");
}
function Do(u, n = {}) {
  const s = ls(u);
  if (!s) return ut;
  const { locale: a } = n;
  return a ? new Intl.DateTimeFormat(a.language, {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: Ca(a) ? "h12" : "h23",
    timeZone: Je(n)
  }).format(s) : `${Pe(s.getHours())}:${Pe(s.getMinutes())}`;
}
function Ca(u) {
  if (u.time_format === "12" || u.time_format === "24")
    return u.time_format === "12";
  const n = u.time_format === "system" ? void 0 : u.language;
  return new Date(2023, 0, 1, 22).toLocaleString(n).includes("10");
}
function hs(u) {
  if (u == null || !Number.isFinite(u)) return ut;
  const n = Math.round(u);
  if (n < 60) return `${n}s`;
  const s = Math.floor(n / 60), a = n % 60;
  if (s < 60) return `${s}:${Pe(a)}`;
  const l = Math.floor(s / 60), c = s % 60;
  return `${l}h ${Pe(c)}m`;
}
function Ge(u, n = {}, s = 2) {
  if (u == null || !Number.isFinite(u)) return ut;
  if (n.imperial) {
    const a = u / 1e3 / on;
    return a < 0.1 ? `${it(u / as, 0, n)} ft` : `${it(a, s, n)} mi`;
  }
  return Math.round(u) < 1e3 ? `${it(u, 0, n)} m` : `${it(u / 1e3, s, n)} km`;
}
function No(u, n = {}, s = 1) {
  return n.imperial ? `${it(u / on, s, n)} mph` : `${it(u, s, n)} km/h`;
}
function Ma(u, n = {}, s = 0) {
  return n.imperial ? `${it(u / as, s, n)} ft` : `${it(u, s, n)} m`;
}
function za(u, n = 3, s = {}) {
  return u == null ? ut : `${it(u / 1e3, n, s)} L`;
}
function Oa(u, n = {}) {
  if (u == null || !Number.isFinite(u) || u <= 0)
    return ut;
  const s = Math.round(n.imperial ? u * on : u);
  return `${Math.floor(s / 60)}:${Pe(s % 60)} ${n.imperial ? "/mi" : "/km"}`;
}
const qi = {
  distance: Ge,
  km: (u, n, s) => Ge(u, { ...n, imperial: !1 }, s),
  mi: (u, n, s) => Ge(u, { ...n, imperial: !0 }, s),
  speed: No,
  mph: (u, n, s) => No(u, { ...n, imperial: !0 }, s),
  elevation: Ma,
  pace: Oa,
  L: (u, n, s) => za(u, s, n),
  duration: hs
};
function Ra(u) {
  return !!u && (Object.hasOwn(qi, u) || /^\{v:\.\d+%\}$/.test(u));
}
const us = [
  "{relative_day}",
  "{start_time}",
  "{end_time}",
  "{distance}",
  "{duration}",
  "{label}",
  "{activity_type}",
  "{source}"
];
function Ia(u) {
  const n = new Set(us), s = u.match(/\{[^}]+\}/g) ?? [];
  return Array.from(new Set(s.filter((a) => !n.has(a))));
}
function $a(u, n, s = {}) {
  const a = {
    "{relative_day}": Ea(n.start_ts, s),
    "{start_time}": Do(n.start_ts, s),
    "{end_time}": Do(n.end_ts, s),
    "{distance}": Ge(n.stats?.distance_m, s),
    "{duration}": hs(n.stats?.duration_s),
    "{label}": n.label ?? "",
    "{activity_type}": n.activity_type ?? "",
    "{source}": n.source ?? ""
  };
  return u.replace(/\{[a-z_]+\}/g, (c) => {
    const f = a[c];
    return f === void 0 ? c : f === "" ? "\0" : f;
  }).replace(/\s*\0+\s*/g, (c) => /\s/.test(c) ? " " : "").trim();
}
function Ho(u, n, s, a = {}) {
  if (u == null || u === "" || typeof u != "number" && typeof u != "string" && typeof u != "boolean")
    return ut;
  const l = typeof u == "number" ? u : Number(u), c = Number.isFinite(l), f = n && Object.hasOwn(qi, n) ? qi[n] : void 0;
  return f ? c ? f(l, a, s) : ut : n && n.includes("{v") ? c ? n.replace(
    /\{v(?::\.(\d+)([f%]))?\}/g,
    (g, _, y) => _ == null ? it(l, void 0, a) : y === "%" ? `${it(l * 100, Number(_), a)}%` : it(l, Number(_), a)
  ) : ut : typeof u == "number" || s != null && c ? c ? it(l, s, a) : ut : String(u);
}
function ve(u, n) {
  return n.split(".").reduce((s, a) => {
    if (s != null && typeof s == "object" && a in s)
      return s[a];
  }, u);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Za = (u) => (...n) => ({ _$litDirective$: u, values: n });
class Ba {
  constructor(n) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(n, s, a) {
    this._$Ct = n, this._$AM = s, this._$Ci = a;
  }
  _$AS(n, s) {
    return this.update(n, s);
  }
  update(n, s) {
    return this.render(...s);
  }
}
class Da extends Ba {
  update(n, [s]) {
    const a = Na();
    return typeof a.bind == "function" && a.bind(n.element, s), St;
  }
  render(n) {
    return St;
  }
}
function Na() {
  const u = document.body.querySelector("action-handler");
  if (u) return u;
  const n = document.createElement("action-handler");
  return document.body.appendChild(n), n;
}
const Ha = Za(Da);
function Fa(u, n) {
  if (u == null || !n?.length) return;
  let s;
  for (const a of n)
    u >= a.value && (s = a);
  return s;
}
function ja(u, n) {
  if (u == null || Number.isNaN(u) || !n?.length) return;
  let s, a;
  for (const f of n)
    f.value <= u ? s = f : a || (a = f);
  if (!s) return n[0]?.color;
  if (!a) return s.color;
  if (!s.color || !a.color) return s.color ?? a.color;
  const l = a.value - s.value;
  if (l <= 0) return s.color;
  const c = (u - s.value) / l;
  return `color-mix(in srgb, ${s.color} ${(1 - c) * 100}%, ${a.color})`;
}
function Ua(u, n) {
  if (u == null) return;
  if (typeof u == "number") return u;
  if (u.trim() !== "" && Number.isFinite(Number(u))) return Number(u);
  const s = ve(n, u);
  return typeof s == "number" ? s : void 0;
}
function Wa(u, n) {
  return !Number.isFinite(u) || !Number.isFinite(n) || n <= 0 ? 0 : Math.max(0, Math.min(100, u / n * 100));
}
function Va(u, n, s) {
  if (u == null || n == null) return;
  const a = u - n;
  if (!Number.isFinite(a)) return;
  const l = a > 0 ? "up" : a < 0 ? "down" : "flat";
  return { direction: l, delta: a, sentiment: l === "flat" ? "neutral" : s ? (
    // Lower is better: down = good, up = bad
    l === "down" ? "good" : "bad"
  ) : (
    // Higher is better: up = good, down = bad
    l === "up" ? "good" : "bad"
  ) };
}
const It = [
  // Distance / time
  {
    id: "distance",
    label: "Distance",
    description: "Total distance travelled",
    key: "stats.distance_m",
    defaultFormat: "distance",
    legacyFormat: "km",
    defaultIcon: "mdi:map-marker-distance",
    defaultDecimals: 2
  },
  {
    id: "duration",
    label: "Duration",
    description: "Trip duration",
    key: "stats.duration_s",
    defaultFormat: "duration",
    defaultIcon: "mdi:timer-outline"
  },
  // Speed
  {
    id: "avg_speed",
    label: "Avg speed",
    description: "Average speed across the trip",
    key: "stats.average_speed_kmh",
    defaultFormat: "speed",
    legacyFormat: "{v:.1f} km/h",
    defaultIcon: "mdi:speedometer-medium",
    defaultDecimals: 1
  },
  {
    id: "max_speed",
    label: "Max speed",
    description: "Peak speed during the trip",
    key: "stats.max_speed_kmh",
    defaultFormat: "speed",
    legacyFormat: "{v} km/h",
    defaultIcon: "mdi:speedometer",
    defaultDecimals: 0
  },
  // Fuel
  {
    id: "fuel",
    label: "Fuel",
    description: "Fuel consumed (litres)",
    key: "stats.fuel_consumption_ml",
    defaultFormat: "L",
    defaultIcon: "mdi:gas-station",
    defaultDecimals: 3
  },
  // Scores
  {
    id: "score_global",
    label: "Score (global)",
    key: "scores.global",
    defaultFormat: "{v} / 100",
    defaultIcon: "mdi:medal"
  },
  {
    id: "score_accel",
    label: "Score (acceleration)",
    key: "scores.acceleration",
    defaultFormat: "{v} / 100"
  },
  {
    id: "score_brake",
    label: "Score (braking)",
    key: "scores.braking",
    defaultFormat: "{v} / 100"
  },
  // Sport / fitness (producers supply these; see the README data contract's
  // optional sport-stat keys)
  {
    id: "pace",
    label: "Pace",
    description: "Seconds per km, shown as m:ss /km or /mi",
    key: "stats.pace_s_per_km",
    defaultFormat: "pace",
    defaultIcon: "mdi:run-fast"
  },
  {
    id: "elevation_gain",
    label: "Elevation gain",
    description: "Total ascent",
    key: "stats.elevation_gain_m",
    defaultFormat: "elevation",
    legacyFormat: "{v:.0f} m",
    defaultIcon: "mdi:trending-up"
  },
  {
    id: "avg_heartrate",
    label: "Avg heart rate",
    key: "stats.average_heartrate_bpm",
    defaultFormat: "{v:.0f} bpm",
    defaultIcon: "mdi:heart-pulse"
  },
  {
    id: "calories",
    label: "Calories",
    key: "stats.calories_kcal",
    defaultFormat: "{v:.0f} kcal",
    defaultIcon: "mdi:fire"
  },
  // Ratios (used to be `computed`)
  {
    id: "ev_ratio",
    label: "EV ratio",
    description: "EV km ÷ total km",
    key: "stats.ev_distance_m",
    ratio_of: "stats.distance_m",
    defaultFormat: "{v:.0%}",
    defaultIcon: "mdi:lightning-bolt"
  },
  {
    id: "eco_ratio",
    label: "Eco ratio",
    description: "Eco km ÷ total km",
    key: "stats.eco_distance_m",
    ratio_of: "stats.distance_m",
    defaultFormat: "{v:.0%}",
    defaultIcon: "mdi:leaf"
  },
  {
    id: "highway_ratio",
    label: "Highway ratio",
    description: "Highway km ÷ total km",
    key: "stats.length_highway_m",
    ratio_of: "stats.distance_m",
    defaultFormat: "{v:.0%}",
    defaultIcon: "mdi:highway"
  },
  // Escape hatch
  {
    id: "__custom__",
    label: "Custom path…",
    description: "Specify any dot-path manually",
    key: ""
  }
];
function Fo(u, n) {
  if (u) {
    const s = It.find(
      (a) => a.key === u && (a.ratio_of ?? "") === (n ?? "")
    );
    if (s) return s;
  }
  return It[It.length - 1];
}
var qa = Object.defineProperty, Jt = (u, n, s, a) => {
  for (var l = void 0, c = u.length - 1, f; c >= 0; c--)
    (f = u[c]) && (l = f(n, s, l) || l);
  return l && qa(n, s, l), l;
};
const Ga = "0.3.0", Ka = 60, jo = 50, Uo = 4, Wo = nn.height;
function cs(u) {
  return u.entities;
}
const Gi = (u, n) => cs(u)?.[n]?.device_id;
function Ya(u, n, s) {
  if (!u) return !0;
  if (!n) return !1;
  for (const a of ["locale", "config", "themes"])
    if (u[a] !== n[a]) return !0;
  for (const a of s)
    if (u.states[a] !== n.states[a] || Gi(u, a) !== Gi(n, a)) return !0;
  return !1;
}
const Ja = 6e4, Xa = "https://github.com/nledenyi/journey-viewer-card#data-contract", Qa = "{relative_day} {start_time} ({distance} / {duration})", Wi = /* @__PURE__ */ new Set(), tl = "input, textarea, select, dialog, [contenteditable], [aria-modal=true], " + [
  "dialog",
  "alertdialog",
  "slider",
  "spinbutton",
  "tab",
  "menu",
  "menuitem",
  "listbox",
  "option",
  "combobox",
  "radio",
  "grid",
  "tree"
].map((u) => `[role=${u}]`).join(", ");
class Bt extends Kt {
  constructor() {
    super(...arguments), this.index = 0, this.trips = [], this.fmt = {}, this.routeCache = /* @__PURE__ */ new Map(), this.routeFailed = /* @__PURE__ */ new Map(), this.routeFetchInFlight = /* @__PURE__ */ new Set(), this.routeVersion = 0, this.warnedNoDevice = /* @__PURE__ */ new Set(), this.prev = (n) => {
      n?.stopPropagation();
      const s = this.config?.pagination?.wrap ?? Ve.wrap;
      this.index > 0 ? this.show(this.index - 1) : s && this.show(this.trips.length - 1);
    }, this.next = (n) => {
      n?.stopPropagation();
      const s = this.config?.pagination?.wrap ?? Ve.wrap;
      this.index < this.trips.length - 1 ? this.show(this.index + 1) : s && this.show(0);
    }, this.stopAction = (n) => {
      n instanceof KeyboardEvent && !["Enter", " "].includes(n.key) || n.stopPropagation();
    }, this.guardMap = (n) => {
      let s = !1;
      if (n instanceof MouseEvent) {
        const { clientX: l, clientY: c } = n;
        n.type === "mousedown" ? this.mapDown = { x: l, y: c } : this.mapDown && (s = Math.hypot(l - this.mapDown.x, c - this.mapDown.y) > 10);
      }
      (n.composedPath().some((l) => l instanceof Element && l.classList.contains("leaflet-control")) || s || this.config?.map?.gestures === "enabled") && this.stopAction(n);
    }, this.handleKey = (n) => {
      if (n.key !== "ArrowLeft" && n.key !== "ArrowRight" || n.defaultPrevented || n.altKey || n.ctrlKey || n.metaKey || n.shiftKey) return;
      const s = n.composedPath();
      if (s.some((c) => c instanceof Element && c.matches(tl))) return;
      const a = [...Wi];
      (a.find((c) => s.includes(c)) ?? a.find((c) => c.matches(":hover")) ?? (a.length === 1 ? a[0] : void 0)) === this && (n.key === "ArrowLeft" ? this.prev() : this.next());
    }, this.handleAction = (n) => {
      if (!this.hass || !this.config || !n.detail?.action) return;
      const s = n.detail.action, a = {
        ...this.config,
        // More-info opens the sensor the trip on screen came from.
        entity: this.currentTrip?.source_entity,
        tap_action: this.tapAction
      }, l = new Event("hass-action", { bubbles: !0, composed: !0 });
      l.detail = {
        config: a,
        action: s
      }, this.dispatchEvent(l);
    };
  }
  // ─── Lovelace lifecycle ────────────────────────────────────────────────
  /** The visual editor lives in its own ESM bundle. Lazy-load it the first
   *  time a user opens the edit dialog; keeps the main card bundle small. */
  static async getConfigElement() {
    return await Promise.resolve().then(() => Pl), document.createElement("journey-viewer-card-editor");
  }
  static getStubConfig() {
    const n = ["distance", "duration"].map((s) => {
      const a = It.find((c) => c.id === s), l = { key: a.key, label: a.label };
      return a.defaultFormat && (l.format = a.defaultFormat), a.defaultIcon && (l.icon = a.defaultIcon), a.defaultDecimals != null && (l.decimals = a.defaultDecimals), l;
    });
    return {
      type: "custom:journey-viewer-card",
      sources: [{ name: "Journeys", entity: "" }],
      stats_grid: { rows: n }
    };
  }
  setConfig(n) {
    if (!n?.sources?.length)
      throw new Error("journey-viewer-card: 'sources' is required");
    if (n.label?.template) {
      const a = Ia(n.label.template);
      if (a.length)
        throw new Error(
          `journey-viewer-card: unknown label template token(s): ${a.join(", ")}`
        );
    }
    if (n.default_index != null && (!Number.isInteger(n.default_index) || n.default_index < 0))
      throw new Error(
        "journey-viewer-card: 'default_index' must be a non-negative integer"
      );
    const s = n.map?.tile_url && ba(n.map.tile_url);
    if (s)
      throw new Error(`journey-viewer-card: map.tile_url: ${s}`);
    this.tripMap && JSON.stringify(this.config?.map ?? {}) !== JSON.stringify(n.map ?? {}) && (this.tripMap.destroy(), this.tripMap = void 0), this.config = n, this.index = n.default_index ?? 0, this.pinned = void 0, this.rowCache = void 0;
  }
  getCardSize() {
    const n = this.config?.stats_grid?.rows?.length ?? 0, s = this.config?.map?.height ?? Wo, a = Math.ceil(n / Uo) * jo;
    return Math.ceil(
      (s + Ka + a) / jo
    );
  }
  /** Sections-view layout hints (HA 2024.7+). `rows: "auto"` lets HA's
   *  grid CSS size the cell to the actual rendered card height. Same
   *  pattern HA's built-in entities-card uses for variable-height content
   *  - avoids the pixel-arithmetic trap of static heuristics that overflow
   *  whenever a config edge case pushes the card past the estimate. */
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  // ─── State updates ─────────────────────────────────────────────────────
  /** Re-render only when something we actually care about changed. */
  shouldUpdate(n) {
    if (!this.config) return !0;
    if (n.size === 1 && n.has("hass")) {
      if (Xe(/* @__PURE__ */ new Date(), this.fmt) !== this.renderedDay) return !0;
      const s = n.get("hass"), a = (this.config.sources ?? []).map((l) => l.entity).filter((l) => !!l);
      return Ya(s, this.hass, a);
    }
    return !0;
  }
  willUpdate(n) {
    this.fmt = ka(this.hass, this.config?.units), this.renderedDay = Xe(/* @__PURE__ */ new Date(), this.fmt), (n.has("hass") || n.has("config")) && this.refreshTrips(), n.has("config") && this.syncKeyboardListener();
  }
  /** Keep the document-level keyboard listener in sync with
   *  config.pagination.keyboard. Called from willUpdate (config change) and
   *  from connectedCallback (re-attach after Lovelace edit-mode toggle).
   *  Idempotent: safe to call repeatedly. */
  syncKeyboardListener() {
    this.isConnected && this.config?.pagination?.keyboard !== !1 ? (Wi.add(this), document.addEventListener("keydown", this.handleKey)) : (Wi.delete(this), document.removeEventListener("keydown", this.handleKey));
  }
  updated(n) {
    this.showOnMap();
  }
  showOnMap() {
    this.ensureMap();
    const n = this.currentTrip;
    !this.tripMap || !n || (this.tripMap.render(this.resolveTrip(n), this.sourceOf(n)?.color), this.maybeLoadRoute(n));
  }
  /** Return ``trip`` with ``route`` filled from the lazy-load cache. Until the
   *  route is there the map shows the endpoints only. */
  resolveTrip(n) {
    if (n.route?.length) return n;
    const s = this.routeCache.get(Ot(n));
    return s ? { ...n, route: s.route } : n;
  }
  /** The configured source a trip came from. */
  sourceOf(n) {
    return this.config?.sources?.find((s) => s.entity === n.source_entity);
  }
  routeDone(n, s) {
    s ? (this.routeCache.set(n, s), this.routeFailed.delete(n)) : this.routeFailed.set(n, Date.now()), this.routeVersion += 1;
  }
  /** Kick off a route fetch for ``trip`` if not already cached / in-flight.
   *  No-op when the trip has no route (route_point_count missing or 0),
   *  when the trip already has a route, when the source has lazy-loading
   *  disabled, or when the payload references $device_id and no device id
   *  can be resolved.
   */
  maybeLoadRoute(n) {
    const s = n.route_point_count;
    if (n.route?.length || !s || !n.id || !this.hass) return;
    const a = Ot(n);
    if (this.routeCache.get(a)?.count === s || this.routeFetchInFlight.has(a) || Date.now() - (this.routeFailed.get(a) ?? 0) < Ja) return;
    const l = this.sourceOf(n);
    if (!l?.entity) return;
    const c = l.route_service === void 0 ? "toyota.get_trip_route" : l.route_service;
    if (!c) return;
    const [f, g] = c.split(".");
    if (!f || !g) return;
    const _ = l.route_service_data ?? {
      device_id: "$device_id",
      trip_id: "$trip_id"
    }, y = Object.values(_).some(
      (Z) => typeof Z == "string" && Z.includes("$device_id")
    ), x = Gi(this.hass, l.entity);
    if (y && !x) {
      if (!cs(this.hass)) return;
      this.warnedNoDevice.has(l.entity) || (this.warnedNoDevice.add(l.entity), console.warn(
        `journey-viewer-card: source "${l.name}" has no device for $device_id in route_service_data; skipping route lazy-load. Template-sensor sources should set route_service_data without $device_id (e.g. {activity_id: "$trip_id"}).`
      )), this.routeDone(a);
      return;
    }
    const w = {};
    for (const [Z, H] of Object.entries(_))
      H === "$trip_id" ? w[Z] = n.id : typeof H == "string" ? w[Z] = H.replace("$trip_id", String(n.id)).replace("$device_id", x ?? "") : w[Z] = H;
    this.routeFetchInFlight.add(a);
    const $ = this.hass.callService;
    $(f, g, w, void 0, !1, !0).then((Z) => {
      const H = Z?.response?.route;
      if (!Array.isArray(H) || !H.length) throw new Error("no route in the answer");
      this.routeDone(a, { count: s, route: H });
    }).catch((Z) => {
      console.warn(
        `journey-viewer-card: ${c} failed for trip ${n.id}`,
        Z
      ), this.routeDone(a);
    }).finally(() => {
      this.routeFetchInFlight.delete(a);
    });
  }
  /** default_index, limited to the trips there are. */
  get defaultIndex() {
    return Math.min(this.config?.default_index ?? 0, this.trips.length - 1);
  }
  refreshTrips() {
    if (!this.config) return;
    const n = ga(this.hass, this.config.sources ?? []);
    if (this.trips = ya(n, this.config.order ?? "newest_first"), this.trips.length) {
      const s = this.trips.findIndex((a) => Ot(a) === this.pinned);
      this.index = this.pinned == null ? this.defaultIndex : s >= 0 ? s : Math.min(this.index, this.trips.length - 1);
    }
    this.rowCache = void 0;
  }
  ensureMap() {
    this.tripMap && !this.tripMap.isBoundTo(this.mapEl) && (this.tripMap.destroy(), this.tripMap = void 0), !(!this.mapEl || this.tripMap) && (this.tripMap = new Ta(
      this.mapEl,
      this.config?.map ?? {},
      this.hass
    ));
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this.tripMap?.destroy(), this.tripMap = void 0, this.syncKeyboardListener();
  }
  connectedCallback() {
    super.connectedCallback(), this.syncKeyboardListener(), requestAnimationFrame(() => {
      this.isConnected && this.showOnMap();
    });
  }
  // ─── Pagination ────────────────────────────────────────────────────────
  get currentTrip() {
    return this.trips[this.index];
  }
  show(n) {
    const s = this.trips[n];
    s && (this.index = n, this.pinned = n === this.defaultIndex ? void 0 : Ot(s), this.routeFailed.delete(Ot(s)));
  }
  get tapAction() {
    return this.config?.tap_action ?? { action: "more-info" };
  }
  // ─── Render ────────────────────────────────────────────────────────────
  render() {
    if (!this.trips.length) return this.renderEmpty();
    const n = this.currentTrip, s = this.sourceOf(n)?.icon, a = Ni(this.config?.hold_action), l = Ni(this.config?.double_tap_action), c = Ni(this.tapAction) || a || l;
    return M`<ha-card
      class=${c ? "tv-actionable" : ""}
      .actionHandler=${Ha({ hasHold: a, hasDoubleClick: l, disabled: !c })}
      @action=${this.handleAction}
    >
      ${this.renderTitle()}
      <div class="tv-header">
        ${s ? M`<ha-icon class="tv-source-icon" icon=${s}></ha-icon>` : z}
        <div class="tv-label">${$a(this.config?.label?.template ?? Qa, n, this.fmt)}</div>
        ${this.renderPager()}
      </div>
      <div
        class="tv-map-wrap"
        @mousedown=${this.guardMap}
        @touchstart=${this.guardMap}
        @touchend=${this.guardMap}
        @keydown=${this.guardMap}
        @click=${this.guardMap}
        style=${`height: ${this.config?.map?.height ?? Wo}px;`}
      >
        <div class="tv-map"></div>
        ${this.renderLegend(n)}
        ${this.routeFailed.has(Ot(n)) ? M`<div class="tv-note">Route unavailable</div>` : z}
      </div>
      ${this.renderStats(n)}
    </ha-card>`;
  }
  renderTitle() {
    return this.config?.title ? M`<div class="tv-title">${this.config.title}</div>` : z;
  }
  /** Tiny corner overlay explaining the line colours. */
  renderLegend(n) {
    const s = this.config?.map?.polyline, a = s?.color_by ?? "solid";
    let l;
    if (a === "ev")
      l = [["ev", "EV"], ["ice", "ICE"]];
    else if (a === "overspeed")
      l = [["overspeed", "Overspeed"], ["solid", "Normal"]];
    else if (a === "highway")
      l = [["highway", "Highway"], ["solid", "City"]];
    else if (a === "mode") {
      const f = this.resolveTrip(n).route;
      l = [...new Set(Array.isArray(f) ? f.map((_) => _?.mode ?? 0) : [])].sort().map((_) => [`mode_${_}`, `Mode ${_}`]);
    } else
      return z;
    if (!l.length) return z;
    const c = l.map(([f, g]) => ({ color: rs(f, s), label: g }));
    return M`<div class="tv-legend">
      ${c.map(
      (f) => M`<div class="tv-legend-item">
          <span class="tv-legend-dot" style=${`background: ${f.color};`}></span>
          <span>${f.label}</span>
        </div>`
    )}
    </div>`;
  }
  renderEmpty() {
    const n = this.hass?.states, s = (this.config?.sources ?? []).map((y) => y.entity).filter((y) => !!y), a = n ? s.filter((y) => !n[y]) : [];
    if (a.length)
      return M`<ha-card>
        ${this.renderTitle()}
        <hui-warning>Entity not found: ${a.join(", ")}</hui-warning>
      </ha-card>`;
    const l = this.config?.empty_state ?? {};
    let c = l.title ?? "No trips", f = l.body ?? "No trip data available.";
    const g = s.find(
      (y) => n?.[y] && !["unavailable", "unknown"].includes(n[y].state) && !Array.isArray(n[y].attributes.trips)
    );
    s.length ? g && (c = "No trip list", f = M`${g} has no <code>trips</code> attribute. See
        <a href=${Xa} target="_blank" rel="noreferrer">what the card needs</a>.`) : (c = l.title ?? "No source configured", f = l.body ?? "Pick a source entity in the card editor to get started.");
    const _ = l.icon === "" ? void 0 : l.icon ?? "mdi:map-marker-off";
    return M`<ha-card>
      ${this.renderTitle()}
      <div class="tv-empty">
        ${_ ? M`<ha-icon icon=${_}></ha-icon>` : z}
        <div class="tv-empty-title">${c}</div>
        <div class="tv-empty-body">${f}</div>
      </div>
    </ha-card>`;
  }
  renderPager() {
    if (!this.trips.length) return z;
    const n = this.config?.pagination ?? {}, s = n.show_counter !== !1, a = n.wrap ?? Ve.wrap, l = !a && this.index === 0, c = !a && this.index === this.trips.length - 1;
    return M`<div
      class="tv-pager"
      @mousedown=${this.stopAction}
      @touchstart=${this.stopAction}
      @touchend=${this.stopAction}
      @keydown=${this.stopAction}
      @click=${this.stopAction}
    >
      <button
        class="tv-btn"
        ?disabled=${l}
        @click=${this.prev}
        aria-label="Previous trip"
        title="Previous trip"
      >
        ‹
      </button>
      ${s ? M`<span class="tv-counter" aria-label="Trip ${this.index + 1} of ${this.trips.length}">${this.index + 1} / ${this.trips.length}</span>` : z}
      <button
        class="tv-btn"
        ?disabled=${c}
        @click=${this.next}
        aria-label="Next trip"
        title="Next trip"
      >
        ›
      </button>
    </div>`;
  }
  renderStats(n) {
    const s = this.config?.stats_grid;
    if (!s?.rows?.length) return z;
    const a = s.columns_default ?? Uo, l = s.columns_mobile ?? 2, c = (y) => Math.min(1, Math.max(0, y)), f = s.tile_bg_alpha != null ? c(s.tile_bg_alpha) : 1, g = [
      `--tv-cols: ${a}`,
      `--tv-cols-mobile: ${l}`,
      `--jv-tile-bg-alpha: ${f}`
    ];
    s.tile_bg_color && g.push(`--jv-tile-bg-color: ${s.tile_bg_color}`);
    const _ = va(this.trips, this.index, this.config?.order ?? "newest_first");
    return (!this.rowCache || this.rowCache.trip !== n || this.rowCache.prevTrip !== _) && (this.rowCache = { trip: n, prevTrip: _, rows: /* @__PURE__ */ new WeakMap() }), M`<div class="tv-stats-wrap">
      <div class="tv-stats" style=${g.join("; ")}>
        ${s.rows.map((y) => this.renderStatTile(y, n, _))}
      </div>
    </div>`;
  }
  /** Compute the resolved numeric value for a row, honoring `ratio_of`.
   *  Returns the value to display (used by formatStat) and the number to
   *  feed the threshold/bar/trend computations. They diverge only when
   *  ratio_of is set + the denominator is missing → both null. */
  computeRowValue(n, s) {
    let a = n.key ? ve(s, n.key) : void 0, l = typeof a == "number" ? a : a == null ? null : Number(a);
    if (n.ratio_of && l != null && Number.isFinite(l)) {
      const c = ve(s, n.ratio_of), f = typeof c == "number" ? c : Number(c);
      Number.isFinite(f) && f !== 0 ? (l = l / f, a = l) : (l = null, a = null);
    }
    return { display: a, numeric: l };
  }
  /** Resolve the bar background gradient layer for a row. Returns undefined
   *  when no bar is configured or the value is missing/non-finite. */
  computeBarLayer(n, s, a, l) {
    const c = n.bar;
    if (!c || a == null || !Number.isFinite(a)) return;
    const f = Ua(c.max, s);
    if (f == null) return;
    const g = Wa(a, f), y = (c.color && c.color !== "auto" ? c.color : null) ?? l ?? // Fall back to primary if `auto` was set but no thresholds resolved.
    "var(--primary-color, #03a9f4)", x = c.track ?? "transparent";
    return `linear-gradient(to right, ${y} ${g}%, ${x} ${g}%)`;
  }
  /** Compute trend info for a row, including ratio_of-aware previous value. */
  computeRowTrend(n, s, a) {
    if (!n.trend || !s || !n.key) return;
    const l = ve(s, n.key);
    let c = typeof l == "number" ? l : l == null ? null : Number(l);
    if (n.ratio_of && c != null && Number.isFinite(c)) {
      const f = ve(s, n.ratio_of), g = typeof f == "number" ? f : Number(f);
      c = Number.isFinite(g) && g !== 0 ? c / g : null;
    }
    return Va(a, c, n.trend.invert ?? !1);
  }
  /** Build (or reuse) the cached set of computed decorations for one row. */
  getRowComputed(n, s, a) {
    const l = this.rowCache, c = l.rows.get(n);
    if (c) return c;
    const { display: f, numeric: g } = this.computeRowValue(n, s), _ = Ho(f, n.format, n.decimals, this.fmt), y = Fa(g, n.thresholds), x = (n.color_mode ?? "solid") === "gradient" ? ja(g, n.thresholds) : y?.color, w = n.color_target ?? "value", $ = y?.icon ?? n.icon, Z = !!n.bar && (!n.bar.color || n.bar.color === "auto"), H = this.computeBarLayer(n, s, g, x), D = this.computeRowTrend(n, a, g), Qt = {
      formatted: _,
      decorationColor: x,
      effectiveIcon: $,
      colorTarget: w,
      barBgLayer: H,
      barUsesAuto: Z,
      trendInfo: D
    };
    return l.rows.set(n, Qt), Qt;
  }
  renderStatTile(n, s, a) {
    const l = this.getRowComputed(n, s, a), c = l.barUsesAuto ? void 0 : l.decorationColor, f = [], g = ["tv-tile"];
    return c && (l.colorTarget === "value" ? f.push(`--jv-row-color: ${c}`) : f.push(`--jv-tile-bg-color: ${c}`)), l.barBgLayer && (f.push(`--jv-bar-layer: ${l.barBgLayer}`), g.push("has-bar")), l.colorTarget === "value" && c && g.push("colored-value"), M`<div
      class=${g.join(" ")}
      style=${f.join("; ")}
    >
      <div class="tv-tile-label">
        ${l.trendInfo && n.trend?.position === "replace_icon" ? this.renderTrendIcon(l.trendInfo, n) : l.effectiveIcon ? M`<ha-icon icon=${l.effectiveIcon}></ha-icon>` : z}
        ${n.label}
      </div>
      <div class="tv-tile-value">
        ${l.trendInfo && n.trend?.position === "before_value" ? this.renderTrend(l.trendInfo, n) : z}
        ${l.formatted}
        ${l.trendInfo && (n.trend?.position === "after_value" || n.trend?.position == null) ? this.renderTrend(l.trendInfo, n) : z}
      </div>
    </div>`;
  }
  renderTrend(n, s) {
    const a = n.direction === "up" ? "↑" : n.direction === "down" ? "↓" : "→";
    return M`<span class=${`tv-trend tv-trend-${n.sentiment}`}
      >${a}${this.trendDelta(n, s)}</span
    >`;
  }
  /** " 1.20 km", or "" when the delta is switched off or zero. */
  trendDelta(n, s) {
    const a = s.trend?.format ?? (Ra(s.format) ? s.format : void 0), l = s.decimals ?? (a ? void 0 : Number.isInteger(n.delta) ? 0 : 2);
    return s.trend?.show_delta && n.direction !== "flat" ? ` ${Ho(Math.abs(n.delta), a, l, this.fmt)}` : "";
  }
  renderTrendIcon(n, s) {
    const a = n.direction === "up" ? "mdi:trending-up" : n.direction === "down" ? "mdi:trending-down" : "mdi:trending-neutral";
    return M`<span class=${`tv-trend tv-trend-${n.sentiment}`}
      ><ha-icon icon=${a}></ha-icon>${this.trendDelta(n, s)}</span
    >`;
  }
  static {
    this.styles = Xo`
    ${Jo(ca)}

    /*
     * Theme tokens. Every value below cascades from HA theme variables when
     * present, otherwise sensible fallbacks. Users can override any of them
     * via:
     *   - theme YAML:  journey-viewer-polyline-ev: "#ff00aa"
     *   - card_mod:    :host { --journey-viewer-polyline-ev: hotpink; }
     *   - per-card YAML: map.polyline.palette.ev: "#ff00aa"  (highest precedence)
     */
    :host {
      --jv-radius: var(--ha-card-border-radius, 12px);
      --jv-radius-sm: 6px;
      --jv-tile-bg: var(--secondary-background-color, #f3f4f6);
      --jv-legend-bg: var(--card-background-color, rgba(255, 255, 255, 0.92));
      --jv-leaflet-control-bg: var(--card-background-color, #fff);
      --jv-leaflet-control-fg: var(--primary-text-color, #333);
    }

    ha-card {
      /* Real HA's ha-card is block already; this makes the padding also
         apply when the element is undefined (dev harness, tests). */
      display: block;
      padding: 12px 12px 8px;
      box-sizing: border-box;
    }
    /* When tap/hold/double-tap actions are configured, hint affordance.
       Cursor only appears outside the map (Leaflet sets its own cursors)
       and outside pager buttons (their own .tv-btn cursor wins). */
    ha-card.tv-actionable {
      cursor: pointer;
    }

    /* Make Leaflet's zoom buttons + attribution legible against any theme.
       Leaflet ships its own white-background controls; without an override
       they look stark against HA dark themes. */
    .leaflet-bar a,
    .leaflet-bar a:hover {
      background-color: var(--jv-leaflet-control-bg);
      color: var(--jv-leaflet-control-fg);
      border-bottom-color: var(--divider-color, #ddd);
    }
    .leaflet-bar a:hover {
      background-color: var(--secondary-background-color, #eee);
    }
    /* The raster tiles have no dark variant. Home Assistant darkens its own
       raster map with this filter, which it defines for dark themes only. */
    .tv-map-auto .leaflet-tile-pane .leaflet-tile {
      filter: var(--map-filter, none);
    }
    /* OSM asks for a credit that is readable without hovering. */
    .leaflet-container .leaflet-control-attribution {
      background: color-mix(in srgb, var(--jv-leaflet-control-bg) 85%, transparent);
      color: var(--jv-leaflet-control-fg);
      font-size: 10px;
      padding: 0 5px;
      line-height: 16px;
    }
    .leaflet-container .leaflet-control-attribution a {
      color: inherit;
      text-decoration: underline;
    }
    .tv-title {
      font-weight: 500;
      font-size: 16px;
      /* Whole pixels: a map at a fractional offset shows seams. */
      line-height: 24px;
      margin-bottom: 8px;
    }
    .tv-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }
    .tv-label {
      flex: 1;
      font-weight: 500;
      font-size: 14px;
      line-height: 20px;
      color: var(--primary-text-color);
    }
    .tv-source-icon {
      --mdc-icon-size: 20px;
      color: var(--secondary-text-color);
    }
    .tv-pager {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .tv-btn {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1px solid var(--primary-color, #03a9f4);
      background: transparent;
      color: var(--primary-color, #03a9f4);
      cursor: pointer;
      font-size: 18px;
      line-height: 1;
      padding: 0;
      transition:
        background 120ms ease,
        opacity 120ms ease;
    }
    /* Hover, mousedown, and keyboard focus all share the filled-accent look.
       Without explicit :active and :focus-visible rules the browser falls
       back to its default light-grey button styling, which is near-identical
       to our [disabled] state and makes a freshly-clicked button look like
       it just got greyed out. */
    .tv-btn:hover:not([disabled]),
    .tv-btn:active:not([disabled]),
    .tv-btn:focus-visible:not([disabled]) {
      background: var(--primary-color, #03a9f4);
      color: var(--text-primary-color, #fff);
      outline: none;
    }
    /* Suppress the default focus ring when focus came from a click (mouse).
       :focus-visible above keeps the ring for keyboard users who need it. */
    .tv-btn:focus:not(:focus-visible) {
      outline: none;
    }
    .tv-btn[disabled] {
      opacity: 0.3;
      cursor: default;
      border-color: var(--disabled-text-color, #999);
      color: var(--disabled-text-color, #999);
    }
    .tv-counter {
      font-size: 12px;
      color: var(--secondary-text-color);
      min-width: 36px;
      text-align: center;
    }
    .tv-map-wrap {
      width: 100%;
      border-radius: var(--jv-radius);
      overflow: hidden;
      background: var(--jv-tile-bg);
      /* Confine Leaflet z-index stack to this card. Without isolation, Leaflet
         .leaflet-top/.leaflet-bottom controls (z-index 1000) escape upward and
         overlap HA's side drawer + mobile-app nav. Establishing a new stacking
         context here clamps all Leaflet z-indexes to within. */
      isolation: isolate;
      position: relative;
      z-index: 0;
    }
    .tv-map {
      width: 100%;
      height: 100%;
      /* Leaflet's own light grey would flash in a dark theme. */
      background: var(--jv-tile-bg);
    }
    .tv-legend {
      position: absolute;
      top: 8px;
      right: 8px;
      background: var(--jv-legend-bg);
      border-radius: var(--jv-radius-sm);
      padding: 4px 8px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      display: flex;
      gap: 10px;
      font-size: 11px;
      pointer-events: none;
      z-index: 400;
    }
    .tv-note {
      position: absolute;
      left: 8px;
      bottom: 8px;
      background: var(--jv-legend-bg);
      color: var(--primary-text-color);
      border-radius: var(--jv-radius-sm);
      padding: 4px 8px;
      font-size: 11px;
      pointer-events: none;
      z-index: 400;
    }
    .tv-legend-item {
      display: flex;
      align-items: center;
      gap: 4px;
      color: var(--primary-text-color);
    }
    .tv-legend-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      display: inline-block;
    }
    /* The width of the card decides, not of the window: a card in a narrow
       column of a wide screen needs the small layout too. */
    .tv-stats-wrap {
      container-type: inline-size;
      margin-top: 8px;
    }
    .tv-stats {
      display: grid;
      grid-template-columns: repeat(var(--tv-cols, 4), minmax(0, 1fr));
      gap: 8px;
    }
    @container (max-width: 400px) {
      .tv-stats {
        grid-template-columns: repeat(var(--tv-cols-mobile, 2), minmax(0, 1fr));
      }
    }
    .tv-tile {
      /* Background composes two layers when a bar is present:
         1. Bar gradient overlay (top layer, opaque colored fill on left,
            track on right; supplied via --jv-bar-layer).
         2. Tile base color via color-mix (theme bg or per-row override,
            with alpha multiplier).
         When .has-bar is absent, --jv-bar-layer falls back to a transparent
         layer so the tile base shines through. */
      background:
        var(--jv-bar-layer, linear-gradient(transparent, transparent)),
        color-mix(
          in srgb,
          var(--jv-tile-bg-color, var(--jv-tile-bg))
            calc(var(--jv-tile-bg-alpha, 1) * 100%),
          transparent
        );
      border-radius: var(--jv-radius);
      padding: 8px 10px;
    }
    /* When color_target=value, the matched threshold colour rides on
       --jv-row-color which only the value text reads. Default fall-through
       is the tile's own primary text colour (no decoration). */
    .tv-tile.colored-value .tv-tile-value {
      color: var(--jv-row-color);
    }
    /* Trend arrow colours by sentiment. */
    .tv-trend {
      white-space: nowrap;
      font-weight: 500;
      margin: 0 4px;
      font-size: 13px;
    }
    .tv-trend-good {
      color: var(--success-color, #2a9d8f);
    }
    .tv-trend-bad {
      color: var(--error-color, #e63946);
    }
    .tv-trend-neutral {
      color: var(--secondary-text-color, #888);
    }
    .tv-tile-label .tv-trend ha-icon {
      --mdc-icon-size: 18px;
    }
    .tv-tile-label {
      font-size: 11px;
      color: var(--secondary-text-color);
      display: flex;
      align-items: center;
      gap: 4px;
    }
    /* Arrow, difference and label do not fit side by side in a narrow tile. */
    .tv-tile-label:has(.tv-trend) {
      flex-wrap: wrap;
    }
    .tv-tile-label ha-icon {
      --mdc-icon-size: 14px;
    }
    .tv-tile-value {
      font-size: 16px;
      font-weight: 500;
      margin-top: 2px;
    }
    .tv-empty {
      padding: 24px;
      text-align: center;
      color: var(--secondary-text-color);
    }
    .tv-empty ha-icon {
      --mdc-icon-size: 48px;
      margin-bottom: 8px;
    }
    .tv-empty-title {
      font-size: 16px;
      font-weight: 500;
      margin-bottom: 4px;
    }
  `;
  }
}
Jt([
  en({ attribute: !1 })
], Bt.prototype, "hass");
Jt([
  Zt()
], Bt.prototype, "config");
Jt([
  Zt()
], Bt.prototype, "index");
Jt([
  Zt()
], Bt.prototype, "trips");
Jt([
  ua(".tv-map")
], Bt.prototype, "mapEl");
Jt([
  Zt()
], Bt.prototype, "routeVersion");
customElements.get("journey-viewer-card") || (customElements.define("journey-viewer-card", Bt), window.customCards = window.customCards || [], window.customCards.push({
  type: "journey-viewer-card",
  name: "Journey Viewer",
  description: "Your trips one at a time, on a map with stats. For ha_toyota, or any sensor with a list of trips.",
  preview: !0
}), console.info(
  `%c JOURNEY-VIEWER-CARD %c v${Ga} `,
  "color: white; background: #1d8cf8; font-weight: 700;",
  "color: #1d8cf8; background: white; font-weight: 700;"
));
function Vi(u, n) {
  u.dispatchEvent(
    new CustomEvent("config-changed", {
      detail: { config: n },
      bubbles: !0,
      composed: !0
    })
  );
}
const ds = {
  select: {
    custom_value: !0,
    mode: "dropdown",
    options: [
      { value: "distance", label: "Distance (follows units)" },
      { value: "speed", label: "Speed (follows units)" },
      { value: "pace", label: "Pace (follows units)" },
      { value: "elevation", label: "Elevation (follows units)" },
      { value: "km", label: "Always kilometres" },
      { value: "mi", label: "Always miles" },
      { value: "mph", label: "Always mph" },
      { value: "L", label: "Litres" },
      { value: "duration", label: "Duration" },
      { value: "{v:.1f}", label: "1 decimal ({v:.1f})" },
      { value: "{v:.2f}", label: "2 decimals ({v:.2f})" },
      { value: "{v:.0%}", label: "Percent ({v:.0%})" }
    ]
  }
}, el = [
  { name: "title", selector: { text: {} } },
  {
    type: "grid",
    schema: [
      {
        name: "order",
        selector: {
          select: {
            options: [
              { value: "newest_first", label: "Newest first" },
              { value: "oldest_first", label: "Oldest first" }
            ]
          }
        }
      },
      { name: "default_index", selector: { number: { min: 0, mode: "box" } } },
      {
        name: "units",
        selector: {
          select: {
            options: [
              { value: "auto", label: "Auto (as set in Home Assistant)" },
              { value: "metric", label: "Kilometres" },
              { value: "imperial", label: "Miles" }
            ]
          }
        }
      }
    ]
  }
], il = [
  {
    type: "grid",
    schema: [
      { name: "show_counter", selector: { boolean: {} } },
      { name: "wrap", selector: { boolean: {} } },
      { name: "keyboard", selector: { boolean: {} } }
    ]
  }
], nl = [
  { name: "template", selector: { text: {} } }
], ol = [
  {
    type: "grid",
    schema: [
      {
        name: "height",
        selector: { number: { min: 120, max: 800, mode: "slider", step: 10 } }
      },
      {
        name: "padding_pct",
        selector: { number: { min: 0, max: 30, mode: "box" } }
      },
      {
        name: "gestures",
        selector: {
          select: {
            options: [
              { value: "locked", label: "Locked (page scrolls over map)" },
              { value: "enabled", label: "Enabled (pan & zoom)" }
            ]
          }
        }
      },
      {
        name: "tile_provider",
        selector: {
          select: {
            options: [
              { value: "auto", label: "OpenStreetMap, dark with a dark theme" },
              { value: "openstreetmap", label: "OpenStreetMap, always light" }
            ]
          }
        }
      },
      { name: "zoom_to_fit", selector: { boolean: {} } }
    ]
  },
  { name: "tile_url", selector: { text: {} } },
  { name: "attribution", selector: { text: {} } }
], sl = [
  {
    type: "grid",
    schema: [
      {
        name: "color_by",
        selector: {
          select: {
            options: [
              { value: "solid", label: "Solid colour" },
              { value: "ev", label: "EV vs combustion" },
              { value: "overspeed", label: "Overspeed" },
              { value: "highway", label: "Highway vs city" },
              { value: "mode", label: "Mode (multi-modal)" }
            ]
          }
        }
      },
      {
        name: "weight",
        selector: { number: { min: 1, max: 10, mode: "slider", step: 1 } }
      },
      {
        name: "opacity",
        selector: { number: { min: 0, max: 1, mode: "slider", step: 0.05 } }
      }
    ]
  }
], rl = [
  {
    type: "grid",
    schema: [
      { name: "label", required: !0, selector: { text: {} } },
      { name: "icon", selector: { icon: {} } }
    ]
  },
  {
    type: "grid",
    schema: [
      { name: "format", selector: ds },
      {
        name: "decimals",
        selector: { number: { min: 0, max: 6, mode: "box" } }
      }
    ]
  }
], al = [
  {
    type: "grid",
    schema: [
      { name: "key", required: !0, selector: { text: {} } },
      { name: "ratio_of", selector: { text: {} } }
    ]
  }
], ll = [
  {
    type: "grid",
    schema: [
      {
        name: "color_target",
        selector: {
          select: {
            options: [
              { value: "value", label: "Value text" },
              { value: "tile", label: "Tile background" }
            ]
          }
        }
      },
      {
        name: "color_mode",
        selector: {
          select: {
            options: [
              { value: "solid", label: "Solid" },
              { value: "gradient", label: "Gradient" }
            ]
          }
        }
      }
    ]
  }
], hl = [
  {
    type: "grid",
    schema: [
      {
        name: "value",
        required: !0,
        selector: { number: { mode: "box", step: 0.01 } }
      },
      // Plain text, NOT type:"color": color pickers only emit hex, which
      // would mangle var(--error-color)-style values the README documents.
      { name: "color", selector: { text: {} } },
      { name: "icon", selector: { icon: {} } }
    ]
  }
], ul = [
  { name: "max", selector: { text: {} } },
  {
    type: "grid",
    schema: [
      { name: "color", selector: { text: {} } },
      { name: "track", selector: { text: {} } }
    ]
  }
], cl = [
  {
    type: "grid",
    schema: [
      {
        name: "position",
        selector: {
          select: {
            options: [
              { value: "after_value", label: "After value" },
              { value: "before_value", label: "Before value" },
              { value: "replace_icon", label: "Replace icon" }
            ]
          }
        }
      },
      { name: "show_delta", selector: { boolean: {} } },
      { name: "invert", selector: { boolean: {} } }
    ]
  },
  { name: "format", selector: ds }
], dl = [
  // Entity first: it's the one required action for a working card.
  { name: "entity", selector: { entity: {} } },
  {
    type: "grid",
    schema: [
      { name: "name", required: !0, selector: { text: {} } },
      { name: "icon", selector: { icon: {} } }
    ]
  },
  // Plain text so CSS vars / named colors survive round-tripping.
  { name: "color", selector: { text: {} } }
], sn = [
  {
    id: "toyota",
    label: "Toyota (ha_toyota)"
    // Card defaults - both keys deleted from YAML.
  },
  {
    id: "strava",
    label: "Strava (ha_strava 4.3.1+)",
    route_service: "ha_strava.get_activity_route",
    route_service_data: { activity_id: "$trip_id" }
  },
  {
    id: "none",
    label: "None (routes inline / no route)",
    route_service: null
  },
  {
    id: "custom",
    label: "Custom service…"
  }
];
function fl(u, n) {
  const s = Object.keys(u ?? {}), a = Object.keys(n ?? {});
  return s.length === a.length && s.every((l) => u[l] === n?.[l]);
}
function Vo(u) {
  const n = u.route_service === "toyota.get_trip_route" ? void 0 : u.route_service === "" ? null : u.route_service;
  for (const s of sn)
    if (s.id !== "custom" && s.route_service === n && fl(s.route_service_data, u.route_service_data))
      return s.id;
  return "custom";
}
const pl = [
  { name: "route_service", selector: { text: {} } }
], ml = [
  { name: "title", selector: { text: {} } },
  { name: "body", selector: { text: { multiline: !0 } } },
  { name: "icon", selector: { icon: {} } }
], qo = {
  top: { units: "auto" },
  pagination: Ve,
  map: nn,
  "map.polyline": qe
}, _l = {
  template: `Tokens: ${us.join(" ")}`,
  tile_url: "Example: https://tiles.example.com/{z}/{x}/{y}.png. Replaces the map style above.",
  route_service: "Blank falls back to the default Toyota service; pick the None preset to disable route loading."
}, gl = {
  title: "Title",
  order: "Trip order",
  units: "Units",
  default_index: "Default trip index",
  position: "Position",
  show_counter: "Show counter",
  wrap: "Wrap at edges",
  keyboard: "Keyboard arrows",
  template: "Label template",
  height: "Map height (px)",
  padding_pct: "Fit padding (px)",
  gestures: "Gestures",
  tile_provider: "Map style",
  tile_url: "Own tile URL (optional)",
  attribution: "Credit for own tiles",
  zoom_to_fit: "Zoom to fit route",
  color_by: "Colour by",
  weight: "Line weight",
  opacity: "Line opacity",
  body: "Body",
  icon: "Icon",
  name: "Name",
  entity: "Entity",
  color: "Colour",
  route_service: "Route service (domain.service)",
  route_preset: "Route loading",
  label: "Label",
  format: "Format",
  decimals: "Decimals",
  key: "Key (dot-path)",
  ratio_of: "Ratio of (dot-path, optional)",
  stat_id: "Stat",
  color_target: "Colour target",
  color_mode: "Colour mode",
  value: "Value (>=)",
  max: "Max (number or dot-path)",
  track: "Track colour",
  show_delta: "Show numeric delta",
  invert: "Invert (lower = better)"
};
var vl = Object.defineProperty, ei = (u, n, s, a) => {
  for (var l = void 0, c = u.length - 1, f; c >= 0; c--)
    (f = u[c]) && (l = f(n, s, l) || l);
  return l && vl(n, s, l), l;
};
function yl() {
  (!customElements.get("ha-form") || !customElements.get("hui-card-features-editor")) && customElements.get("hui-tile-card")?.getConfigElement?.(), customElements.get("ha-entity-picker") || customElements.get("hui-entities-card")?.getConfigElement?.();
}
const bl = [
  {
    name: "route_preset",
    selector: {
      select: {
        mode: "dropdown",
        options: sn.map((u) => ({ value: u.id, label: u.label }))
      }
    }
  }
], wl = [
  {
    name: "stat_id",
    selector: {
      select: {
        mode: "dropdown",
        options: It.map((u) => ({ value: u.id, label: u.label }))
      }
    }
  }
], xl = ["route_service", "route_service_data"];
function Go(u, n) {
  return new Set([...u].filter((s) => s !== n).map((s) => s > n ? s - 1 : s));
}
function Ko(u, n, s) {
  return new Set([...u].map((a) => a === n ? s : a === s ? n : a));
}
class Xt extends Kt {
  constructor() {
    super(...arguments), this._customRouteRows = /* @__PURE__ */ new Set(), this._customStatRows = /* @__PURE__ */ new Set(), this._onSectionChange = (n) => (s) => {
      if (!this._config) return;
      const a = s.detail?.value ?? {}, l = this._mergeAtPath(this._config, n, a);
      this._config = l, Vi(this, l);
    }, this._computeLabel = (n) => gl[n.name] ?? n.name, this._computeHelper = (n) => _l[n.name], this._onSourcePresetChange = (n, s) => {
      if (!this._config) return;
      const a = s.detail?.value ?? {}, l = sn.find((_) => _.id === a.route_preset);
      if (!l) return;
      const c = [...this._config.sources ?? []], f = { ...c[n] }, g = new Set(this._customRouteRows);
      l.id === "custom" ? (g.add(n), Vo(f) !== "custom" && delete f.route_service, delete f.route_service_data) : (g.delete(n), l.route_service !== void 0 ? f.route_service = l.route_service : delete f.route_service, l.route_service_data ? f.route_service_data = l.route_service_data : delete f.route_service_data), this._customRouteRows = g, c[n] = f, this._updateSources(c);
    }, this._onSourceRouteServiceChange = (n, s) => {
      if (!this._config) return;
      const a = s.detail?.value ?? {}, l = [...this._config.sources ?? []], c = { ...l[n] };
      a.route_service ? c.route_service = a.route_service : delete c.route_service, l[n] = c, this._updateSources(l);
    }, this._onSourceChange = (n, s) => {
      if (!this._config) return;
      const a = s.detail?.value ?? {}, l = [...this._config.sources ?? []], c = l[n] ?? {}, f = this._stripEmpty({
        ...c,
        ...a
      });
      for (const g of xl)
        g in c ? f[g] = c[g] : delete f[g];
      l[n] = f, this._updateSources(l);
    }, this._addSource = () => {
      if (!this._config) return;
      const n = [...this._config.sources ?? []];
      n.push({ name: `Source ${n.length + 1}` }), this._updateSources(n);
    }, this._onRowStatChange = (n, s) => {
      if (!this._config) return;
      const a = s.detail?.value ?? {};
      if (!a.stat_id) return;
      const l = It.find((w) => w.id === a.stat_id);
      if (!l) return;
      const c = new Set(this._customStatRows);
      if (l.id === "__custom__") {
        this._customStatRows = c.add(n);
        return;
      }
      c.delete(n), this._customStatRows = c;
      const f = [...this._config.stats_grid?.rows ?? []], g = f[n] ?? { label: "" }, _ = { ...g }, y = Fo(g.key, g.ratio_of);
      _.key = l.key, l.ratio_of ? _.ratio_of = l.ratio_of : delete _.ratio_of;
      const x = (w, $) => w == null || w === "" || w === $;
      x(_.label, y.label) && (_.label = l.label), (x(_.format, y.defaultFormat) || _.format === y.legacyFormat) && (l.defaultFormat ? _.format = l.defaultFormat : delete _.format), x(_.icon, y.defaultIcon) && (l.defaultIcon ? _.icon = l.defaultIcon : delete _.icon), x(_.decimals, y.defaultDecimals) && (l.defaultDecimals != null ? _.decimals = l.defaultDecimals : delete _.decimals), f[n] = _, this._updateRows(f);
    }, this._onRowFieldsChange = (n, s) => {
      if (!this._config) return;
      const a = s.detail?.value ?? {}, l = [...this._config.stats_grid?.rows ?? []], f = { ...l[n] ?? { label: "" }, ...this._stripEmpty(a) };
      for (const [g, _] of Object.entries(a))
        (_ === "" || _ == null) && delete f[g];
      f.label ??= "", l[n] = f, this._updateRows(l);
    }, this._addRow = () => {
      if (!this._config) return;
      const n = [...this._config.stats_grid?.rows ?? []], s = It[0];
      n.push({
        key: s.key,
        label: s.label,
        format: s.defaultFormat,
        icon: s.defaultIcon,
        decimals: s.defaultDecimals
      }), this._updateRows(n);
    };
  }
  connectedCallback() {
    super.connectedCallback(), yl();
  }
  setConfig(n) {
    this._config = n;
  }
  _mergeAtPath(n, s, a) {
    const l = this._stripEmpty(a), c = (y) => {
      for (const x of Object.keys(a)) x in l || delete y[x];
      return y;
    }, f = (y) => {
      const x = qo[s];
      if (x)
        for (const [w, $] of Object.entries(x))
          y[w] === $ && delete y[w];
      return y;
    }, g = n;
    let _;
    if (s === "top")
      _ = c(f({ ...g, ...l }));
    else if (s === "map.polyline") {
      const y = { ...g.map ?? {} }, x = c(
        f({
          ...y.polyline ?? {},
          ...l
        })
      );
      Object.keys(x).length ? y.polyline = x : delete y.polyline, _ = { ...g, map: y }, Object.keys(y).length || delete _.map;
    } else {
      const y = c(
        f({
          ...g[s] ?? {},
          ...l
        })
      );
      _ = { ...g }, Object.keys(y).length ? _[s] = y : delete _[s];
    }
    return _;
  }
  _stripEmpty(n) {
    const s = {};
    for (const [a, l] of Object.entries(n))
      l === void 0 || l === "" || l === null || (s[a] = l);
    return s;
  }
  _renderForm(n, s, a) {
    const l = {
      ...qo[a],
      ...s ?? {}
    };
    return M`
      <ha-form
        .hass=${this.hass}
        .data=${l}
        .schema=${n}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${this._onSectionChange(a)}
      ></ha-form>
    `;
  }
  // ─── Render ────────────────────────────────────────────────────────────
  render() {
    if (!this._config) return z;
    const n = this._config, s = {
      title: n.title,
      order: n.order,
      units: n.units,
      default_index: n.default_index
    };
    return M`
      <div class="jve-root">
        ${this._renderForm(el, s, "top")}

        ${this._section(
      "Sources",
      this._renderSources(n.sources ?? []),
      // Expanded by default: picking a source entity is the one action a
      // fresh card needs, so don't hide it behind a collapsed panel.
      !0
    )}

        ${this._section(
      "Pagination",
      this._renderForm(il, n.pagination, "pagination")
    )}
        ${this._section(
      "Trip label",
      this._renderForm(nl, n.label, "label")
    )}
        ${this._section(
      "Map",
      M`
            ${this._renderForm(
        ol,
        // Retired values and aliases are not in the list of options.
        { ...n.map, tile_provider: ss(n.map?.tile_provider) },
        "map"
      )}
            <div class="jve-subhead">Polyline</div>
            ${this._renderForm(sl, n.map?.polyline, "map.polyline")}
          `
    )}

        ${this._section(
      "Stats grid rows",
      this._renderRows(n.stats_grid?.rows ?? [])
    )}

        ${this._section(
      "Empty state",
      this._renderForm(ml, n.empty_state, "empty_state")
    )}
      </div>
    `;
  }
  _section(n, s, a = !1) {
    return M`
      <ha-expansion-panel outlined header=${n} .expanded=${a}>
        <div class="jve-body">${s}</div>
      </ha-expansion-panel>
    `;
  }
  // ─── Sources list builder ──────────────────────────────────────────────
  _renderSources(n) {
    return M`
      <div class="jve-list">
        ${n.map((s, a) => this._renderSourceRow(s, a, n.length))}
        <div class="jve-list-actions">
          <ha-button @click=${this._addSource}>+ Add source</ha-button>
        </div>
      </div>
    `;
  }
  _renderSourceRow(n, s, a) {
    return M`
      <div class="jve-row">
        <div class="jve-row-head">
          <span class="jve-row-title">
            ${n.name || `Source ${s + 1}`}
            ${n.entity ? M`<span class="jve-row-sub">${n.entity}</span>` : z}
          </span>
          <div class="jve-row-controls">
            <ha-icon-button
              .disabled=${s === 0}
              .path=${"M7,15L12,10L17,15H7Z"}
              @click=${() => this._moveSource(s, -1)}
              label="Move up"
            ></ha-icon-button>
            <ha-icon-button
              .disabled=${s === a - 1}
              .path=${"M7,10L12,15L17,10H7Z"}
              @click=${() => this._moveSource(s, 1)}
              label="Move down"
            ></ha-icon-button>
            <ha-icon-button
              .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}
              @click=${() => this._removeSource(s)}
              label="Remove"
            ></ha-icon-button>
          </div>
        </div>
        <ha-form
          .hass=${this.hass}
          .data=${n}
          .schema=${dl}
          .computeLabel=${this._computeLabel}
          @value-changed=${(l) => this._onSourceChange(s, l)}
        ></ha-form>
        ${this._renderRoutePreset(n, s)}
      </div>
    `;
  }
  /** Route-loading preset select + a free-text service field when Custom. */
  _renderRoutePreset(n, s) {
    const a = this._customRouteRows.has(s) ? "custom" : Vo(n);
    return M`
      <ha-form
        .hass=${this.hass}
        .data=${{ route_preset: a }}
        .schema=${bl}
        .computeLabel=${this._computeLabel}
        @value-changed=${(l) => this._onSourcePresetChange(s, l)}
      ></ha-form>
      ${a === "custom" ? M`<ha-form
            .hass=${this.hass}
            .data=${{ route_service: n.route_service ?? "" }}
            .schema=${pl}
            .computeLabel=${this._computeLabel}
            .computeHelper=${this._computeHelper}
            @value-changed=${(l) => this._onSourceRouteServiceChange(s, l)}
          ></ha-form>` : z}
    `;
  }
  _removeSource(n) {
    if (!this._config) return;
    const s = (this._config.sources ?? []).filter((a, l) => l !== n);
    this._customRouteRows = Go(this._customRouteRows, n), this._updateSources(s);
  }
  _moveSource(n, s) {
    if (!this._config) return;
    const a = [...this._config.sources ?? []], l = n + s;
    l < 0 || l >= a.length || ([a[n], a[l]] = [a[l], a[n]], this._customRouteRows = Ko(this._customRouteRows, n, l), this._updateSources(a));
  }
  _updateSources(n) {
    if (!this._config) return;
    const s = { ...this._config, sources: n };
    this._config = s, Vi(this, s);
  }
  // ─── Stats rows builder ────────────────────────────────────────────────
  _renderRows(n) {
    return M`
      <div class="jve-list">
        ${n.map((s, a) => this._renderRowCard(s, a, n.length))}
        <div class="jve-list-actions">
          <ha-button @click=${this._addRow}>+ Add row</ha-button>
        </div>
      </div>
    `;
  }
  _renderRowCard(n, s, a) {
    const l = this._customStatRows.has(s) ? "__custom__" : Fo(n.key, n.ratio_of).id;
    return M`
      <div class="jve-row">
        <div class="jve-row-head">
          <span class="jve-row-title">
            ${n.label || `Row ${s + 1}`}
            <span class="jve-row-sub">
              ← ${n.key || "(custom)"}${n.ratio_of ? M` ÷ ${n.ratio_of}` : z}
            </span>
          </span>
          <div class="jve-row-controls">
            <ha-icon-button
              .disabled=${s === 0}
              .path=${"M7,15L12,10L17,15H7Z"}
              @click=${() => this._moveRow(s, -1)}
              label="Move up"
            ></ha-icon-button>
            <ha-icon-button
              .disabled=${s === a - 1}
              .path=${"M7,10L12,15L17,10H7Z"}
              @click=${() => this._moveRow(s, 1)}
              label="Move down"
            ></ha-icon-button>
            <ha-icon-button
              .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}
              @click=${() => this._removeRow(s)}
              label="Remove"
            ></ha-icon-button>
          </div>
        </div>
        <ha-form
          .hass=${this.hass}
          .data=${{ stat_id: l }}
          .schema=${wl}
          .computeLabel=${this._computeLabel}
          @value-changed=${(c) => this._onRowStatChange(s, c)}
        ></ha-form>
        ${l === "__custom__" ? M`<ha-form
              .hass=${this.hass}
              .data=${{ key: n.key ?? "", ratio_of: n.ratio_of ?? "" }}
              .schema=${al}
              .computeLabel=${this._computeLabel}
              @value-changed=${(c) => this._onRowFieldsChange(s, c)}
            ></ha-form>` : z}
        <ha-form
          .hass=${this.hass}
          .data=${{
      label: n.label,
      icon: n.icon,
      format: n.format,
      decimals: n.decimals
    }}
          .schema=${rl}
          .computeLabel=${this._computeLabel}
          @value-changed=${(c) => this._onRowFieldsChange(s, c)}
        ></ha-form>

        ${this._subPanel(
      "Thresholds",
      M`
            ${(n.thresholds ?? []).map(
        (c, f) => this._renderThreshold(s, f, c, n.thresholds.length)
      )}
            <div class="jve-list-actions">
              <ha-button @click=${() => this._addThreshold(s)}
                >+ Add threshold</ha-button
              >
            </div>
            <ha-form
              .hass=${this.hass}
              .data=${{
        color_target: n.color_target ?? "value",
        color_mode: n.color_mode ?? "solid"
      }}
              .schema=${ll}
              .computeLabel=${this._computeLabel}
              @value-changed=${(c) => this._onRowFieldsChange(s, c)}
            ></ha-form>
          `
    )}
        ${this._subPanel(
      "Bar background",
      M`
            <ha-form
              .hass=${this.hass}
              .data=${n.bar ?? {}}
              .schema=${ul}
              .computeLabel=${this._computeLabel}
              @value-changed=${(c) => this._onBarChange(s, c)}
            ></ha-form>
          `
    )}
        ${this._subPanel(
      "Trend",
      M`
            <ha-form
              .hass=${this.hass}
              .data=${n.trend ?? {}}
              .schema=${cl}
              .computeLabel=${this._computeLabel}
              @value-changed=${(c) => this._onTrendChange(s, c)}
            ></ha-form>
          `
    )}
      </div>
    `;
  }
  _subPanel(n, s) {
    return M`
      <ha-expansion-panel outlined header=${n} class="jve-subpanel">
        <div class="jve-subpanel-body">${s}</div>
      </ha-expansion-panel>
    `;
  }
  // ─── Thresholds ────────────────────────────────────────────────────────
  _renderThreshold(n, s, a, l) {
    return M`
      <div class="jve-threshold">
        <div class="jve-threshold-head">
          <span class="jve-threshold-tag">Threshold ${s + 1}</span>
          <div class="jve-row-controls">
            <ha-icon-button
              .disabled=${s === 0}
              .path=${"M7,15L12,10L17,15H7Z"}
              @click=${() => this._moveThreshold(n, s, -1)}
              label="Move up"
            ></ha-icon-button>
            <ha-icon-button
              .disabled=${s === l - 1}
              .path=${"M7,10L12,15L17,10H7Z"}
              @click=${() => this._moveThreshold(n, s, 1)}
              label="Move down"
            ></ha-icon-button>
            <ha-icon-button
              .path=${"M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z"}
              @click=${() => this._removeThreshold(n, s)}
              label="Remove"
            ></ha-icon-button>
          </div>
        </div>
        <ha-form
          .hass=${this.hass}
          .data=${a}
          .schema=${hl}
          .computeLabel=${this._computeLabel}
          @value-changed=${(c) => this._onThresholdChange(n, s, c)}
        ></ha-form>
      </div>
    `;
  }
  _addThreshold(n) {
    if (!this._config) return;
    const s = [...this._config.stats_grid?.rows ?? []], a = s[n], l = [...a.thresholds ?? []], c = l[l.length - 1];
    l.push({ value: (c?.value ?? -1) + 1 }), s[n] = { ...a, thresholds: l }, this._updateRows(s);
  }
  _removeThreshold(n, s) {
    if (!this._config) return;
    const a = [...this._config.stats_grid?.rows ?? []], l = a[n], c = (l.thresholds ?? []).filter((f, g) => g !== s);
    a[n] = {
      ...l,
      ...c.length ? { thresholds: c } : {}
    }, c.length || delete a[n].thresholds, this._updateRows(a);
  }
  _moveThreshold(n, s, a) {
    if (!this._config) return;
    const l = [...this._config.stats_grid?.rows ?? []], c = l[n], f = [...c.thresholds ?? []], g = s + a;
    g < 0 || g >= f.length || ([f[s], f[g]] = [f[g], f[s]], l[n] = { ...c, thresholds: f }, this._updateRows(l));
  }
  _onThresholdChange(n, s, a) {
    if (!this._config) return;
    const l = a.detail?.value ?? {}, c = [...this._config.stats_grid?.rows ?? []], f = c[n], g = [...f.thresholds ?? []];
    g[s] = { ...g[s], ...l }, l.color || delete g[s].color, l.icon || delete g[s].icon, c[n] = { ...f, thresholds: g }, this._updateRows(c);
  }
  // ─── Bar / Trend sub-objects ───────────────────────────────────────────
  _onBarChange(n, s) {
    if (!this._config) return;
    const a = s.detail?.value ?? {}, l = [...this._config.stats_grid?.rows ?? []], c = l[n], f = this._stripEmpty(a);
    l[n] = Object.keys(f).length ? { ...c, bar: f } : (() => {
      const { bar: g, ..._ } = c;
      return _;
    })(), this._updateRows(l);
  }
  _onTrendChange(n, s) {
    if (!this._config) return;
    const a = s.detail?.value ?? {}, l = [...this._config.stats_grid?.rows ?? []], c = l[n], f = this._stripEmpty(a);
    l[n] = Object.values(f).some((g) => g !== !1) ? { ...c, trend: f } : (() => {
      const { trend: g, ..._ } = c;
      return _;
    })(), this._updateRows(l);
  }
  _removeRow(n) {
    if (!this._config) return;
    const s = (this._config.stats_grid?.rows ?? []).filter((a, l) => l !== n);
    this._customStatRows = Go(this._customStatRows, n), this._updateRows(s);
  }
  _moveRow(n, s) {
    if (!this._config) return;
    const a = [...this._config.stats_grid?.rows ?? []], l = n + s;
    l < 0 || l >= a.length || ([a[n], a[l]] = [a[l], a[n]], this._customStatRows = Ko(this._customStatRows, n, l), this._updateRows(a));
  }
  _updateRows(n) {
    if (!this._config) return;
    const s = { ...this._config.stats_grid ?? { rows: [] }, rows: n }, a = { ...this._config, stats_grid: s };
    this._config = a, Vi(this, a);
  }
  static {
    this.styles = Xo`
    :host {
      display: block;
    }
    .jve-root {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    ha-expansion-panel {
      --expansion-panel-summary-padding: 0 12px;
      --expansion-panel-content-padding: 0;
    }
    .jve-body {
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .jve-subhead {
      font-weight: 600;
      font-size: 0.85rem;
      color: var(--secondary-text-color);
      margin-top: 4px;
    }
    .jve-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .jve-list-actions {
      display: flex;
      justify-content: flex-end;
    }
    .jve-row {
      border: 1px solid var(--divider-color, #333);
      border-radius: 8px;
      padding: 8px 12px 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .jve-row-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .jve-row-title {
      font-weight: 600;
      font-size: 0.95rem;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }
    .jve-row-sub {
      font-weight: 400;
      font-size: 0.8rem;
      color: var(--secondary-text-color);
    }
    .jve-row-controls {
      display: flex;
      gap: 0;
    }
    .jve-subpanel {
      --expansion-panel-summary-padding: 0 8px;
      --expansion-panel-content-padding: 0;
      margin-top: 4px;
    }
    .jve-subpanel-body {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 8px;
    }
    .jve-threshold {
      display: flex;
      flex-direction: column;
      gap: 4px;
      border: 1px dashed var(--divider-color, #333);
      border-radius: 6px;
      padding: 4px 8px 8px;
    }
    .jve-threshold-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .jve-threshold-tag {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--secondary-text-color);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
  `;
  }
}
ei([
  en({ attribute: !1 })
], Xt.prototype, "hass");
ei([
  Zt()
], Xt.prototype, "_config");
ei([
  Zt()
], Xt.prototype, "_customRouteRows");
ei([
  Zt()
], Xt.prototype, "_customStatRows");
customElements.get("journey-viewer-card-editor") || customElements.define("journey-viewer-card-editor", Xt);
const Pl = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  JourneyViewerCardEditor: Xt
}, Symbol.toStringTag, { value: "Module" }));
export {
  Bt as JourneyViewerCard
};
//# sourceMappingURL=journey-viewer-card.js.map
