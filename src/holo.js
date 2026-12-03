// Holographic sound-wave background (WebGL), after Wrapped 2026:
// chromatic rings pulse in from the top and bottom edges over near-black,
// with film grain. Each mood eases to its own colours, ring strength and speed.
// Falls back to a CSS gradient if WebGL isn't available.

const hex = (h) => {
    const n = parseInt(h.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

// a, b, c = ring colours; base = background; top/bot = ring strength; speed; accent = text colour
export const moods = {
    lime:   { a: '#B8F23B', b: '#6A4DFF', c: '#2B7BFF', base: '#121212', top: 1.0, bot: 1.0, speed: 1.0, accent: '#C8F55A' },
    violet: { a: '#8A7BFF', b: '#3D5AFE', c: '#FF5DA8', base: '#141218', top: 0.9, bot: 0.8, speed: 0.8, accent: '#A99CFF' },
    coral:  { a: '#FF5A4E', b: '#38E08A', c: '#3E7BFF', base: '#161211', top: 1.0, bot: 0.9, speed: 1.1, accent: '#FF8A70' },
    cyan:   { a: '#4FE3FF', b: '#2B7BFF', c: '#B8F23B', base: '#101416', top: 0.9, bot: 1.0, speed: 0.9, accent: '#7CE7FF' },
    gold:   { a: '#FFB347', b: '#FF5DA8', c: '#7B61FF', base: '#15110E', top: 0.9, bot: 1.0, speed: 0.9, accent: '#FFC86B' },
    quiet:  { a: '#5B6BCF', b: '#2C3E8F', c: '#8C7BD9', base: '#0E0F14', top: 0.35, bot: 0.5, speed: 0.35, accent: '#C9C2F0' }
};

// Older mood names used by the questions screens.
const alias = { home: 'lime', loading: 'lime', everyday: 'lime', moments: 'violet', letter: 'gold', sweet: 'gold', bitter: 'violet', balance: 'violet', pink: 'coral', receipt: 'cyan' };
export const resolveMood = (m) => moods[m] ? m : (alias[m] || 'lime');

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec3 uBase;
uniform float uTop; uniform float uBot;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 pal(float x){
    x = fract(x);
    vec3 c = mix(uA, uB, smoothstep(0.0, 0.45, x));
    c = mix(c, uC, smoothstep(0.45, 0.8, x));
    return mix(c, uA, smoothstep(0.8, 1.0, x));
}

float field(vec2 p, vec2 c, float t){
    vec2 d = p - c;
    d.x *= 0.58;
    float r = length(d);
    r += 0.05 * sin(d.x * 6.5 + t * 0.8) + 0.03 * sin(d.x * 14.0 - t * 1.2) + 0.02 * sin(d.y * 8.0 + t * 0.6);
    return r;
}

vec3 waves(vec2 p, vec2 c, float t, float strength){
    vec3 col = vec3(0.0);
    for (int k = 0; k < 3; k++) {
        float r = field(p, c, t) + float(k) * 0.014;      // chromatic split
        float band = pow(0.5 + 0.5 * sin(r * 24.0 - t * 1.4), 2.6);
        float fall = smoothstep(0.92, 0.18, r);
        vec3 pc = pal(r * 1.6 - t * 0.04);
        col[k] += band * fall * strength * pc[k] * 1.15;
    }
    return col;
}

void main(){
    vec2 uv = gl_FragCoord.xy / uRes;
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(uv.x * aspect, uv.y);
    float t = uTime;
    vec3 col = uBase;
    col += waves(p, vec2(0.5 * aspect, 1.16), t, uTop);
    col += waves(p, vec2(0.5 * aspect, -0.16), t + 3.7, uBot);
    col += (hash(gl_FragCoord.xy + fract(uTime * 7.0) * 91.0) - 0.5) * 0.07;   // grain
    gl_FragColor = vec4(col, 1.0);
}`;

const lerp = (a, b, k) => a + (b - a) * k;

export class Holo {
    constructor(canvas, { mood = 'lime', still = false } = {}) {
        this.canvas = canvas;
        this.still = still;
        this.cur = this.target = this.params(resolveMood(mood));
        this.t = 4 + Math.random() * 10;
        this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false });
        if (!gl) {
            canvas.classList.add('holo-fallback');
            return;
        }
        this.gl = gl;
        this.prog = this.program(VERT, FRAG);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(this.prog, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        this.u = Object.fromEntries(['uRes', 'uTime', 'uA', 'uB', 'uC', 'uBase', 'uTop', 'uBot']
            .map(n => [n, gl.getUniformLocation(this.prog, n)]));
        this.resize = this.resize.bind(this);
        this.frame = this.frame.bind(this);
        this.resize();
        if (still) { this.draw(); return; }
        new ResizeObserver(this.resize).observe(canvas);
        this.last = performance.now();
        requestAnimationFrame(this.frame);
    }

    params(name) {
        const m = moods[name];
        return { a: hex(m.a), b: hex(m.b), c: hex(m.c), base: hex(m.base), top: m.top, bot: m.bot, speed: m.speed };
    }

    program(vs, fs) {
        const gl = this.gl;
        const mk = (type, src) => {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
            return s;
        };
        const p = gl.createProgram();
        gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
        gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
        gl.linkProgram(p);
        gl.useProgram(p);
        return p;
    }

    resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const scale = this.still ? 1 : 0.6; // soft field + grain: lower res looks the same, runs cool
        const w = Math.max(1, Math.round(this.canvas.clientWidth * dpr * scale));
        const h = Math.max(1, Math.round(this.canvas.clientHeight * dpr * scale));
        if (this.canvas.width !== w || this.canvas.height !== h) {
            this.canvas.width = w;
            this.canvas.height = h;
        }
        this.draw();
    }

    setMood(mood) {
        this.target = this.params(resolveMood(mood));
    }

    // Jump straight to the target (used for share images).
    settle() {
        this.cur = this.target;
        this.draw();
    }

    frame(now) {
        const dt = Math.min(now - this.last, 50) / 1000;
        this.last = now;
        if (!document.hidden) {
            const k = 1 - Math.pow(0.001, dt * 0.6); // ~2s ease between moods
            const c = this.cur, g = this.target;
            this.cur = {
                a: c.a.map((v, i) => lerp(v, g.a[i], k)), b: c.b.map((v, i) => lerp(v, g.b[i], k)),
                c: c.c.map((v, i) => lerp(v, g.c[i], k)), base: c.base.map((v, i) => lerp(v, g.base[i], k)),
                top: lerp(c.top, g.top, k), bot: lerp(c.bot, g.bot, k), speed: lerp(c.speed, g.speed, k)
            };
            this.t += dt * this.cur.speed * (this.reduced ? 0.1 : 1);
            this.draw();
        }
        requestAnimationFrame(this.frame);
    }

    draw() {
        const gl = this.gl;
        if (!gl) return;
        const { width: w, height: h } = this.canvas;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(this.u.uRes, w, h);
        gl.uniform1f(this.u.uTime, this.t);
        gl.uniform3fv(this.u.uA, this.cur.a);
        gl.uniform3fv(this.u.uB, this.cur.b);
        gl.uniform3fv(this.u.uC, this.cur.c);
        gl.uniform3fv(this.u.uBase, this.cur.base);
        gl.uniform1f(this.u.uTop, this.cur.top);
        gl.uniform1f(this.u.uBot, this.cur.bot);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    snapshot() {
        try { return this.canvas.toDataURL('image/jpeg', 0.9); } catch { return ''; }
    }
}
