/* ONNX Operator Reference - Interactive Diagram Engine (100% Pure HTML/CSS/Canvas, Zero External SVGs) */
(function () {
  const PALETTE = [
    '#2563eb', '#0d9488', '#ea580c', '#7c3aed',
    '#db2777', '#059669', '#d97706', '#4f46e5',
    '#0284c7', '#65a30d', '#dc2626', '#9333ea'
  ];

  function fmt(n) {
    if (typeof n === 'boolean') return n ? 'true' : 'false';
    if (typeof n === 'string') return n;
    if (!Number.isFinite(n)) return String(n);
    const r = Math.round(n * 1000) / 1000;
    return Object.is(r, -0) ? '0' : String(r);
  }

  function erfApprox(x) {
    const sign = x >= 0 ? 1 : -1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
    return sign * y;
  }

  function roundHalfToEven(x) {
    const f = Math.floor(x);
    const diff = x - f;
    if (Math.abs(diff - 0.5) < 1e-9) return (f % 2 === 0) ? f : f + 1;
    return Math.round(x);
  }

  function evalFunc(op, x, p1, p2) {
    switch (op) {
      case 'Abs': return Math.abs(x);
      case 'Neg': return -x;
      case 'Exp': return Math.exp(x);
      case 'Log': return x > 0 ? Math.log(x) : NaN;
      case 'Sqrt': return x >= 0 ? Math.sqrt(x) : NaN;
      case 'Sin': return Math.sin(x);
      case 'Cos': return Math.cos(x);
      case 'Erf': return erfApprox(x);
      case 'Ceil': return Math.ceil(x);
      case 'Floor': return Math.floor(x);
      case 'Round': return roundHalfToEven(x);
      case 'Clip': return Math.min(Math.max(x, p1), p2);
      case 'Relu': return Math.max(0, x);
      case 'LeakyRelu':
      case 'PRelu': return x >= 0 ? x : p1 * x;
      case 'Elu': return x >= 0 ? x : p1 * (Math.exp(x) - 1);
      case 'Gelu': return 0.5 * x * (1 + erfApprox(x / Math.SQRT2));
      case 'Sigmoid': return 1 / (1 + Math.exp(-x));
      case 'HardSigmoid': return Math.min(1, Math.max(0, p1 * x + 0.5));
      case 'Swish': return x / (1 + Math.exp(-p1 * x));
      case 'HardSwish': return x * Math.min(1, Math.max(0, x / 6 + 0.5));
      case 'Mish': return x * Math.tanh(Math.log1p(Math.exp(-Math.abs(x))) + Math.max(x, 0));
      case 'Softplus': return Math.log1p(Math.exp(-Math.abs(x))) + Math.max(x, 0);
      case 'Tanh': return Math.tanh(x);
      case 'Acos': return Math.abs(x) <= 1 ? Math.acos(x) : NaN;
      case 'Acosh': return x >= 1 ? Math.acosh(x) : NaN;
      case 'Asin': return Math.abs(x) <= 1 ? Math.asin(x) : NaN;
      case 'Asinh': return Math.asinh(x);
      case 'Atan': return Math.atan(x);
      case 'Atanh': return Math.abs(x) < 1 ? Math.atanh(x) : NaN;
      case 'Cosh': return Math.cosh(x);
      case 'Sinh': return Math.sinh(x);
      case 'Tan': return Math.abs(Math.cos(x)) > 0.05 ? Math.tan(x) : NaN;
      case 'Expm1': return Math.expm1(x);
      case 'Log1p': return x > -1 ? Math.log1p(x) : NaN;
      case 'Reciprocal': return Math.abs(x) > 0.05 ? 1 / x : NaN;
      case 'Sign': return x > 0 ? 1 : (x < 0 ? -1 : 0);
      case 'Celu': return Math.max(0, x) + Math.min(0, p1 * (Math.exp(x / p1) - 1));
      case 'Selu': return x > 0 ? 1.0507 * x : 1.0507 * 1.67326 * (Math.exp(x) - 1);
      case 'Shrink': return x > p1 ? x - p2 : (x < -p1 ? x + p2 : 0);
      case 'Softsign': return x / (1 + Math.abs(x));
      case 'ThresholdedRelu': return x > p1 ? x : 0;
      default: return x;
    }
  }

  // ===== 1. Function Curve Visualizer =====
  function renderFuncCurve(root, op) {
    const configs = {
      Abs:         { xmin: -4, xmax: 4, ymin: -1, ymax: 4.5, samples: [-3, -1.5, 0, 1.5, 3], step: (x, y) => `|${fmt(x)}| = ${fmt(y)}` },
      Neg:         { xmin: -4, xmax: 4, ymin: -4, ymax: 4, samples: [-3, -1, 0, 1.5, 3], step: (x, y) => `-(${fmt(x)}) = ${fmt(y)}` },
      Exp:         { xmin: -3, xmax: 2.5, ymin: -0.5, ymax: 8, samples: [-2, -1, 0, 1, 2], step: (x, y) => `e^(${fmt(x)}) = ${fmt(y)}` },
      Log:         { xmin: 0.05, xmax: 6, ymin: -3, ymax: 2.5, x0: 1.0, samples: [0.2, 0.5, 1, 2.718, 5], step: (x, y) => `ln(${fmt(x)}) = ${fmt(y)}` },
      Sqrt:        { xmin: 0, xmax: 9, ymin: -0.5, ymax: 3.5, x0: 4.0, samples: [0, 1, 2, 4, 9], step: (x, y) => `√(${fmt(x)}) = ${fmt(y)}` },
      Sin:         { xmin: -6.3, xmax: 6.3, ymin: -1.4, ymax: 1.4, x0: 1.57, samples: [-3.14, -1.57, 0, 1.57, 3.14], step: (x, y) => `sin(${fmt(x)} rad) = ${fmt(y)}` },
      Cos:         { xmin: -6.3, xmax: 6.3, ymin: -1.4, ymax: 1.4, x0: 0, samples: [-3.14, -1.57, 0, 1.57, 3.14], step: (x, y) => `cos(${fmt(x)} rad) = ${fmt(y)}` },
      Erf:         { xmin: -3, xmax: 3, ymin: -1.3, ymax: 1.3, x0: 1.0, samples: [-2, -1, 0, 1, 2], step: (x, y) => `erf(${fmt(x)}) = ${fmt(y)}` },
      Ceil:        { xmin: -3.5, xmax: 3.5, ymin: -4, ymax: 4.5, x0: 1.2, samples: [-1.8, -1.2, 0, 1.2, 2.1], step: (x, y) => `ceil(${fmt(x)}) → 大きい側の整数 ${fmt(y)}` },
      Floor:       { xmin: -3.5, xmax: 3.5, ymin: -4.5, ymax: 4, x0: -1.2, samples: [-1.8, -1.2, 0, 1.2, 2.9], step: (x, y) => `floor(${fmt(x)}) → 小さい側の整数 ${fmt(y)}` },
      Round:       { xmin: -3.5, xmax: 3.5, ymin: -4, ymax: 4, x0: 2.5, samples: [-2.5, -1.5, 0.5, 1.5, 2.5, 3.5], step: (x, y) => `round_even(${fmt(x)}) → 最も近い整数(中間は偶数) ${fmt(y)}` },
      Clip:        { xmin: -4, xmax: 8, ymin: -3, ymax: 8, x0: 7.0, p1: { label: 'min', min: -3, max: 3, step: 0.5, val: 0 }, p2: { label: 'max', min: 1, max: 7, step: 0.5, val: 6 }, samples: [-2, 0, 3, 6, 7.5], step: (x, y, a, b) => `clip(${fmt(x)}, ${fmt(a)}, ${fmt(b)}) = ${fmt(y)}` },
      Relu:        { xmin: -4, xmax: 4, ymin: -1, ymax: 4.5, x0: -1.5, samples: [-3, -1, 0, 1.5, 3], step: (x, y) => `max(0, ${fmt(x)}) = ${fmt(y)}` },
      LeakyRelu:   { xmin: -4, xmax: 4, ymin: -1.5, ymax: 4.5, x0: -2.0, p1: { label: 'alpha', min: 0.01, max: 0.5, step: 0.05, val: 0.2 }, samples: [-3, -1, 0, 1.5, 3], step: (x, y, a) => x >= 0 ? `${fmt(x)} ≥ 0 → そのまま ${fmt(y)}` : `${fmt(x)} < 0 → ${fmt(a)} × (${fmt(x)}) = ${fmt(y)}` },
      PRelu:       { xmin: -4, xmax: 4, ymin: -2, ymax: 4.5, x0: -2.0, p1: { label: 'slope', min: 0.05, max: 0.6, step: 0.05, val: 0.25 }, samples: [-3, -1, 0, 1.5, 3], step: (x, y, a) => x >= 0 ? `${fmt(x)} ≥ 0 → そのまま ${fmt(y)}` : `${fmt(x)} < 0 → slope(${fmt(a)}) × (${fmt(x)}) = ${fmt(y)}` },
      Elu:         { xmin: -4, xmax: 4, ymin: -2.5, ymax: 4.5, x0: -1.5, p1: { label: 'alpha', min: 0.5, max: 2.0, step: 0.1, val: 1.0 }, samples: [-3, -1, 0, 1, 3], step: (x, y, a) => x >= 0 ? `${fmt(x)} ≥ 0 → そのまま ${fmt(y)}` : `${fmt(a)} × (e^(${fmt(x)}) - 1) = ${fmt(y)}` },
      Gelu:        { xmin: -4, xmax: 4, ymin: -1, ymax: 4.5, x0: -0.7, samples: [-2, -1, 0, 1, 2], step: (x, y) => `0.5 × ${fmt(x)} × (1 + erf(${fmt(x)}/√2)) = ${fmt(y)}` },
      Sigmoid:     { xmin: -6, xmax: 6, ymin: -0.2, ymax: 1.2, x0: 1.0, samples: [-4, -1, 0, 1, 4], step: (x, y) => `1 / (1 + e^(${fmt(-x)})) = ${fmt(y)}` },
      HardSigmoid: { xmin: -5, xmax: 5, ymin: -0.2, ymax: 1.2, x0: 1.0, p1: { label: 'alpha', min: 0.1, max: 0.4, step: 0.05, val: 0.2 }, samples: [-3, -1, 0, 1, 3], step: (x, y, a) => `clip(${fmt(a)}×${fmt(x)} + 0.5, 0, 1) = ${fmt(y)}` },
      Swish:       { xmin: -5, xmax: 5, ymin: -1, ymax: 5, x0: -1.0, p1: { label: 'alpha', min: 0.5, max: 2.0, step: 0.1, val: 1.0 }, samples: [-2, -1, 0, 1, 2], step: (x, y, a) => `${fmt(x)} × σ(${fmt(a)}×${fmt(x)}) = ${fmt(y)}` },
      HardSwish:   { xmin: -5, xmax: 5, ymin: -1, ymax: 5, x0: 1.5, samples: [-4, -1.5, 0, 1.5, 4], step: (x, y) => `${fmt(x)} × clip(${fmt(x)}/6 + 0.5, 0, 1) = ${fmt(y)}` },
      Mish:        { xmin: -5, xmax: 5, ymin: -1, ymax: 5, x0: -1.0, samples: [-2, -1, 0, 1, 2], step: (x, y) => `${fmt(x)} × tanh(ln(1 + e^(${fmt(x)}))) = ${fmt(y)}` },
      Softplus:    { xmin: -5, xmax: 5, ymin: -0.5, ymax: 5.5, x0: 0.0, samples: [-3, -1, 0, 1, 3], step: (x, y) => `ln(1 + e^(${fmt(x)})) = ${fmt(y)}` },
      Tanh:        { xmin: -4, xmax: 4, ymin: -1.3, ymax: 1.3, x0: 1.0, samples: [-2, -1, 0, 1, 2], step: (x, y) => `tanh(${fmt(x)}) = ${fmt(y)}` },
      Acos:        { xmin: -1, xmax: 1, ymin: -0.2, ymax: 3.4, x0: 0.5, samples: [-1, -0.5, 0, 0.5, 1], step: (x, y) => `arccos(${fmt(x)}) = ${fmt(y)} rad (${Math.round(y * 180 / Math.PI)}°)` },
      Acosh:       { xmin: 1, xmax: 6, ymin: -0.2, ymax: 2.8, x0: 2.0, samples: [1, 1.5, 2, 3, 5], step: (x, y) => `arccosh(${fmt(x)}) = ${fmt(y)}` },
      Asin:        { xmin: -1, xmax: 1, ymin: -1.8, ymax: 1.8, x0: 0.5, samples: [-1, -0.5, 0, 0.5, 1], step: (x, y) => `arcsin(${fmt(x)}) = ${fmt(y)} rad (${Math.round(y * 180 / Math.PI)}°)` },
      Asinh:       { xmin: -4, xmax: 4, ymin: -2.4, ymax: 2.4, x0: 1.0, samples: [-3, -1, 0, 1, 3], step: (x, y) => `arcsinh(${fmt(x)}) = ${fmt(y)}` },
      Atan:        { xmin: -5, xmax: 5, ymin: -1.8, ymax: 1.8, x0: 1.0, samples: [-3, -1, 0, 1, 3], step: (x, y) => `arctan(${fmt(x)}) = ${fmt(y)} rad (${Math.round(y * 180 / Math.PI)}°)` },
      Atanh:       { xmin: -0.95, xmax: 0.95, ymin: -2.2, ymax: 2.2, x0: 0.5, samples: [-0.8, -0.5, 0, 0.5, 0.8], step: (x, y) => `arctanh(${fmt(x)}) = ${fmt(y)}` },
      Cosh:        { xmin: -2.5, xmax: 2.5, ymin: 0, ymax: 6.5, x0: 1.0, samples: [-2, -1, 0, 1, 2], step: (x, y) => `cosh(${fmt(x)}) = (e^x + e^-x)/2 = ${fmt(y)}` },
      Sinh:        { xmin: -2.5, xmax: 2.5, ymin: -6.5, ymax: 6.5, x0: 1.0, samples: [-2, -1, 0, 1, 2], step: (x, y) => `sinh(${fmt(x)}) = (e^x - e^-x)/2 = ${fmt(y)}` },
      Tan:         { xmin: -1.35, xmax: 1.35, ymin: -5, ymax: 5, x0: 0.8, samples: [-1.0, -0.785, 0, 0.785, 1.0], step: (x, y) => `tan(${fmt(x)} rad) = ${fmt(y)}` },
      Expm1:       { xmin: -2.5, xmax: 2.2, ymin: -1.3, ymax: 8, x0: 0.1, samples: [-1, 0, 0.01, 0.5, 1, 2], step: (x, y) => `e^(${fmt(x)}) - 1 = ${fmt(y)}` },
      Log1p:       { xmin: -0.9, xmax: 6, ymin: -2.5, ymax: 2.4, x0: 0.1, samples: [-0.5, 0, 0.01, 1, 2, 5], step: (x, y) => `ln(1 + ${fmt(x)}) = ${fmt(y)}` },
      Reciprocal:  { xmin: -4, xmax: 4, ymin: -4, ymax: 4, x0: 2.0, samples: [-2, -0.5, 0.5, 2, 4], step: (x, y) => `1 / (${fmt(x)}) = ${fmt(y)}` },
      Sign:        { xmin: -4, xmax: 4, ymin: -1.5, ymax: 1.5, x0: -2.0, samples: [-3, -0.5, 0, 0.5, 3], step: (x, y) => `sign(${fmt(x)}) = ${fmt(y)}` },
      Celu:        { xmin: -4, xmax: 4, ymin: -2.5, ymax: 4.2, x0: -1.5, p1: { label: 'alpha', min: 0.5, max: 3.0, step: 0.25, val: 1.5 }, samples: [-3, -1, 0, 1, 3], step: (x, y, a) => x >= 0 ? `${fmt(x)} ≥ 0 → ${fmt(y)}` : `${fmt(a)}×(e^(${fmt(x)}/${fmt(a)}) - 1) = ${fmt(y)}` },
      Selu:        { xmin: -4, xmax: 4, ymin: -2.2, ymax: 4.5, x0: -1.0, samples: [-3, -1, 0, 1, 3], step: (x, y) => `1.051 × ELU(${fmt(x)}, 1.673) = ${fmt(y)}` },
      Shrink:      { xmin: -4, xmax: 4, ymin: -4, ymax: 4, x0: 0.3, p1: { label: 'lambd', min: 0.2, max: 2.0, step: 0.1, val: 0.8 }, p2: { label: 'bias', min: 0.0, max: 1.5, step: 0.1, val: 0.5 }, samples: [-2.5, -0.4, 0, 0.4, 2.5], step: (x, y, a, b) => Math.abs(x) <= a ? `|${fmt(x)}| ≤ ${fmt(a)} → 0 に消去` : `${fmt(x)} → 境界シフト後 ${fmt(y)}` },
      Softsign:    { xmin: -5, xmax: 5, ymin: -1.2, ymax: 1.2, x0: 1.0, samples: [-3, -1, 0, 1, 3], step: (x, y) => `${fmt(x)} / (1 + |${fmt(x)}|) = ${fmt(y)}` },
      ThresholdedRelu: { xmin: -2, xmax: 5, ymin: -0.5, ymax: 5.2, x0: 0.8, p1: { label: 'alpha', min: 0.0, max: 3.0, step: 0.2, val: 1.0 }, samples: [-1, 0.5, 1.0, 2.0, 4.0], step: (x, y, a) => x > a ? `${fmt(x)} > ${fmt(a)} → そのまま ${fmt(y)}` : `${fmt(x)} ≤ ${fmt(a)} → 0 に切り捨て` },
    };
    const cfg = configs[op];
    let curX = cfg.x0 !== undefined ? cfg.x0 : 1.0;
    let p1 = cfg.p1 ? cfg.p1.val : 1.0;
    let p2 = cfg.p2 ? cfg.p2.val : 6.0;

    root.innerHTML = `
      <div class="viz-toolbar">
        <span class="viz-hint">スライダーまたは右の数値行をクリックして、入力 x に対する出力 y の動きを体感できます</span>
        <div class="viz-controls">
          <label class="viz-slider-group">x = <input id="vxSlider" type="range" min="${cfg.xmin}" max="${cfg.xmax}" step="0.1" value="${curX}"><span id="vxVal">${fmt(curX)}</span></label>
          ${cfg.p1 ? `<label class="viz-slider-group">${cfg.p1.label} = <input id="vp1Slider" type="range" min="${cfg.p1.min}" max="${cfg.p1.max}" step="${cfg.p1.step}" value="${p1}"><span id="vp1Val">${fmt(p1)}</span></label>` : ''}
          ${cfg.p2 ? `<label class="viz-slider-group">${cfg.p2.label} = <input id="vp2Slider" type="range" min="${cfg.p2.min}" max="${cfg.p2.max}" step="${cfg.p2.step}" value="${p2}"><span id="vp2Val">${fmt(p2)}</span></label>` : ''}
        </div>
      </div>
      <div class="viz-curve-wrap">
        <div class="viz-canvas-box"><canvas id="vCanvas" width="520" height="310"></canvas></div>
        <div id="vSamples" class="viz-sample-list"></div>
      </div>
      <div id="vReadout" class="viz-readout"></div>
    `;

    const canvas = root.querySelector('#vCanvas');
    const ctx = canvas.getContext('2d');
    const sx = (x) => 48 + ((x - cfg.xmin) / (cfg.xmax - cfg.xmin)) * (canvas.width - 70);
    const sy = (y) => (canvas.height - 34) - ((y - cfg.ymin) / (cfg.ymax - cfg.ymin)) * (canvas.height - 56);

    function draw() {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Grid
      ctx.strokeStyle = dark ? '#24364e' : '#e3ecf5';
      ctx.lineWidth = 1;
      for (let gx = Math.ceil(cfg.xmin); gx <= Math.floor(cfg.xmax); gx++) {
        const px = sx(gx);
        ctx.beginPath(); ctx.moveTo(px, 18); ctx.lineTo(px, canvas.height - 34); ctx.stroke();
      }
      for (let gy = Math.ceil(cfg.ymin); gy <= Math.floor(cfg.ymax); gy++) {
        const py = sy(gy);
        ctx.beginPath(); ctx.moveTo(48, py); ctx.lineTo(canvas.width - 22, py); ctx.stroke();
      }

      // Clip shaded zone
      if (op === 'Clip') {
        const top = sy(Math.max(p1, p2));
        const bot = sy(Math.min(p1, p2));
        ctx.fillStyle = dark ? 'rgba(91,160,255,0.12)' : 'rgba(29,111,232,0.08)';
        ctx.fillRect(48, top, canvas.width - 70, bot - top);
      }

      // Axes
      ctx.strokeStyle = dark ? '#7e97b2' : '#5b7288';
      ctx.lineWidth = 1.8;
      if (cfg.ymin <= 0 && cfg.ymax >= 0) {
        ctx.beginPath(); ctx.moveTo(48, sy(0)); ctx.lineTo(canvas.width - 22, sy(0)); ctx.stroke();
      }
      if (cfg.xmin <= 0 && cfg.xmax >= 0) {
        ctx.beginPath(); ctx.moveTo(sx(0), 18); ctx.lineTo(sx(0), canvas.height - 34); ctx.stroke();
      }

      // Tick labels
      ctx.fillStyle = dark ? '#9ab0c7' : '#5c7288';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      const xStep = (cfg.xmax - cfg.xmin) > 8 ? 2 : 1;
      for (let gx = Math.ceil(cfg.xmin); gx <= Math.floor(cfg.xmax); gx += xStep) {
        ctx.fillText(String(gx), sx(gx), canvas.height - 14);
      }
      ctx.textAlign = 'right';
      const yStep = (cfg.ymax - cfg.ymin) > 7 ? 2 : 1;
      for (let gy = Math.ceil(cfg.ymin); gy <= Math.floor(cfg.ymax); gy += yStep) {
        ctx.fillText(String(gy), 40, sy(gy) + 4);
      }

      // Reference y=x faint line for activation functions
      if (['Relu', 'LeakyRelu', 'PRelu', 'Elu', 'Gelu', 'Swish', 'HardSwish', 'Mish', 'Softplus'].includes(op)) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.18)' : 'rgba(22,50,74,0.18)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx(cfg.xmin), sy(cfg.xmin));
        ctx.lineTo(sx(cfg.xmax), sy(cfg.xmax));
        ctx.stroke();
        ctx.restore();
      }

      // Function Curve
      const isStepFn = ['Ceil', 'Floor', 'Round'].includes(op);
      ctx.strokeStyle = '#1d6fe8';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      let started = false;
      let prevY = null;
      const N = 260;
      for (let i = 0; i <= N; i++) {
        const xv = cfg.xmin + (i / N) * (cfg.xmax - cfg.xmin);
        const yv = evalFunc(op, xv, p1, p2);
        if (!Number.isFinite(yv)) { started = false; continue; }
        const px = sx(xv), py = sy(Math.max(cfg.ymin - 1, Math.min(cfg.ymax + 1, yv)));
        if (isStepFn && prevY !== null && Math.abs(yv - prevY) > 0.5) {
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(px, py);
        } else if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
        prevY = yv;
      }
      ctx.stroke();

      // Active point
      const curY = evalFunc(op, curX, p1, p2);
      if (Number.isFinite(curY)) {
        const px = sx(curX), py = sy(curY);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(px, sy(Math.max(cfg.ymin, Math.min(cfg.ymax, 0)))); ctx.lineTo(px, py); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(48, py); ctx.lineTo(px, py); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#ea580c';
        ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Samples list
      const sampleEl = root.querySelector('#vSamples');
      sampleEl.innerHTML = cfg.samples.map((sv) => {
        const yv = evalFunc(op, sv, p1, p2);
        const active = Math.abs(sv - curX) < 0.08 ? ' active' : '';
        return `<div class="viz-sample-row${active}" data-x="${sv}">
          <span>入力 x = <b>${fmt(sv)}</b></span>
          <span>→</span>
          <span style="color:var(--accent)">出力 y = <b>${fmt(yv)}</b></span>
        </div>`;
      }).join('');
      sampleEl.querySelectorAll('.viz-sample-row').forEach((el) => {
        el.addEventListener('click', () => {
          curX = parseFloat(el.dataset.x);
          root.querySelector('#vxSlider').value = curX;
          root.querySelector('#vxVal').textContent = fmt(curX);
          draw();
        });
      });

      root.querySelector('#vReadout').innerHTML = `<strong>計算ステップ：</strong> ${cfg.step(curX, curY, p1, p2)}`;
    }

    root.querySelector('#vxSlider').addEventListener('input', (e) => {
      curX = parseFloat(e.target.value);
      root.querySelector('#vxVal').textContent = fmt(curX);
      draw();
    });
    if (cfg.p1) {
      root.querySelector('#vp1Slider').addEventListener('input', (e) => {
        p1 = parseFloat(e.target.value);
        root.querySelector('#vp1Val').textContent = fmt(p1);
        draw();
      });
    }
    if (cfg.p2) {
      root.querySelector('#vp2Slider').addEventListener('input', (e) => {
        p2 = parseFloat(e.target.value);
        root.querySelector('#vp2Val').textContent = fmt(p2);
        draw();
      });
    }
    draw();
  }

  // ===== 2. Binary / Comparison / Logical / Where / Not =====
  function renderElemBinary(root, op) {
    if (op === 'Not') {
      const A = [true, false, true, false];
      let sel = 0;
      const draw = () => {
        root.innerHTML = `
          <div class="viz-toolbar"><span class="viz-hint">セルをクリックすると真偽反転の対応を確認できます</span></div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">入力 X [2, 2]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,68px)">
                ${A.map((v, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-a' : (v ? 'hl-true' : 'hl-false')}" data-i="${i}">${v}</div>`).join('')}
              </div>
            </div>
            <div class="viz-op-symbol">→ Not →</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力 Y [2, 2]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,68px)">
                ${A.map((v, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-y' : (!v ? 'hl-true' : 'hl-false')}" data-i="${i}">${!v}</div>`).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout"><strong>位置 [${Math.floor(sel/2)}, ${sel%2}]：</strong> !(${A[sel]}) = <strong>${!A[sel]}</strong></div>
        `;
        root.querySelectorAll('.viz-cell').forEach((c) => c.addEventListener('click', () => { sel = +c.dataset.i; draw(); }));
      };
      draw();
      return;
    }

    if (op === 'Where') {
      const C = [true, false, false, true];
      const X = [10, 20, 30, 40];
      const Y = [-99, -99, -99, -99];
      let sel = 0;
      const draw = () => {
        const out = C.map((c, i) => c ? X[i] : Y[i]);
        root.innerHTML = `
          <div class="viz-toolbar"><span class="viz-hint">出力セルをクリックして「true なら X、false なら Y」の選択を確認できます</span></div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">condition</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,64px)">
                ${C.map((v, i) => `<div class="viz-cell clickable ${i === sel ? (v ? 'hl-true' : 'hl-b') : ''}" data-i="${i}">${v}</div>`).join('')}
              </div>
            </div>
            <div class="viz-op-symbol">?</div>
            <div class="viz-tensor"><div class="viz-tensor-label">X (true側)</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,56px)">
                ${X.map((v, i) => `<div class="viz-cell clickable ${i === sel && C[i] ? 'hl-a' : (i === sel ? 'hl-dim' : '')}" data-i="${i}">${v}</div>`).join('')}
              </div>
            </div>
            <div class="viz-op-symbol">:</div>
            <div class="viz-tensor"><div class="viz-tensor-label">Y (false側)</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,56px)">
                ${Y.map((v, i) => `<div class="viz-cell clickable ${i === sel && !C[i] ? 'hl-b' : (i === sel ? 'hl-dim' : '')}" data-i="${i}">${v}</div>`).join('')}
              </div>
            </div>
            <div class="viz-op-symbol">=</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,56px)">
                ${out.map((v, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-y' : ''}" data-i="${i}">${v}</div>`).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout"><strong>位置 [${Math.floor(sel/2)}, ${sel%2}]：</strong> condition が <strong>${C[sel]}</strong> なので <strong>${C[sel] ? `X の値 (${X[sel]})` : `Y の値 (${Y[sel]})`}</strong> を選びます。</div>
        `;
        root.querySelectorAll('.viz-cell').forEach((c) => c.addEventListener('click', () => { sel = +c.dataset.i; draw(); }));
      };
      draw();
      return;
    }

    const specs = {
      Add: { sym: '+', A: [[1, 2], [3, 4]], B: [[10, 20], [30, 40]], Bb: [[100, 200]], fn: (a, b) => a + b },
      Sub: { sym: '−', A: [[10, 20], [30, 40]], B: [[1, 2], [3, 4]], Bb: [[5, 10]], fn: (a, b) => a - b },
      Mul: { sym: '×', A: [[1, 2], [3, 4]], B: [[10, 20], [30, 40]], Bb: [[2, 10]], fn: (a, b) => a * b },
      Div: { sym: '÷', A: [[10, 20], [30, 40]], B: [[2, 4], [5, 8]], Bb: [[2, 10]], fn: (a, b) => a / b },
      Pow: { sym: '^', A: [[2, 3], [4, 5]], B: [[3, 2], [2, 1]], Bb: [[2, 3]], fn: (a, b) => Math.pow(a, b) },
      Max: { sym: 'max', A: [[1, 8], [5, 2]], B: [[4, 3], [5, 9]], Bb: [[4, 4]], fn: (a, b) => Math.max(a, b) },
      Min: { sym: 'min', A: [[1, 8], [5, 2]], B: [[4, 3], [5, 9]], Bb: [[4, 4]], fn: (a, b) => Math.min(a, b) },
      Equal: { sym: '==', A: [[1, 2], [3, 4]], B: [[1, 5], [3, 0]], Bb: [[1, 4]], fn: (a, b) => a === b },
      Greater: { sym: '>', A: [[5, 2], [3, 8]], B: [[3, 2], [4, 1]], Bb: [[3, 3]], fn: (a, b) => a > b },
      GreaterOrEqual: { sym: '>=', A: [[5, 2], [3, 8]], B: [[3, 2], [4, 1]], Bb: [[3, 3]], fn: (a, b) => a >= b },
      Less: { sym: '<', A: [[1, 2], [5, 4]], B: [[3, 2], [4, 9]], Bb: [[3, 3]], fn: (a, b) => a < b },
      LessOrEqual: { sym: '<=', A: [[1, 2], [5, 4]], B: [[3, 2], [4, 9]], Bb: [[3, 3]], fn: (a, b) => a <= b },
      And: { sym: 'AND', A: [[true, true], [false, false]], B: [[true, false], [true, false]], Bb: [[true, false]], fn: (a, b) => a && b },
      Or: { sym: 'OR', A: [[true, true], [false, false]], B: [[true, false], [true, false]], Bb: [[true, false]], fn: (a, b) => a || b },
      Xor: { sym: 'XOR', A: [[true, true], [false, false]], B: [[true, false], [true, false]], Bb: [[true, false]], fn: (a, b) => a !== b },
      Mod: { sym: '%', A: [[7, 8], [9, 14]], B: [[3, 3], [4, 5]], Bb: [[3, 5]], fn: (a, b) => a % b },
      Sum: { sym: '+', A: [[1, 2], [3, 4]], B: [[10, 20], [30, 40]], Bb: [[100, 200]], fn: (a, b) => a + b },
      Mean: { sym: 'avg', A: [[2, 6], [4, 10]], B: [[4, 10], [8, 20]], Bb: [[6, 10]], fn: (a, b) => (a + b) / 2 },
    };
    const sp = specs[op];
    let bcast = false;
    let selR = 0, selC = 0;

    function draw() {
      const Bcur = bcast ? sp.Bb : sp.B;
      const getB = (r, c) => Bcur[bcast ? 0 : r][c];
      const cellW = typeof sp.A[0][0] === 'boolean' || typeof sp.fn(sp.A[0][0], getB(0, 0)) === 'boolean' ? '62px' : '52px';
      let aHtml = '', bHtml = '', yHtml = '';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const av = sp.A[r][c], bv = getB(r, c), yv = sp.fn(av, bv);
          const isSel = r === selR && c === selC;
          aHtml += `<div class="viz-cell clickable ${isSel ? 'hl-a' : ''}" data-r="${r}" data-c="${c}">${fmt(av)}</div>`;
          yHtml += `<div class="viz-cell clickable ${isSel ? 'hl-y' : (typeof yv === 'boolean' ? (yv ? 'hl-true' : 'hl-false') : '')}" data-r="${r}" data-c="${c}">${fmt(yv)}</div>`;
        }
      }
      for (let r = 0; r < Bcur.length; r++) {
        for (let c = 0; c < 2; c++) {
          const isSel = (bcast ? 0 : selR) === r && c === selC;
          bHtml += `<div class="viz-cell clickable ${isSel ? 'hl-b' : ''}" data-r="${bcast ? selR : r}" data-c="${c}">${fmt(Bcur[r][c])}</div>`;
        }
      }
      const av = sp.A[selR][selC], bv = getB(selR, selC), yv = sp.fn(av, bv);
      root.innerHTML = `
        <div class="viz-toolbar">
          <span class="viz-hint">どのセルでもクリックすると対応する計算がハイライトされます</span>
          <div class="viz-controls">
            <button class="viz-btn ${!bcast ? 'active' : ''}" data-m="same">同じ形状 [2,2] と [2,2]</button>
            <button class="viz-btn ${bcast ? 'active' : ''}" data-m="bcast">ブロードキャスト [2,2] と [1,2]</button>
          </div>
        </div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">入力 A [2, 2]</div><div class="viz-grid" style="grid-template-columns:repeat(2,${cellW})">${aHtml}</div></div>
          <div class="viz-op-symbol">${sp.sym}</div>
          <div class="viz-tensor"><div class="viz-tensor-label">入力 B [${Bcur.length}, 2]</div><div class="viz-grid" style="grid-template-columns:repeat(2,${cellW})">${bHtml}</div></div>
          <div class="viz-op-symbol">=</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 Y [2, 2]</div><div class="viz-grid" style="grid-template-columns:repeat(2,${cellW})">${yHtml}</div></div>
        </div>
        <div class="viz-readout">
          <strong>Y[${selR}, ${selC}] の計算：</strong> A[${selR},${selC}] (${fmt(av)}) ${sp.sym} B[${bcast ? 0 : selR},${selC}] (${fmt(bv)}) = <strong>${fmt(yv)}</strong>
          ${bcast ? '<br><span style="color:var(--text-muted)">※ B は 1 行しかないので、すべての行に自動コピー（ブロードキャスト）されます</span>' : ''}
        </div>
      `;
      root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { bcast = b.dataset.m === 'bcast'; draw(); }));
      root.querySelectorAll('.viz-cell').forEach((el) => el.addEventListener('click', () => { selR = +el.dataset.r; selC = +el.dataset.c; draw(); }));
    }
    draw();
  }

  // ===== 3. MatMul & Gemm =====
  function renderMatMul(root, op) {
    const A = [[1, 2, 3], [4, 5, 6]];
    const B = [[7, 8], [9, 10], [11, 12]];
    const C = [10, -10];
    let selR = 0, selC = 0;
    const isGemm = op === 'Gemm';

    function draw() {
      let aHtml = '', bHtml = '', yHtml = '';
      for (let r = 0; r < 2; r++)
        for (let k = 0; k < 3; k++)
          aHtml += `<div class="viz-cell ${r === selR ? 'hl-a' : ''}">${A[r][k]}</div>`;
      for (let k = 0; k < 3; k++)
        for (let c = 0; c < 2; c++)
          bHtml += `<div class="viz-cell ${c === selC ? 'hl-b' : ''}">${B[k][c]}</div>`;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const dot = A[r][0]*B[0][c] + A[r][1]*B[1][c] + A[r][2]*B[2][c];
          const val = isGemm ? dot + C[c] : dot;
          yHtml += `<div class="viz-cell clickable ${r === selR && c === selC ? 'hl-y' : ''}" data-r="${r}" data-c="${c}">${val}</div>`;
        }
      }
      const terms = [0, 1, 2].map((k) => `${A[selR][k]}×${B[k][selC]}`).join(' + ');
      const dot = A[selR][0]*B[0][selC] + A[selR][1]*B[1][selC] + A[selR][2]*B[2][selC];
      const finalVal = isGemm ? dot + C[selC] : dot;

      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">出力 Y のセルをクリックすると「A の行 × B の列」の内積計算がハイライトされます</span></div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">A [2, 3]</div><div class="viz-grid" style="grid-template-columns:repeat(3,48px)">${aHtml}</div></div>
          <div class="viz-op-symbol">×</div>
          <div class="viz-tensor"><div class="viz-tensor-label">B [3, 2]</div><div class="viz-grid" style="grid-template-columns:repeat(2,48px)">${bHtml}</div></div>
          ${isGemm ? `<div class="viz-op-symbol">+</div><div class="viz-tensor"><div class="viz-tensor-label">バイアス C [2]</div><div class="viz-grid" style="grid-template-columns:repeat(2,50px)">${C.map((v, c) => `<div class="viz-cell ${c === selC ? 'hl-pad' : ''}">${v}</div>`).join('')}</div></div>` : ''}
          <div class="viz-op-symbol">=</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 Y [2, 2]</div><div class="viz-grid" style="grid-template-columns:repeat(2,54px)">${yHtml}</div></div>
        </div>
        <div class="viz-readout">
          <strong>Y[${selR}, ${selC}] =</strong> (${terms})${isGemm ? ` + C[${selC}](${C[selC]})` : ''} = <strong>${finalVal}</strong>
        </div>
      `;
      root.querySelectorAll('.viz-cell.clickable').forEach((el) => el.addEventListener('click', () => { selR = +el.dataset.r; selC = +el.dataset.c; draw(); }));
    }
    draw();
  }

  // ===== 4. Sliding Window 2D (Conv / ConvTranspose / Pools) =====
  function renderWindow2D(root, op) {
    if (op === 'GlobalAveragePool' || op === 'GlobalMaxPool') {
      const ch0 = [[1, 5], [3, 7]];
      const ch1 = [[4, 0], [8, 2]];
      const fn = op === 'GlobalAveragePool' ? (arr) => arr.reduce((a, b) => a + b, 0) / arr.length : (arr) => Math.max(...arr);
      const label = op === 'GlobalAveragePool' ? '平均' : '最大値';
      const y0 = fn(ch0.flat()), y1 = fn(ch1.flat());
      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">各チャネルの H×W（空間全体）を 1×1 の 1 数値にまとめます</span></div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">Ch 0 (2×2)</div><div class="viz-grid" style="grid-template-columns:repeat(2,48px)">${ch0.flat().map((v) => `<div class="viz-cell hl-a">${v}</div>`).join('')}</div></div>
          <div class="viz-op-symbol">→ ${label} →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 Ch 0 (1×1)</div><div class="viz-grid" style="grid-template-columns:56px"><div class="viz-cell hl-y">${fmt(y0)}</div></div></div>
          <div style="width:18px"></div>
          <div class="viz-tensor"><div class="viz-tensor-label">Ch 1 (2×2)</div><div class="viz-grid" style="grid-template-columns:repeat(2,48px)">${ch1.flat().map((v) => `<div class="viz-cell hl-b">${v}</div>`).join('')}</div></div>
          <div class="viz-op-symbol">→ ${label} →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 Ch 1 (1×1)</div><div class="viz-grid" style="grid-template-columns:56px"><div class="viz-cell hl-y">${fmt(y1)}</div></div></div>
        </div>
        <div class="viz-readout"><strong>形状の変化：</strong> [N=1, C=2, H=2, W=2] → <strong>[N=1, C=2, 1, 1]</strong>（入力解像度によらず出力の空間サイズは常に 1×1 です）</div>
      `;
      return;
    }

    if (op === 'ConvTranspose') {
      const X = [[1, 2], [3, 4]];
      const W = [[1, 1], [1, 1]];
      let sel = 0; // 0..3 input pixels
      const draw = () => {
        const ir = Math.floor(sel / 2), ic = sel % 2;
        const out = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        for (let r = 0; r < 2; r++)
          for (let c = 0; c < 2; c++)
            for (let kr = 0; kr < 2; kr++)
              for (let kc = 0; kc < 2; kc++)
                out[r * 2 + kr][c * 2 + kc] += X[r][c] * W[kr][kc];
        root.innerHTML = `
          <div class="viz-toolbar"><span class="viz-hint">入力 X の各マスをクリックすると、2×2 カーネルで拡大展開される先がハイライトされます（stride=2）</span></div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">入力 X (2×2)</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,48px)">
                ${X.flat().map((v, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-a' : ''}" data-i="${i}">${v}</div>`).join('')}
              </div>
            </div>
            <div class="viz-op-symbol">× W(2×2) →</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力 Y (4×4)</div>
              <div class="viz-grid" style="grid-template-columns:repeat(4,44px)">
                ${out.map((row, r) => row.map((v, c) => {
                  const hit = r >= ir * 2 && r < ir * 2 + 2 && c >= ic * 2 && c < ic * 2 + 2;
                  return `<div class="viz-cell ${hit ? 'hl-y' : ''}">${v}</div>`;
                }).join('')).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout"><strong>入力 X[${ir},${ic}] = ${X[ir][ic]}</strong> に重み 2×2 を掛け、出力の <strong>[${ir*2}:${ir*2+2}, ${ic*2}:${ic*2+2}]</strong> 領域へ広げて配置します（重なる場所があれば足し合わせます）。</div>
        `;
        root.querySelectorAll('.viz-cell.clickable').forEach((el) => el.addEventListener('click', () => { sel = +el.dataset.i; draw(); }));
      };
      draw();
      return;
    }

    // Conv (4x4, k=3x3, s=1 -> 2x2) or MaxPool/AveragePool (4x4, k=2x2, s=2 -> 2x2)
    const X = op === 'Conv'
      ? [[1, 2, 0, 1], [3, 1, 2, 2], [0, 1, 3, 1], [2, 2, 1, 0]]
      : [[1, 3, 2, 4], [5, 2, 8, 1], [0, 6, 3, 2], [7, 1, 4, 9]];
    const W = [[1, 0, -1], [1, 0, -1], [1, 0, -1]];
    const k = op === 'Conv' ? 3 : 2;
    const s = op === 'Conv' ? 1 : 2;
    let step = 0; // 0..3
    let timer = null;

    function calcOut(oh, ow) {
      const vals = [];
      let sum = 0;
      for (let kh = 0; kh < k; kh++) {
        for (let kw = 0; kw < k; kw++) {
          const xv = X[oh * s + kh][ow * s + kw];
          vals.push(xv);
          if (op === 'Conv') sum += xv * W[kh][kw];
        }
      }
      if (op === 'Conv') return { val: sum, desc: `窓内と W の積和 = <strong>${sum}</strong>` };
      if (op === 'MaxPool') {
        const m = Math.max(...vals);
        return { val: m, desc: `max(${vals.join(', ')}) = <strong>${m}</strong>` };
      }
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      return { val: avg, desc: `(${vals.join(' + ')}) / ${vals.length} = <strong>${fmt(avg)}</strong>` };
    }

    function draw() {
      const oh = Math.floor(step / 2), ow = step % 2;
      const inHtml = X.map((row, r) => row.map((v, c) => {
        const inWin = r >= oh * s && r < oh * s + k && c >= ow * s && c < ow * s + k;
        return `<div class="viz-cell ${inWin ? 'hl-a' : ''}">${v}</div>`;
      }).join('')).join('');
      let outHtml = '';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 2; c++) {
          const idx = r * 2 + c;
          outHtml += `<div class="viz-cell clickable ${idx === step ? 'hl-y' : ''}" data-s="${idx}">${fmt(calcOut(r, c).val)}</div>`;
        }
      }
      const cur = calcOut(oh, ow);
      root.innerHTML = `
        <div class="viz-toolbar">
          <span class="viz-hint">出力セルをクリック、または「次へ / 自動再生」で窓のスライドを確認できます</span>
          <div class="viz-controls">
            <button id="vNext" class="viz-btn" type="button">次の位置へ →</button>
            <button id="vPlay" class="viz-btn ${timer ? 'active' : ''}" type="button">${timer ? '⏸ 停止' : '▶ 自動再生'}</button>
          </div>
        </div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">入力 X (4×4)</div><div class="viz-grid" style="grid-template-columns:repeat(4,44px)">${inHtml}</div></div>
          ${op === 'Conv' ? `<div class="viz-op-symbol">⊛</div><div class="viz-tensor"><div class="viz-tensor-label">重み W (3×3)</div><div class="viz-grid" style="grid-template-columns:repeat(3,42px)">${W.flat().map((v) => `<div class="viz-cell hl-b">${v}</div>`).join('')}</div></div>` : `<div class="viz-op-symbol">→ ${op === 'MaxPool' ? '最大値' : '平均'} →</div>`}
          ${op === 'Conv' ? '<div class="viz-op-symbol">=</div>' : ''}
          <div class="viz-tensor"><div class="viz-tensor-label">出力 Y (2×2)</div><div class="viz-grid" style="grid-template-columns:repeat(2,50px)">${outHtml}</div></div>
        </div>
        <div class="viz-readout"><strong>位置 Y[${oh}, ${ow}]：</strong> 緑枠（${k}×${k}）の領域を計算 → ${cur.desc}</div>
      `;
      root.querySelectorAll('.viz-cell.clickable').forEach((el) => el.addEventListener('click', () => { step = +el.dataset.s; draw(); }));
      root.querySelector('#vNext').addEventListener('click', () => { step = (step + 1) % 4; draw(); });
      root.querySelector('#vPlay').addEventListener('click', () => {
        if (timer) { clearInterval(timer); timer = null; draw(); }
        else { timer = setInterval(() => { step = (step + 1) % 4; draw(); }, 1100); draw(); }
      });
    }
    draw();
  }

  // ===== 5. Reduction & Softmax Visualizer =====
  function renderReduce(root, op) {
    if (op === 'Softmax' || op === 'LogSoftmax') {
      const logits = [2.0, 1.0, 0.1];
      const names = ['クラス A', 'クラス B', 'クラス C'];
      let temp = 1.0;
      const draw = () => {
        const scaled = logits.map((v) => v * temp);
        const m = Math.max(...scaled);
        const exps = scaled.map((v) => Math.exp(v - m));
        const sumE = exps.reduce((a, b) => a + b, 0);
        const probs = exps.map((e) => e / sumE);
        const outVals = op === 'Softmax' ? probs : probs.map((p) => Math.log(p));
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">スコアの強さ（倍率）を動かして、${op === 'Softmax' ? '確率分布（合計 1.0）' : '対数確率（すべて 0 以下）'}の変化を確認できます</span>
            <div class="viz-controls">
              <label class="viz-slider-group">スコア倍率 = <input id="vTemp" type="range" min="0.2" max="2.5" step="0.1" value="${temp}"><span id="vTempV">${fmt(temp)}</span></label>
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">入力スコア X</div>
              <div class="viz-grid" style="grid-template-columns:repeat(3,66px)">
                ${scaled.map((v) => `<div class="viz-cell hl-a">${fmt(v)}</div>`).join('')}
              </div>
            </div>
            <div class="viz-op-symbol">→</div>
            <div class="prob-bar-list">
              ${probs.map((p, i) => `
                <div class="prob-bar-row">
                  <span>${names[i]}</span>
                  <div class="prob-track"><div class="prob-fill" style="width:${(p * 100).toFixed(1)}%"></div></div>
                  <span style="text-align:right;font-weight:800;color:var(--accent)">${op === 'Softmax' ? (p * 100).toFixed(1) + '%' : fmt(outVals[i])}</span>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="viz-readout">
            ${op === 'Softmax'
              ? `<strong>出力確率：</strong> [${probs.map((p) => fmt(p)).join(', ')}]　→　合計 = <strong>1.000</strong>（100%）`
              : `<strong>出力対数確率：</strong> [${outVals.map((v) => fmt(v)).join(', ')}]　（exp を取って足すと 1.0 になります）`}
          </div>
        `;
        root.querySelector('#vTemp').addEventListener('input', (e) => { temp = parseFloat(e.target.value); draw(); });
      };
      draw();
      return;
    }

    const X = [[1, -2, 3], [4, 0, -2]];
    const Xpos = [[1, 2, 3], [4, 5, 1]];
    const data = op === 'ReduceLogSum' ? Xpos : X;
    let axis = 1; // 1=横, 0=縦

    function reduceArr(arr) {
      switch (op) {
        case 'ReduceSum': return arr.reduce((a, b) => a + b, 0);
        case 'ReduceMean': return arr.reduce((a, b) => a + b, 0) / arr.length;
        case 'ReduceMax': return Math.max(...arr);
        case 'ReduceMin': return Math.min(...arr);
        case 'ReduceProd': return arr.reduce((a, b) => a * b, 1);
        case 'ReduceL1': return arr.reduce((a, b) => a + Math.abs(b), 0);
        case 'ReduceL2': return Math.sqrt(arr.reduce((a, b) => a + b * b, 0));
        case 'ReduceSumSquare': return arr.reduce((a, b) => a + b * b, 0);
        case 'ReduceLogSum': return Math.log(arr.reduce((a, b) => a + b, 0));
        case 'ReduceLogSumExp': {
          const m = Math.max(...arr);
          return m + Math.log(arr.reduce((a, b) => a + Math.exp(b - m), 0));
        }
        default: return 0;
      }
    }

    function draw() {
      const colors = ['#2563eb', '#0d9488', '#ea580c'];
      const inHtml = data.map((row, r) => row.map((v, c) => {
        const col = axis === 1 ? colors[r] : colors[c];
        return `<div class="viz-cell" style="background:${col}1f;border-color:${col};color:${col}">${v}</div>`;
      }).join('')).join('');

      let outHtml = '', shapeStr = '', detail = '';
      if (axis === 1) {
        const res = data.map((row) => reduceArr(row));
        outHtml = `<div class="viz-grid" style="grid-template-columns:72px">${res.map((v, r) => `<div class="viz-cell" style="background:${colors[r]}28;border-color:${colors[r]};color:${colors[r]}">${fmt(v)}</div>`).join('')}</div>`;
        shapeStr = '[2, 1]（keepdims=1）';
        detail = `横方向（行ごと）に集約：行0 [${data[0].join(', ')}] → <strong>${fmt(res[0])}</strong> ／ 行1 [${data[1].join(', ')}] → <strong>${fmt(res[1])}</strong>`;
      } else {
        const cols = [0, 1, 2].map((c) => [data[0][c], data[1][c]]);
        const res = cols.map((col) => reduceArr(col));
        outHtml = `<div class="viz-grid" style="grid-template-columns:repeat(3,72px)">${res.map((v, c) => `<div class="viz-cell" style="background:${colors[c]}28;border-color:${colors[c]};color:${colors[c]}">${fmt(v)}</div>`).join('')}</div>`;
        shapeStr = '[1, 3]（keepdims=1）';
        detail = `縦方向（列ごと）に集約：列0 → <strong>${fmt(res[0])}</strong> ／ 列1 → <strong>${fmt(res[1])}</strong> ／ 列2 → <strong>${fmt(res[2])}</strong>`;
      }

      root.innerHTML = `
        <div class="viz-toolbar">
          <span class="viz-hint">同じ色のグループが 1 つの値にまとまります。軸を切り替えて違いを確認できます</span>
          <div class="viz-controls">
            <button class="viz-btn ${axis === 1 ? 'active' : ''}" data-a="1">axis = 1（横・行ごと）</button>
            <button class="viz-btn ${axis === 0 ? 'active' : ''}" data-a="0">axis = 0（縦・列ごと）</button>
          </div>
        </div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">入力 data [2, 3]</div><div class="viz-grid" style="grid-template-columns:repeat(3,54px)">${inHtml}</div></div>
          <div class="viz-op-symbol">→</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 ${shapeStr}</div>${outHtml}</div>
        </div>
        <div class="viz-readout">${detail}</div>
      `;
      root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { axis = +b.dataset.a; draw(); }));
    }
    draw();
  }

  // ===== 6. Normalization Grouping Cube =====
  function renderNormCube(root, op) {
    // N=2 samples, C=4 channels, S=3 spatial/positions
    const descriptions = {
      BatchNormalization: '同じ色 = 同じチャネルを「バッチ N と空間 H×W すべて」まとめて標準化（CNN で標準的）',
      LayerNormalization: '同じ色 = 「1 サンプル内の全特徴（全チャネル＋空間）」をまとめて標準化（Transformer の定番）',
      InstanceNormalization: '同じ色 = 「1 サンプル × 1 チャネルの空間だけ」を独立に標準化（画風変換・GAN の定番）',
      GroupNormalization: '同じ色 = 1 サンプル内でチャネルを 2 グループ (num_groups=2) に分けて標準化（バッチサイズ非依存）',
      RMSNormalization: '同じ色 = 1 トークン（1 サンプル）の特徴次元を「平均を引かず RMS だけで」割り算（Llama 等の LLM 定番）',
      LpNormalization: '同じ色 = 指定した 1 本の軸（ここでは特徴ベクトル方向）の長さ（L2 ノルム）を 1.0 に揃える',
    };
    const groupColor = (n, c, s) => {
      if (op === 'BatchNormalization') return PALETTE[c];
      if (op === 'LayerNormalization' || op === 'RMSNormalization') return PALETTE[n];
      if (op === 'InstanceNormalization') return PALETTE[n * 4 + c];
      if (op === 'GroupNormalization') return PALETTE[n * 2 + Math.floor(c / 2)];
      return PALETTE[n * 3 + s]; // LpNormalization along C
    };

    const batches = [0, 1].map((n) => `
      <div class="norm-batch">
        <div class="norm-batch-title">サンプル N=${n}</div>
        <div class="norm-channels">
          ${[0, 1, 2, 3].map((c) => `
            <div class="norm-ch-row">
              <span class="norm-ch-tag">C${c}</span>
              ${[0, 1, 2].map((s) => {
                const col = groupColor(n, c, s);
                return `<div class="norm-pixel" style="background:${col}">${s}</div>`;
              }).join('')}
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');

    root.innerHTML = `
      <div class="viz-toolbar"><span class="viz-hint">同じ色に塗られたマスどうしが「1つのグループ」としてまとめて正規化されます</span></div>
      <div class="norm-grid-wrap">${batches}</div>
      <div class="viz-readout"><strong>${op} のグループ化ルール：</strong> ${descriptions[op]}</div>
    `;
  }

  // ===== 7. Shape & Tensor Flow Visualizer =====
  function renderShapeFlow(root, op) {
    if (op === 'Pad') {
      let mode = 'constant';
      const draw = () => {
        const inner = [[1, 2], [3, 4]];
        const padRow = (r) => {
          const left = mode === 'constant' ? 0 : (mode === 'edge' ? r[0] : r[1]);
          const right = mode === 'constant' ? 0 : (mode === 'edge' ? r[1] : r[0]);
          return [left, r[0], r[1], right];
        };
        const rows = [padRow(inner[0]), padRow(inner[1])];
        const bot = mode === 'constant' ? [0, 0, 0, 0] : (mode === 'edge' ? rows[1] : rows[0]);
        const full = [rows[0], rows[1], bot];
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">パディングモードを切り替えると外側に追加される値の変化がわかります（左1・右1・下1）</span>
            <div class="viz-controls">
              ${['constant', 'edge', 'reflect'].map((m) => `<button class="viz-btn ${mode === m ? 'active' : ''}" data-m="${m}">${m}</button>`).join('')}
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">入力 [2, 2]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,48px)">${inner.flat().map((v) => `<div class="viz-cell hl-a">${v}</div>`).join('')}</div>
            </div>
            <div class="viz-op-symbol">→ Pad →</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力 [3, 4]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(4,48px)">
                ${full.map((row, r) => row.map((v, c) => {
                  const isOrig = r < 2 && c >= 1 && c <= 2;
                  return `<div class="viz-cell ${isOrig ? 'hl-a' : 'hl-pad'}">${v}</div>`;
                }).join('')).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout"><strong>点線の黄色マス</strong>が新しく追加された余白（パディング）です。ONNX の pads 指定は <strong>[上0, 左1, 下1, 右1]</strong> の順に並べます。</div>
        `;
        root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; draw(); }));
      };
      draw();
      return;
    }

    if (op === 'Cast') {
      const vals = [1.7, -2.3, 0.0, 3.9];
      let target = 'int64';
      const draw = () => {
        const conv = vals.map((v) => target === 'int64' ? Math.trunc(v) : (target === 'bool' ? v !== 0 : v.toFixed(1)));
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">変換先の型を切り替えると、形状そのままに値だけどう変わるか確認できます</span>
            <div class="viz-controls">
              ${['int64', 'bool', 'float16'].map((t) => `<button class="viz-btn ${target === t ? 'active' : ''}" data-t="${t}">to = ${t}</button>`).join('')}
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">入力 (float32) [4]</div><div class="viz-grid" style="grid-template-columns:repeat(4,62px)">${vals.map((v) => `<div class="viz-cell hl-a">${v}</div>`).join('')}</div></div>
            <div class="viz-op-symbol">→ Cast →</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力 (${target}) [4]</div><div class="viz-grid" style="grid-template-columns:repeat(4,62px)">${conv.map((v) => `<div class="viz-cell hl-y">${fmt(v)}</div>`).join('')}</div></div>
          </div>
          <div class="viz-readout"><strong>ポイント：</strong> ${target === 'int64' ? '小数点以下は四捨五入ではなく「0 方向へ切り捨て」（-2.3 → -2）されます。' : target === 'bool' ? '0.0 だけが false、0 以外はすべて true になります。' : 'メモリ量を半分にする半精度浮動小数点へ変換します。'}</div>
        `;
        root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { target = b.dataset.t; draw(); }));
      };
      draw();
      return;
    }

    if (op === 'Constant' || op === 'ConstantOfShape' || op === 'Identity') {
      const info = {
        Constant: { left: '入力なし<br>(属性 value)', right: [[1, 2], [3, 4]], rLabel: '出力 [2, 2]', note: 'モデルの中に埋め込まれた固定値を取り出します。入力ポートは 0 個です。' },
        ConstantOfShape: { left: 'shape = [2, 3]<br>value = 7.0', right: [[7, 7, 7], [7, 7, 7]], rLabel: '出力 [2, 3]', note: '入力で渡されたサイズ [2, 3] を作り、全マスを同じ値（ここでは 7）で埋めます。' },
        Identity: { left: '入力 [1, 2, 3]', right: [[1, 2, 3]], rLabel: '出力 [1, 2, 3]', note: '値も形状も型も一切変えずにそのまま素通しでコピーします。' },
      }[op];
      root.innerHTML = `
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">設定 / 入力</div><div class="viz-cell hl-a" style="height:auto;padding:12px 18px">${info.left}</div></div>
          <div class="viz-op-symbol">→ ${op} →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">${info.rLabel}</div>
            <div class="viz-grid" style="grid-template-columns:repeat(${info.right[0].length},52px)">
              ${info.right.flat().map((v) => `<div class="viz-cell hl-y">${v}</div>`).join('')}
            </div>
          </div>
        </div>
        <div class="viz-readout">${info.note}</div>
      `;
      return;
    }

    // Color-tracked element mapping for Reshape, Transpose, Flatten, Squeeze, Unsqueeze, Concat, Split, Slice, Tile, Expand, DepthToSpace, SpaceToDepth
    const presets = {
      Reshape: {
        inLabel: '入力 [2, 3]', inCols: 3, inItems: [1, 2, 3, 4, 5, 6],
        outLabel: '出力 [3, 2]', outCols: 2, outItems: [1, 2, 3, 4, 5, 6],
        note: '要素の順番（1→2→3→4→5→6）は変えず、折り返す幅（形状）だけを組み替えます。'
      },
      Transpose: {
        inLabel: '入力 [2, 3]', inCols: 3, inItems: [1, 2, 3, 4, 5, 6],
        outLabel: '出力 [3, 2] (perm=[1,0])', outCols: 2, outItems: [1, 4, 2, 5, 3, 6],
        note: '行と列を入れ替えます。Reshape と違い、要素の並び順（1, 4, 2, 5, 3, 6）が変わります。'
      },
      Flatten: {
        inLabel: '入力 [2, 2, 2] (バッチ2)', inCols: 4, inItems: [1, 2, 3, 4, 5, 6, 7, 8],
        outLabel: '出力 [2, 4] (axis=1)', outCols: 4, outItems: [1, 2, 3, 4, 5, 6, 7, 8],
        note: 'axis=1 の場合、バッチ次元(2)だけ残して後ろの次元(2×2=4)を1本にまとめ、必ず 2 次元テンソルにします。'
      },
      Squeeze: {
        inLabel: '入力 [1, 4, 1]', inCols: 4, inItems: [1, 2, 3, 4],
        outLabel: '出力 [4] (axes=[0, 2])', outCols: 4, outItems: [1, 2, 3, 4],
        note: '中身のデータは1つも変えず、サイズ 1 の余分なカッコ（次元）だけを外します。'
      },
      Unsqueeze: {
        inLabel: '入力 [4]', inCols: 4, inItems: [1, 2, 3, 4],
        outLabel: '出力 [1, 4, 1] (axes=[0, 2])', outCols: 4, outItems: [1, 2, 3, 4],
        note: '中身はそのままに、指定位置へサイズ 1 の新しい次元（カッコ）を差し込みます。'
      },
      Concat: {
        inLabel: 'A [2,2] (1〜4) ＋ B [2,2] (5〜8)', inCols: 4, inItems: [1, 2, 5, 6, 3, 4, 7, 8],
        outLabel: 'Concat (axis=1) → [2, 4]', outCols: 4, outItems: [1, 2, 5, 6, 3, 4, 7, 8],
        note: 'A と B を指定軸（ここでは横方向 axis=1）に沿って連結し、1 つのテンソルにまとめます。'
      },
      Split: {
        inLabel: '入力 [2, 4]', inCols: 4, inItems: [1, 2, 3, 4, 5, 6, 7, 8],
        outLabel: '2つに分割 → [2, 2] × 2', outCols: 2, outItems: [1, 2, 5, 6, 3, 4, 7, 8],
        note: '1 つのテンソルを指定軸（axis=1）で切り分けて複数の出力テンソルにします。'
      },
      Slice: {
        inLabel: '入力 [3, 4]（緑枠を切り出し）', inCols: 4, inItems: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        outLabel: '出力 [2, 2] (行0:2, 列1:3)', outCols: 2, outItems: [2, 3, 6, 7],
        note: '必要な部分（starts〜ends）だけをハサミで切り抜いて新しいテンソルにします。'
      },
      Tile: {
        inLabel: '入力 [1, 2]', inCols: 2, inItems: [1, 2],
        outLabel: '出力 [2, 4] (repeats=[2, 2])', outCols: 4, outItems: [1, 2, 1, 2, 1, 2, 1, 2],
        note: '入力のパターンをタイルを敷き詰めるように縦 2 回・横 2 回くり返しコピーします。'
      },
      Expand: {
        inLabel: '入力 [3, 1]', inCols: 1, inItems: [1, 2, 3],
        outLabel: '出力 [3, 3] (shape=[3, 3])', outCols: 3, outItems: [1, 1, 1, 2, 2, 2, 3, 3, 3],
        note: 'サイズ 1 の軸をブロードキャスト規則で横へ引き伸ばして同じ値で埋めます。'
      },
      DepthToSpace: {
        inLabel: '4チャネル × 1×1（深さ方向）', inCols: 1, inItems: [1, 2, 3, 4],
        outLabel: '1チャネル × 2×2（空間拡大）', outCols: 2, outItems: [1, 2, 3, 4],
        note: 'チャネル方向（深さ）に積まれていた 4 つの値を、2×2 の画像ブロックへ並べ替えて解像度を 2 倍にします。'
      },
      SpaceToDepth: {
        inLabel: '1チャネル × 2×2（空間ブロック）', inCols: 2, inItems: [1, 2, 3, 4],
        outLabel: '4チャネル × 1×1（深さ方向へ）', outCols: 1, outItems: [1, 2, 3, 4],
        note: '2×2 の空間ピクセルを情報を捨てずにそのままチャネル方向へ折り畳み、解像度を半分・チャネルを 4 倍にします。'
      },
    };
    const pr = presets[op];
    let hi = pr.outItems[0];
    const draw = () => {
      const chip = (v) => {
        const col = PALETTE[(v - 1) % PALETTE.length];
        const active = v === hi;
        return `<div class="viz-cell clickable" data-v="${v}" style="background:${col}${active ? '35' : '16'};border-color:${active ? col : 'transparent'};color:${col};transform:${active ? 'scale(1.08)' : 'none'}">${v}</div>`;
      };
      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">番号のマスをクリックすると、入力の要素が出力のどこへ移動したか色と拡大で追跡できます</span></div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">${pr.inLabel}</div><div class="viz-grid" style="grid-template-columns:repeat(${pr.inCols},48px)">${pr.inItems.map(chip).join('')}</div></div>
          <div class="viz-op-symbol">→ ${op} →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">${pr.outLabel}</div><div class="viz-grid" style="grid-template-columns:repeat(${pr.outCols},48px)">${pr.outItems.map(chip).join('')}</div></div>
        </div>
        <div class="viz-readout"><strong>要素「${hi}」を追跡中：</strong> ${pr.note}</div>
      `;
      root.querySelectorAll('.viz-cell.clickable').forEach((c) => c.addEventListener('click', () => { hi = +c.dataset.v; draw(); }));
    };
    draw();
  }

  // ===== 8. Indexing / Gather / Scatter / TopK =====
  function renderIndexViz(root, op) {
    if (op === 'ArgMax' || op === 'ArgMin') {
      const X = [[12, 45, 28, 19], [30, 8, 52, 41]];
      const isMax = op === 'ArgMax';
      const best = X.map((row) => row.indexOf(isMax ? Math.max(...row) : Math.min(...row)));
      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">値そのものではなく「何番目（0始まり）にあったか」を返します</span></div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">入力 data [2, 4] (列番号 0,1,2,3)</div>
            <div class="viz-grid" style="grid-template-columns:repeat(4,50px)">
              ${X.map((row, r) => row.map((v, c) => `<div class="viz-cell ${c === best[r] ? 'hl-a' : ''}">${v}</div>`).join('')).join('')}
            </div>
          </div>
          <div class="viz-op-symbol">→ ${op}(axis=1) →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 index [2]</div>
            <div class="viz-grid" style="grid-template-columns:60px">
              ${best.map((b) => `<div class="viz-cell hl-y">${b}</div>`).join('')}
            </div>
          </div>
        </div>
        <div class="viz-readout">行 0 の${isMax ? '最大' : '最小'}値は <strong>${X[0][best[0]]}</strong>（位置 <strong>${best[0]}</strong>）、行 1 は <strong>${X[1][best[1]]}</strong>（位置 <strong>${best[1]}</strong>）です。</div>
      `;
      return;
    }

    if (op === 'TopK') {
      const scores = [15, 82, 41, 95, 63];
      let K = 3;
      const draw = () => {
        const pairs = scores.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v).slice(0, K);
        const topSet = new Set(pairs.map((p) => p.i));
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">K を変えると上位 K 個の「値」と「元の位置」が連動して更新されます</span>
            <div class="viz-controls">
              ${[1, 2, 3, 4].map((k) => `<button class="viz-btn ${K === k ? 'active' : ''}" data-k="${k}">K = ${k}</button>`).join('')}
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">入力 X (位置 0〜4)</div><div class="viz-grid" style="grid-template-columns:repeat(5,50px)">${scores.map((v, i) => `<div class="viz-cell ${topSet.has(i) ? 'hl-a' : 'hl-dim'}">${v}</div>`).join('')}</div></div>
            <div class="viz-op-symbol">→</div>
            <div class="viz-tensor"><div class="viz-tensor-label">Values (上位${K}個の値)</div><div class="viz-grid" style="grid-template-columns:repeat(${K},50px)">${pairs.map((p) => `<div class="viz-cell hl-y">${p.v}</div>`).join('')}</div></div>
            <div class="viz-tensor"><div class="viz-tensor-label">Indices (元の位置)</div><div class="viz-grid" style="grid-template-columns:repeat(${K},50px)">${pairs.map((p) => `<div class="viz-cell hl-b">${p.i}</div>`).join('')}</div></div>
          </div>
          <div class="viz-readout">大きい順に上位 ${K} 件：値 <strong>[${pairs.map((p) => p.v).join(', ')}]</strong>、元の場所 <strong>[${pairs.map((p) => p.i).join(', ')}]</strong></div>
        `;
        root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { K = +b.dataset.k; draw(); }));
      };
      draw();
      return;
    }

    if (op === 'Gather') {
      const table = [[10, 11], [20, 21], [30, 31], [40, 41]];
      const indices = [2, 0, 3];
      let sel = 0;
      const draw = () => {
        const pickedRow = indices[sel];
        root.innerHTML = `
          <div class="viz-toolbar"><span class="viz-hint">indices（取り出したい行番号）をクリックして、対応する行がそのままコピーされる動きを確認しましょう</span></div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">辞書テーブル data [4, 2]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,52px)">
                ${table.map((row, r) => row.map((v) => `<div class="viz-cell ${r === pickedRow ? 'hl-a' : ''}">${v}</div>`).join('')).join('')}
              </div>
            </div>
            <div class="viz-tensor"><div class="viz-tensor-label">indices [3]</div>
              <div class="viz-grid" style="grid-template-columns:56px">
                ${indices.map((idx, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-b' : ''}" data-i="${i}">${idx}</div>`).join('')}
              </div>
            </div>
            <div class="viz-op-symbol">→</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力 [3, 2]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,52px)">
                ${indices.map((idx, i) => table[idx].map((v) => `<div class="viz-cell clickable ${i === sel ? 'hl-y' : ''}" data-i="${i}">${v}</div>`).join('')).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout"><strong>出力の ${sel} 行目：</strong> indices[${sel}] = <strong>${pickedRow}</strong> なので、data の <strong>${pickedRow} 行目 [${table[pickedRow].join(', ')}]</strong> を取り出します。</div>
        `;
        root.querySelectorAll('.viz-cell.clickable').forEach((el) => el.addEventListener('click', () => { sel = +el.dataset.i; draw(); }));
      };
      draw();
      return;
    }

    if (op === 'GatherElements' || op === 'ScatterElements') {
      const data = [[10, 20, 30], [40, 50, 60]];
      const indices = [[2, 0], [1, 2]];
      const updates = [[99, 88], [77, 66]];
      let selR = 0, selC = 0;
      const isScat = op === 'ScatterElements';
      const draw = () => {
        const out = isScat ? data.map((r) => [...r]) : [[0, 0], [0, 0]];
        if (isScat) {
          for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) out[r][indices[r][c]] = updates[r][c];
        } else {
          for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) out[r][c] = data[r][indices[r][c]];
        }
        const targetCol = indices[selR][selC];
        root.innerHTML = `
          <div class="viz-toolbar"><span class="viz-hint">indices のセルをクリックして、どの行のどの列を参照／書き込みするか確認できます（axis=1）</span></div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">data [2, 3]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(3,48px)">
                ${data.map((row, r) => row.map((v, c) => `<div class="viz-cell ${r === selR && c === targetCol ? 'hl-a' : ''}">${v}</div>`).join('')).join('')}
              </div>
            </div>
            <div class="viz-tensor"><div class="viz-tensor-label">indices [2, 2]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,48px)">
                ${indices.map((row, r) => row.map((v, c) => `<div class="viz-cell clickable ${r === selR && c === selC ? 'hl-b' : ''}" data-r="${r}" data-c="${c}">${v}</div>`).join('')).join('')}
              </div>
            </div>
            ${isScat ? `<div class="viz-tensor"><div class="viz-tensor-label">updates [2, 2]</div><div class="viz-grid" style="grid-template-columns:repeat(2,48px)">${updates.map((row, r) => row.map((v, c) => `<div class="viz-cell clickable ${r === selR && c === selC ? 'hl-pad' : ''}" data-r="${r}" data-c="${c}">${v}</div>`).join('')).join('')}</div></div>` : ''}
            <div class="viz-op-symbol">→</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力 [${out.length}, ${out[0].length}]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(${out[0].length},48px)">
                ${out.map((row, r) => row.map((v, c) => {
                  const hi = isScat ? (r === selR && c === targetCol) : (r === selR && c === selC);
                  return `<div class="viz-cell ${hi ? 'hl-y' : ''}">${v}</div>`;
                }).join('')).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout">
            ${isScat
              ? `<strong>書き込み：</strong> updates[${selR},${selC}] (${updates[selR][selC]}) を、行 ${selR} の列 <strong>${targetCol}</strong> へ上書きします。`
              : `<strong>取り出し：</strong> 行 ${selR} の列 <strong>${targetCol}</strong> の値 (${data[selR][targetCol]}) を出力 [${selR},${selC}] へコピーします。`}
          </div>
        `;
        root.querySelectorAll('.viz-cell.clickable').forEach((el) => el.addEventListener('click', () => { selR = +el.dataset.r; selC = +el.dataset.c; draw(); }));
      };
      draw();
      return;
    }

    // GatherND / ScatterND
    const data = [[10, 20, 30], [40, 50, 60]];
    const coords = [[0, 2], [1, 0]];
    const updates = [99, 77];
    let sel = 0;
    const isScat = op === 'ScatterND';
    const draw = () => {
      const [tr, tc] = coords[sel];
      const out = isScat ? data.map((r) => [...r]) : coords.map(([r, c]) => data[r][c]);
      if (isScat) coords.forEach(([r, c], i) => { out[r][c] = updates[i]; });
      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">座標タプル (行, 列) をクリックして対応位置を確認できます</span></div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">data [2, 3]</div>
            <div class="viz-grid" style="grid-template-columns:repeat(3,48px)">
              ${data.map((row, r) => row.map((v, c) => `<div class="viz-cell ${r === tr && c === tc ? 'hl-a' : ''}">${v}</div>`).join('')).join('')}
            </div>
          </div>
          <div class="viz-tensor"><div class="viz-tensor-label">indices (座標)</div>
            <div class="viz-grid" style="grid-template-columns:72px">
              ${coords.map((pt, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-b' : ''}" data-i="${i}">(${pt[0]}, ${pt[1]})</div>`).join('')}
            </div>
          </div>
          ${isScat ? `<div class="viz-tensor"><div class="viz-tensor-label">updates</div><div class="viz-grid" style="grid-template-columns:52px">${updates.map((v, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-pad' : ''}" data-i="${i}">${v}</div>`).join('')}</div></div>` : ''}
          <div class="viz-op-symbol">→</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力</div>
            <div class="viz-grid" style="grid-template-columns:repeat(${isScat ? 3 : 2},50px)">
              ${isScat
                ? out.map((row, r) => row.map((v, c) => `<div class="viz-cell ${r === tr && c === tc ? 'hl-y' : ''}">${v}</div>`).join('')).join('')
                : out.map((v, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-y' : ''}" data-i="${i}">${v}</div>`).join('')}
            </div>
          </div>
        </div>
        <div class="viz-readout">${isScat ? `座標 <strong>(${tr}, ${tc})</strong> の位置を <strong>${updates[sel]}</strong> に書き換えます。` : `座標 <strong>(${tr}, ${tc})</strong> から値 <strong>${data[tr][tc]}</strong> を取り出します。`}</div>
      `;
      root.querySelectorAll('.viz-cell.clickable').forEach((el) => el.addEventListener('click', () => { sel = +el.dataset.i; draw(); }));
    };
    draw();
  }

  // ===== 9. Spatial & Sequence (Resize, GridSample, RoiAlign, ReverseSequence) =====
  function renderSpatial(root, op) {
    if (op === 'Resize') {
      let mode = 'nearest';
      const draw = () => {
        const near = [[10, 10, 40, 40], [10, 10, 40, 40], [70, 70, 100, 100], [70, 70, 100, 100]];
        const lin = [[10, 20, 30, 40], [30, 40, 50, 60], [50, 60, 70, 80], [70, 80, 90, 100]];
        const out = mode === 'nearest' ? near : lin;
        const shade = (v) => `rgba(29, 111, 232, ${(0.12 + (v / 100) * 0.55).toFixed(2)})`;
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">補間方式を切り替えて、拡大したときの「カクカク（nearest）」と「なめらか（linear）」の違いを見比べましょう</span>
            <div class="viz-controls">
              <button class="viz-btn ${mode === 'nearest' ? 'active' : ''}" data-m="nearest">nearest（最近傍）</button>
              <button class="viz-btn ${mode === 'linear' ? 'active' : ''}" data-m="linear">linear（線形補間）</button>
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">入力 2×2</div>
              <div class="viz-grid" style="grid-template-columns:repeat(2,50px)">
                ${[10, 40, 70, 100].map((v) => `<div class="viz-cell" style="background:${shade(v)}">${v}</div>`).join('')}
              </div>
            </div>
            <div class="viz-op-symbol">→ 2倍拡大 →</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力 4×4 (${mode})</div>
              <div class="viz-grid" style="grid-template-columns:repeat(4,48px)">
                ${out.flat().map((v) => `<div class="viz-cell" style="background:${shade(v)}">${v}</div>`).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout">${mode === 'nearest' ? '最も近い元ピクセルの値をそのままコピーするため、高速ですがブロック状になります。' : '周囲のピクセル値を距離に応じて混ぜ合わせるため、滑らかなグラデーションになります。'}</div>
        `;
        root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; draw(); }));
      };
      draw();
      return;
    }

    if (op === 'ReverseSequence') {
      const X = [['A', 'B', 'C', 'PAD'], ['X', 'Y', 'PAD', 'PAD']];
      const lens = [3, 2];
      const Y = [['C', 'B', 'A', 'PAD'], ['Y', 'X', 'PAD', 'PAD']];
      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">各バッチで指定された有効長（sequence_lens）の先頭部分だけを逆順にし、後ろの PAD は動かしません</span></div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">入力 [Batch=2, Time=4]</div>
            <div class="viz-grid" style="grid-template-columns:repeat(4,54px)">
              ${X.map((row, b) => row.map((v, t) => `<div class="viz-cell ${t < lens[b] ? 'hl-a' : 'hl-dim'}">${v}</div>`).join('')).join('')}
            </div>
          </div>
          <div class="viz-op-symbol">→ len=[3,2] →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 [Batch=2, Time=4]</div>
            <div class="viz-grid" style="grid-template-columns:repeat(4,54px)">
              ${Y.map((row, b) => row.map((v, t) => `<div class="viz-cell ${t < lens[b] ? 'hl-y' : 'hl-dim'}">${v}</div>`).join('')).join('')}
            </div>
          </div>
        </div>
        <div class="viz-readout">バッチ 0 は先頭 <strong>3 文字（A,B,C → C,B,A）</strong>、バッチ 1 は先頭 <strong>2 文字（X,Y → Y,X）</strong> だけが反転され、PAD は末尾に固定されます。</div>
      `;
      return;
    }

    if (op === 'GridSample') {
      let mode = 'flip';
      const draw = () => {
        const X = [[10, 20], [30, 40]];
        const grids = {
          flip: { label: '左右反転グリッド', g: ['(+1,-1)', '(-1,-1)', '(+1,+1)', '(-1,+1)'], out: [[20, 10], [40, 30]], note: 'x 座標を +1 と -1 で逆に指定すると、出力画像が左右反転します。' },
          zoom: { label: '中央ズームグリッド', g: ['(0,0)', '(0,0)', '(0,0)', '(0,0)'], out: [[25, 25], [25, 25]], note: '座標 (0, 0) は画像のど真ん中を指し、4 画素の平均 25 がバイリニア補間で取り出されます。' },
        };
        const cur = grids[mode];
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">grid（[-1, 1] の正規化座標 (x, y)）で「元画像のどこから値を持ってくるか」を自在に指定します</span>
            <div class="viz-controls">
              <button class="viz-btn ${mode === 'flip' ? 'active' : ''}" data-m="flip">左右反転の例</button>
              <button class="viz-btn ${mode === 'zoom' ? 'active' : ''}" data-m="zoom">中央サンプルの例</button>
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">入力画像 X (2×2)</div><div class="viz-grid" style="grid-template-columns:repeat(2,50px)">${X.flat().map((v) => `<div class="viz-cell hl-a">${v}</div>`).join('')}</div></div>
            <div class="viz-tensor"><div class="viz-tensor-label">${cur.label}</div><div class="viz-grid" style="grid-template-columns:repeat(2,74px)">${cur.g.map((v) => `<div class="viz-cell hl-b" style="font-size:.76rem">${v}</div>`).join('')}</div></div>
            <div class="viz-op-symbol">→</div>
            <div class="viz-tensor"><div class="viz-tensor-label">出力 Y (2×2)</div><div class="viz-grid" style="grid-template-columns:repeat(2,50px)">${cur.out.flat().map((v) => `<div class="viz-cell hl-y">${v}</div>`).join('')}</div></div>
          </div>
          <div class="viz-readout">${cur.note}</div>
        `;
        root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; draw(); }));
      };
      draw();
      return;
    }

    // RoiAlign
    root.innerHTML = `
      <div class="viz-toolbar"><span class="viz-hint">大きさが異なる物体枠（ROI）を、座標を丸めず補間して「すべて同じ固定サイズ（例: 2×2）」に揃えます</span></div>
      <div class="viz-stage">
        <div class="viz-tensor"><div class="viz-tensor-label">特徴マップ (4×4) ＋ 小数座標の ROI 枠</div>
          <div class="viz-grid" style="grid-template-columns:repeat(4,44px);position:relative">
            ${Array.from({ length: 16 }, (_, i) => {
              const r = Math.floor(i / 4), c = i % 4;
              const inRoi = r >= 1 && r <= 2 && c >= 1 && c <= 3;
              return `<div class="viz-cell ${inRoi ? 'hl-a' : ''}">${i + 1}</div>`;
            }).join('')}
          </div>
        </div>
        <div class="viz-op-symbol">→ 補間して揃える →</div>
        <div class="viz-tensor"><div class="viz-tensor-label">出力 ROI 特徴 (固定 2×2)</div>
          <div class="viz-grid" style="grid-template-columns:repeat(2,54px)">
            <div class="viz-cell hl-y">6.5</div><div class="viz-cell hl-y">7.8</div>
            <div class="viz-cell hl-y">10.5</div><div class="viz-cell hl-y">11.8</div>
          </div>
        </div>
      </div>
      <div class="viz-readout"><strong>なぜ Align（整列）？</strong> 座標を整数に丸めると物体位置が数ピクセルずれてマスク精度が落ちるため、小数座標のままバイリニア補間で丁寧に切り出します。</div>
    `;
  }

  // ===== 10. LSTM / GRU / RotaryEmbedding =====
  function renderRnnRope(root, op) {
    if (op === 'RotaryEmbedding') {
      let pos = 1;
      root.innerHTML = `
        <div class="viz-toolbar">
          <span class="viz-hint">トークン位置 pos のスライダーを動かすと、特徴ペア (x1, x2) が位置に応じて回転する様子を確認できます</span>
          <div class="viz-controls">
            <label class="viz-slider-group">位置 pos = <input id="vPos" type="range" min="0" max="8" step="1" value="${pos}"><span id="vPosV">${pos}</span></label>
          </div>
        </div>
        <div class="viz-curve-wrap">
          <div class="viz-canvas-box"><canvas id="vRope" width="380" height="270"></canvas></div>
          <div id="vRopeInfo" class="viz-sample-list"></div>
        </div>
        <div id="vRopeReadout" class="viz-readout"></div>
      `;
      const canvas = root.querySelector('#vRope');
      const ctx = canvas.getContext('2d');
      const cx = canvas.width / 2, cy = canvas.height / 2, R = 95;

      function draw() {
        const dark = document.documentElement.getAttribute('data-theme') === 'dark';
        const theta = pos * (Math.PI / 6); // 30度ずつ回転
        const x1 = 1.0, x2 = 0.0;
        const y1 = x1 * Math.cos(theta) - x2 * Math.sin(theta);
        const y2 = x1 * Math.sin(theta) + x2 * Math.cos(theta);

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = dark ? '#2d415c' : '#d6e2ef';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - R - 20, cy); ctx.lineTo(cx + R + 20, cy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx, cy - R - 20); ctx.lineTo(cx, cy + R + 20); ctx.stroke();

        // Original vector (pos=0)
        ctx.strokeStyle = dark ? '#7c93ad' : '#94a8bd';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + R, cy); ctx.stroke();
        ctx.setLineDash([]);

        // Rotated vector
        const ex = cx + y1 * R, ey = cy - y2 * R;
        ctx.strokeStyle = '#1d6fe8';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.fillStyle = '#ea580c';
        ctx.beginPath(); ctx.arc(ex, ey, 7, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = dark ? '#e6eef7' : '#16324a';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(`θ = ${pos * 30}°`, cx + 10, cy - 10);

        root.querySelector('#vRopeInfo').innerHTML = `
          <div class="viz-sample-row"><span>元のペア (x1, x2)</span><span><b>(1.0, 0.0)</b></span></div>
          <div class="viz-sample-row"><span>回転角 θ (pos=${pos})</span><span><b>${pos * 30}°</b></span></div>
          <div class="viz-sample-row"><span>cos(θ), sin(θ)</span><span><b>${fmt(Math.cos(theta))}, ${fmt(Math.sin(theta))}</b></span></div>
          <div class="viz-sample-row active"><span>回転後 (y1, y2)</span><span><b>(${fmt(y1)}, ${fmt(y2)})</b></span></div>
        `;
        root.querySelector('#vRopeReadout').innerHTML = `<strong>RoPE の仕組み：</strong> 2 つのトークンの内積を取ると角度の差（相対距離 <strong>posA − posB</strong>）だけが残るため、長い文章でも距離関係を保てます。`;
      }
      root.querySelector('#vPos').addEventListener('input', (e) => {
        pos = +e.target.value;
        root.querySelector('#vPosV').textContent = pos;
        draw();
      });
      draw();
      return;
    }

    const gates = op === 'LSTM' ? [
      { name: '① 忘却ゲート f (Forget)', formula: 'f = σ(X·Wf + H·Rf)', desc: '長期記憶（セル状態 C）のうち「もう要らない古い情報」を 0〜1 の割合で消しゴムのように消します。' },
      { name: '② 入力ゲート i ＋ 候補 c', formula: 'i = σ(...), c = tanh(...)', desc: '今の入力から作った新しい情報候補 c のうち「どれくらい長期記憶へ書き込むか」を i で調整します。' },
      { name: '③ 長期記憶の更新 C_t', formula: 'C_t = f ⊙ C_{t-1} + i ⊙ c', desc: '残した古い記憶と新しく書き込んだ記憶を足し算で更新します（足し算のため勾配が消えにくくなります）。' },
      { name: '④ 出力ゲート o → H_t', formula: 'H_t = o ⊙ tanh(C_t)', desc: '長期記憶 C_t の中から「今この瞬間に外へ見せる情報」だけを o でフィルターして隠れ状態 H_t にします。' },
    ] : [
      { name: '① リセットゲート r (Reset)', formula: 'r = σ(X·Wr + H·Rr)', desc: '新しい候補を作るときに「過去の記憶 H_{t-1} をどれくらい参照するか（0 なら過去をいったん忘れる）」を決めます。' },
      { name: '② 新しい候補 h_cand', formula: 'h = tanh(X·Wh + (r⊙H)·Rh)', desc: '今の入力 X と、リセットゲートを通した過去状態から「今のステップの新しい記憶候補」を作ります。' },
      { name: '③ 更新ゲート z (Update)', formula: 'z = σ(X·Wz + H·Rz)', desc: '「過去の記憶をそのまま残す割合 z」と「新しい候補で上書きする割合 (1 - z)」のブレンド比率を決めます。' },
      { name: '④ 最終状態 H_t のブレンド', formula: 'H_t = z ⊙ H_{t-1} + (1 - z) ⊙ h', desc: 'LSTM のように長期/短期を 2 つに分けず、1 本の状態 H_t を混ぜ合わせるだけで軽く高速に更新します。' },
    ];
    let sel = 0;
    const draw = () => {
      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">各ステップのカードをクリックすると、${op} の内部で記憶が更新される流れを順に確認できます</span></div>
        <div class="gate-diagram">
          ${gates.map((g, i) => `
            <div class="gate-card ${i === sel ? 'active' : ''}" data-i="${i}">
              <div class="gate-title">${g.name}</div>
              <div class="gate-formula">${g.formula}</div>
              <div class="gate-desc">${g.desc}</div>
            </div>
          `).join('')}
        </div>
        <div class="viz-readout"><strong>注目中：${gates[sel].name}</strong>（${gates[sel].desc}）</div>
      `;
      root.querySelectorAll('.gate-card').forEach((c) => c.addEventListener('click', () => { sel = +c.dataset.i; draw(); }));
    };
    draw();
  }

  // Router mapping all 98 ops
  const ROUTER = {
    // 1. func_curve (24)
    Abs: renderFuncCurve, Neg: renderFuncCurve, Exp: renderFuncCurve, Log: renderFuncCurve,
    Sqrt: renderFuncCurve, Sin: renderFuncCurve, Cos: renderFuncCurve, Erf: renderFuncCurve,
    Ceil: renderFuncCurve, Floor: renderFuncCurve, Round: renderFuncCurve, Clip: renderFuncCurve,
    Relu: renderFuncCurve, LeakyRelu: renderFuncCurve, Elu: renderFuncCurve, PRelu: renderFuncCurve,
    Gelu: renderFuncCurve, Sigmoid: renderFuncCurve, HardSigmoid: renderFuncCurve, Swish: renderFuncCurve,
    HardSwish: renderFuncCurve, Mish: renderFuncCurve, Softplus: renderFuncCurve, Tanh: renderFuncCurve,
    // 2. elem_binary (16)
    Add: renderElemBinary, Sub: renderElemBinary, Mul: renderElemBinary, Div: renderElemBinary,
    Pow: renderElemBinary, Max: renderElemBinary, Min: renderElemBinary,
    Equal: renderElemBinary, Greater: renderElemBinary, GreaterOrEqual: renderElemBinary,
    Less: renderElemBinary, LessOrEqual: renderElemBinary, And: renderElemBinary, Xor: renderElemBinary,
    Not: renderElemBinary, Where: renderElemBinary,
    // 3. matmul (2)
    MatMul: renderMatMul, Gemm: renderMatMul,
    // 4. window_2d (6)
    Conv: renderWindow2D, ConvTranspose: renderWindow2D, MaxPool: renderWindow2D,
    AveragePool: renderWindow2D, GlobalAveragePool: renderWindow2D, GlobalMaxPool: renderWindow2D,
    // 5. reduce & softmax (12)
    ReduceSum: renderReduce, ReduceMean: renderReduce, ReduceMax: renderReduce, ReduceMin: renderReduce,
    ReduceProd: renderReduce, ReduceL1: renderReduce, ReduceL2: renderReduce, ReduceSumSquare: renderReduce,
    ReduceLogSum: renderReduce, ReduceLogSumExp: renderReduce, Softmax: renderReduce, LogSoftmax: renderReduce,
    // 6. norm_cube (6)
    BatchNormalization: renderNormCube, LayerNormalization: renderNormCube, InstanceNormalization: renderNormCube,
    GroupNormalization: renderNormCube, RMSNormalization: renderNormCube, LpNormalization: renderNormCube,
    // 7. shape_flow (17)
    Reshape: renderShapeFlow, Transpose: renderShapeFlow, Flatten: renderShapeFlow, Squeeze: renderShapeFlow,
    Unsqueeze: renderShapeFlow, Concat: renderShapeFlow, Split: renderShapeFlow, Slice: renderShapeFlow,
    Pad: renderShapeFlow, Tile: renderShapeFlow, Expand: renderShapeFlow, Cast: renderShapeFlow,
    Constant: renderShapeFlow, ConstantOfShape: renderShapeFlow, Identity: renderShapeFlow,
    DepthToSpace: renderShapeFlow, SpaceToDepth: renderShapeFlow,
    // 8. index_viz (8)
    ArgMax: renderIndexViz, ArgMin: renderIndexViz, Gather: renderIndexViz, GatherElements: renderIndexViz,
    GatherND: renderIndexViz, ScatterElements: renderIndexViz, ScatterND: renderIndexViz, TopK: renderIndexViz,
    // 9. spatial (4)
    Resize: renderSpatial, GridSample: renderSpatial, RoiAlign: renderSpatial, ReverseSequence: renderSpatial,
    // 10. rnn_rope (3)
    LSTM: renderRnnRope, GRU: renderRnnRope, RotaryEmbedding: renderRnnRope,
    // Extended func_curve & elem_binary ops
    Acos: renderFuncCurve, Acosh: renderFuncCurve, Asin: renderFuncCurve, Asinh: renderFuncCurve,
    Atan: renderFuncCurve, Atanh: renderFuncCurve, Cosh: renderFuncCurve, Sinh: renderFuncCurve,
    Tan: renderFuncCurve, Expm1: renderFuncCurve, Log1p: renderFuncCurve, Reciprocal: renderFuncCurve,
    Sign: renderFuncCurve, Celu: renderFuncCurve, Selu: renderFuncCurve, Shrink: renderFuncCurve,
    Softsign: renderFuncCurve, ThresholdedRelu: renderFuncCurve,
    Or: renderElemBinary, Mod: renderElemBinary, Sum: renderElemBinary, Mean: renderElemBinary,
  };

  window.ONNX_VIZ_ROUTER = ROUTER;
  window.ONNX_VIZ_UTILS = { fmt, PALETTE };

  window.addEventListener('DOMContentLoaded', () => {
    const root = document.getElementById('interactiveViz');
    const op = document.body.dataset.op;
    const fn = window.ONNX_VIZ_ROUTER && window.ONNX_VIZ_ROUTER[op];
    if (root && op && fn) {
      fn(root, op);
      const themeBtn = document.getElementById('themeToggle');
      if (themeBtn) {
        themeBtn.addEventListener('click', () => setTimeout(() => fn(root, op), 20));
      }
    }
  });
})();
