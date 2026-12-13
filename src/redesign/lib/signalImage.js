import { B8, FINE, REDUCE, TOK, cover, loadImg, make, tween } from "./env";

// SignalImage: draws the image onto a canvas as soon as it loads, in original colour or
// grey for `rest: "gray"`. Grey images dissolve to colour on hover in Bayer order.
// Framework-agnostic; see SignalImage.js for the React wrapper.
//
// opts: src, cell, cellSm (hover dissolve cell size), focus [x, y], fit ("cover" |
// "contain"), inset, invert (line art shown inverted in dark theme), rest ("color" |
// "gray"), hover (colour reveal), ratio ("natural" sizes the box to the image), minRatio,
// gContrast, gBright.
export default class Signal {
  static all = new Set();

  constructor(el, opts) {
    this.el = el;
    this.o = opts;
    this.cell = (window.innerWidth < 768 && opts.cellSm) || opts.cell || 3;
    [this.fx, this.fy] = opts.focus || [0.5, 0.5];
    this.fit = opts.fit || "cover";
    // inverted line art (the Kafka diagrams) rests as inverted grey and never flips back to the white original
    this.rest = opts.rest === "gray" || opts.invert ? "gray" : "color";
    this.gContrast = opts.gContrast ?? 1.08;
    this.gBright = opts.gBright ?? 0;
    this.hover = FINE && !REDUCE && opts.hover !== false && this.rest === "gray" && !opts.invert;
    this.cp = 0; // hover colour progress
    this.token = { cancelled: false };

    this.canvas = make("canvas");
    this.canvas.setAttribute("aria-hidden", "true");
    el.append(this.canvas);
    this.ctx = this.canvas.getContext("2d");
    Signal.all.add(this);

    this.ro = new ResizeObserver(() => this.img && this.layout());
    this.ro.observe(el);

    loadImg(opts.src).then((img) => {
      if (this.dead) return;
      this.img = img;
      if (opts.ratio === "natural") {
        // keep screenshots uncropped; very tall ones are contained in a wider box
        const r = img.naturalWidth / img.naturalHeight, min = opts.minRatio || 0.62;
        el.style.aspectRatio = String(Math.max(r, min));
        if (r < min) this.fit = "contain";
      }
      this.layout(true);
    }).catch(() => el.classList.add("signal-missing"));

    if (this.hover) {
      this.onEnter = () => this.colour(1);
      this.onLeave = () => this.colour(0);
      el.addEventListener("pointerenter", this.onEnter);
      el.addEventListener("pointerleave", this.onLeave);
    }
  }

  destroy() {
    this.dead = true;
    this.token.cancelled = true;
    this.ro.disconnect();
    if (this.onEnter) {
      this.el.removeEventListener("pointerenter", this.onEnter);
      this.el.removeEventListener("pointerleave", this.onLeave);
    }
    this.canvas.remove();
    Signal.all.delete(this);
  }

  inverted() { return this.rest !== "color" && this.o.invert && TOK.dark; }

  colour(to) {
    const from = this.cp, id = (this.cpRun = (this.cpRun || 0) + 1);
    tween(Math.abs(to - from) * 420 + 1, (t) => {
      if (id === this.cpRun && !this.dead) { this.cp = from + (to - from) * t; this.draw(); }
    }, (t) => t, this.token);
  }

  layout(force) {
    const r = this.el.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (!force && w === this.w && h === this.h) return;
    this.w = w; this.h = h;
    const dpr = (this.dpr = Math.min(window.devicePixelRatio || 1, 2));
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.cw = Math.ceil(w / this.cell);
    this.ch = Math.ceil(h / this.cell);
    const iw = this.img.naturalWidth, ih = this.img.naturalHeight;
    if (this.fit === "contain") {
      const s = Math.min(w / iw, h / ih) * (this.o.inset || 0.84), dw = iw * s, dh = ih * s;
      this.dest = [(w - dw) / 2, (h - dh) / 2, dw, dh];
      this.crop = [0, 0, iw, ih];
    } else {
      this.crop = cover(iw, ih, w, h, this.fx, this.fy);
      this.dest = [0, 0, w, h];
    }
    if (this.rest === "gray") this.buildGray();
    if (this.hover || this.rest === "color") this.buildColor();
    this.draw();
  }

  buildColor() {
    const c = this.color || (this.color = make("canvas"));
    c.width = this.canvas.width; c.height = this.canvas.height;
    const cx = c.getContext("2d");
    cx.imageSmoothingQuality = "high";
    cx.drawImage(this.img, ...this.crop, ...this.dest.map((v) => v * this.dpr));
  }

  // True-tone grey mapped onto the ink..paper range.
  buildGray() {
    const W = this.canvas.width, H = this.canvas.height;
    const g = this.gray || (this.gray = make("canvas"));
    g.width = W; g.height = H;
    const gx = g.getContext("2d", { willReadFrequently: true });
    gx.imageSmoothingQuality = "high";
    gx.clearRect(0, 0, W, H);
    gx.drawImage(this.img, ...this.crop, ...this.dest.map((v) => v * this.dpr));
    const im = gx.getImageData(0, 0, W, H), d = im.data;
    const inv = this.inverted(), a = TOK.ink, b = TOK.paper;
    for (let j = 0; j < d.length; j += 4) {
      if (d[j + 3] < 8) continue;
      let l = ((0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]) / 255) * (d[j + 3] / 255);
      l = Math.min(1, Math.max(0, (l - 0.5) * this.gContrast + 0.5 + this.gBright));
      if (inv) l = 1 - l;
      d[j] = a[0] + (b[0] - a[0]) * l; d[j + 1] = a[1] + (b[1] - a[1]) * l; d[j + 2] = a[2] + (b[2] - a[2]) * l; d[j + 3] = 255;
    }
    gx.putImageData(im, 0, 0);
  }

  draw() {
    if (!this.dest || this.dead) return;
    const { ctx, dpr, cell } = this, W = this.canvas.width, H = this.canvas.height;
    ctx.clearRect(0, 0, W, H);
    const base = this.rest === "color" ? this.color : this.gray;
    if (base) ctx.drawImage(base, 0, 0);
    if (this.color && this.cp > 0 && this.rest === "gray") {
      // hover: colour dissolves in over the grey, Bayer order
      const m = this.cmask || (this.cmask = make("canvas")), mx = m.getContext("2d");
      if (m.width !== this.cw || m.height !== this.ch) { m.width = this.cw; m.height = this.ch; this.cmData = mx.createImageData(this.cw, this.ch); }
      const md = this.cmData.data;
      for (let y = 0; y < this.ch; y++) for (let x = 0; x < this.cw; x++) md[(y * this.cw + x) * 4 + 3] = B8[((y & 7) << 3) | (x & 7)] < this.cp ? 255 : 0;
      mx.putImageData(this.cmData, 0, 0);
      const o = this.cbuf || (this.cbuf = make("canvas")), ox = o.getContext("2d");
      if (o.width !== W || o.height !== H) { o.width = W; o.height = H; }
      ox.globalCompositeOperation = "source-over";
      ox.clearRect(0, 0, W, H);
      ox.drawImage(this.color, 0, 0);
      ox.globalCompositeOperation = "destination-in";
      ox.imageSmoothingEnabled = false;
      ox.drawImage(m, 0, 0, this.cw * cell * dpr, this.ch * cell * dpr);
      ctx.drawImage(o, 0, 0);
    }
  }

  retheme() {
    if (!this.dest) return;
    if (this.gray) this.buildGray();
    this.draw();
  }
}
