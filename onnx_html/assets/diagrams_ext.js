/* ONNX Operator Reference - Extended Interactive Diagram Engine (Remaining 91 Operators -> 211/211 Complete) */
(function () {
  const R = window.ONNX_VIZ_ROUTER;
  const { fmt, PALETTE } = window.ONNX_VIZ_UTILS;

  // --- A. Cumulative ops (CumSum, CumProd, LogCumSumExp) ---
  function renderCumOp(root, op) {
    const arr = op === 'CumProd' ? [2, 3, 4, 2] : (op === 'LogCumSumExp' ? [0.0, 0.0, 0.0, 0.0] : [1, 2, 3, 4]);
    let excl = false, rev = false, sel = 2;
    function draw() {
      const n = arr.length;
      const out = [];
      for (let i = 0; i < n; i++) {
        const range = rev
          ? (excl ? arr.slice(i + 1) : arr.slice(i))
          : (excl ? arr.slice(0, i) : arr.slice(0, i + 1));
        if (op === 'CumSum') out.push(range.reduce((a, b) => a + b, 0));
        else if (op === 'CumProd') out.push(range.reduce((a, b) => a * b, 1));
        else {
          if (!range.length) out.push(-Infinity);
          else { const m = Math.max(...range); out.push(m + Math.log(range.reduce((a, b) => a + Math.exp(b - m), 0))); }
        }
      }
      const inRange = (idx) => rev ? (excl ? idx > sel : idx >= sel) : (excl ? idx < sel : idx <= sel);
      root.innerHTML = `
        <div class="viz-toolbar">
          <span class="viz-hint">出力セルをクリックすると、先頭（または末尾）からどこまで累計されたかハイライトされます</span>
          <div class="viz-controls">
            ${op !== 'LogCumSumExp' ? `
              <button class="viz-btn ${excl ? 'active' : ''}" data-t="excl">exclusive = ${excl ? 1 : 0}</button>
              <button class="viz-btn ${rev ? 'active' : ''}" data-t="rev">reverse = ${rev ? 1 : 0}</button>
            ` : ''}
          </div>
        </div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">入力 x [4]</div>
            <div class="viz-grid" style="grid-template-columns:repeat(4,56px)">
              ${arr.map((v, i) => `<div class="viz-cell ${inRange(i) ? 'hl-a' : 'hl-dim'}">${v}</div>`).join('')}
            </div>
          </div>
          <div class="viz-op-symbol">→ ${op} →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 y [4]</div>
            <div class="viz-grid" style="grid-template-columns:repeat(4,62px)">
              ${out.map((v, i) => `<div class="viz-cell clickable ${i === sel ? 'hl-y' : ''}" data-i="${i}">${fmt(v)}</div>`).join('')}
            </div>
          </div>
        </div>
        <div class="viz-readout"><strong>位置 y[${sel}]：</strong> 緑色の入力要素をまとめて累計 → <strong>${fmt(out[sel])}</strong></div>
      `;
      root.querySelectorAll('.viz-cell.clickable').forEach((c) => c.addEventListener('click', () => { sel = +c.dataset.i; draw(); }));
      root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.t === 'excl') excl = !excl;
        if (b.dataset.t === 'rev') rev = !rev;
        draw();
      }));
    }
    draw();
  }

  // --- B. Bitwise & BitShift & Pack/Unpack/BitCast ---
  function renderBitwise(root, op) {
    const toBin4 = (n) => (n & 0xF).toString(2).padStart(4, '0');
    const toBin8 = (n) => (n & 0xFF).toString(2).padStart(8, '0');

    if (op === 'BitCast') {
      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">メモリ上の 32 ビット列を 1 ビットも変えず「型のメガネ」だけ替えて読み直します</span></div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">float32 として読む</div><div class="viz-cell hl-a" style="padding:10px 18px">1.0</div></div>
          <div class="viz-op-symbol">＝</div>
          <div class="viz-tensor"><div class="viz-tensor-label">メモリ上の生 32bit</div><div class="viz-cell hl-pad" style="padding:10px 14px;font-size:.78rem">00111111 10000000 00000000 00000000</div></div>
          <div class="viz-op-symbol">＝</div>
          <div class="viz-tensor"><div class="viz-tensor-label">uint32 として読む</div><div class="viz-cell hl-y" style="padding:10px 18px">1065353216</div></div>
        </div>
        <div class="viz-readout">数値変換（<code>Cast</code>: 1.0 → 1）ではなく、生ビット列 <strong>0x3F800000</strong> の再解釈です。</div>
      `;
      return;
    }
    if (op === 'Pack' || op === 'Unpack') {
      const isPack = op === 'Pack';
      root.innerHTML = `
        <div class="viz-toolbar"><span class="viz-hint">4-bit 要素 2 個 ⇔ 8-bit (uint8) 1 バイトのビットパッキング対応</span></div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">${isPack ? '入力: 4-bit 要素 [4]' : '入力: パック済み uint8 [2]'}</div>
            <div class="viz-grid" style="grid-template-columns:repeat(${isPack ? 4 : 2},${isPack ? '54px' : '92px'})">
              ${isPack ? [3, 10, 5, 12].map((v, i) => `<div class="viz-cell ${i < 2 ? 'hl-a' : 'hl-b'}">${v}</div>`).join('')
                : ['0xA3 (10|3)', '0xC5 (12|5)'].map((v, i) => `<div class="viz-cell ${i === 0 ? 'hl-a' : 'hl-b'}" style="font-size:.78rem">${v}</div>`).join('')}
            </div>
          </div>
          <div class="viz-op-symbol">→ ${op} →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">${isPack ? '出力: パック済み uint8 [2]' : '出力: 展開 4-bit 要素 [4]'}</div>
            <div class="viz-grid" style="grid-template-columns:repeat(${isPack ? 2 : 4},${isPack ? '92px' : '54px'})">
              ${isPack ? ['0xA3 (10|3)', '0xC5 (12|5)'].map((v, i) => `<div class="viz-cell ${i === 0 ? 'hl-a' : 'hl-b'}" style="font-size:.78rem">${v}</div>`).join('')
                : [3, 10, 5, 12].map((v, i) => `<div class="viz-cell ${i < 2 ? 'hl-a' : 'hl-b'}">${v}</div>`).join('')}
            </div>
          </div>
        </div>
        <div class="viz-readout">同じ色どうしが 1 バイトにまとまっています（メモリ容量が半分に圧縮されます）。</div>
      `;
      return;
    }

    let a = 6, b = 3, shift = 1, dir = 'LEFT';
    function draw() {
      let res = 0, expr = '';
      if (op === 'BitwiseNot') { res = (~a) & 0xFF; expr = `~${a} (${toBin8(a)}) = ${res} (${toBin8(res)})`; }
      else if (op === 'BitwiseAnd') { res = a & b; expr = `${a} (${toBin4(a)}) & ${b} (${toBin4(b)}) = ${res} (${toBin4(res)})`; }
      else if (op === 'BitwiseOr') { res = a | b; expr = `${a} (${toBin4(a)}) | ${b} (${toBin4(b)}) = ${res} (${toBin4(res)})`; }
      else if (op === 'BitwiseXor') { res = a ^ b; expr = `${a} (${toBin4(a)}) ^ ${b} (${toBin4(b)}) = ${res} (${toBin4(res)})`; }
      else { res = dir === 'LEFT' ? (a << shift) : (a >> shift); expr = `${a} (${toBin8(a)}) ${dir === 'LEFT' ? '<<' : '>>'} ${shift} = ${res} (${toBin8(res)})`; }

      root.innerHTML = `
        <div class="viz-toolbar">
          <span class="viz-hint">スライダーで数値を変えると 2 進数のビット計算がリアルタイムに確認できます</span>
          <div class="viz-controls">
            <label class="viz-slider-group">A = <input id="vA" type="range" min="0" max="15" value="${a}"><span>${a}</span></label>
            ${op === 'BitShift'
              ? `<label class="viz-slider-group">シフト = <input id="vS" type="range" min="0" max="3" value="${shift}"><span>${shift}</span></label>
                 <button class="viz-btn ${dir === 'LEFT' ? 'active' : ''}" data-d="LEFT">LEFT (&lt;&lt;)</button>
                 <button class="viz-btn ${dir === 'RIGHT' ? 'active' : ''}" data-d="RIGHT">RIGHT (&gt;&gt;)</button>`
              : (op !== 'BitwiseNot' ? `<label class="viz-slider-group">B = <input id="vB" type="range" min="0" max="15" value="${b}"><span>${b}</span></label>` : '')}
          </div>
        </div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">A = ${a}</div><div class="viz-cell hl-a" style="padding:8px 16px">${op === 'BitShift' || op === 'BitwiseNot' ? toBin8(a) : toBin4(a)}</div></div>
          ${op !== 'BitwiseNot' ? `<div class="viz-op-symbol">${op === 'BitShift' ? (dir === 'LEFT' ? '<<' : '>>') : op.replace('Bitwise', '')}</div>
          <div class="viz-tensor"><div class="viz-tensor-label">${op === 'BitShift' ? `shift = ${shift}` : `B = ${b}`}</div><div class="viz-cell hl-b" style="padding:8px 16px">${op === 'BitShift' ? shift + ' bit' : toBin4(b)}</div></div>` : '<div class="viz-op-symbol">→ ~ →</div>'}
          <div class="viz-op-symbol">=</div>
          <div class="viz-tensor"><div class="viz-tensor-label">出力 = ${res}</div><div class="viz-cell hl-y" style="padding:8px 16px">${op === 'BitShift' || op === 'BitwiseNot' ? toBin8(res) : toBin4(res)}</div></div>
        </div>
        <div class="viz-readout"><strong>ビット演算：</strong> ${expr}</div>
      `;
      root.querySelector('#vA').addEventListener('input', (e) => { a = +e.target.value; draw(); });
      if (root.querySelector('#vB')) root.querySelector('#vB').addEventListener('input', (e) => { b = +e.target.value; draw(); });
      if (root.querySelector('#vS')) root.querySelector('#vS').addEventListener('input', (e) => { shift = +e.target.value; draw(); });
      root.querySelectorAll('.viz-btn').forEach((btn) => btn.addEventListener('click', () => { dir = btn.dataset.d; draw(); }));
    }
    draw();
  }

  // --- C. Quantization Interactive Visualizer ---
  function renderQuant(root, op) {
    let scale = 0.05, zp = 128;
    const xs = [-1.0, 0.0, 1.0, 2.0];
    function draw() {
      const qs = xs.map((x) => Math.max(0, Math.min(255, Math.round(x / scale) + zp)));
      const deqs = qs.map((q) => (q - zp) * scale);
      const isDeq = op === 'DequantizeLinear' || op === 'DequantizePacked';
      const isIntOp = ['ConvInteger', 'MatMulInteger', 'QLinearConv', 'QLinearMatMul'].includes(op);

      if (isIntOp) {
        root.innerHTML = `
          <div class="viz-toolbar"><span class="viz-hint">8-bit 整数どうしで計算し、メモリ 1/4 ＆ 高速整数命令で実行します</span></div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">量子化入力 (uint8, zp=128)</div><div class="viz-cell hl-a" style="padding:8px 16px">130 (実質 +2)</div></div>
            <div class="viz-op-symbol">×</div>
            <div class="viz-tensor"><div class="viz-tensor-label">量子化重み (int8, zp=0)</div><div class="viz-cell hl-b" style="padding:8px 16px">3</div></div>
            <div class="viz-op-symbol">→</div>
            <div class="viz-tensor"><div class="viz-tensor-label">int32 累算</div><div class="viz-cell hl-pad" style="padding:8px 16px">(130-128)×3 = 6</div></div>
            ${op.startsWith('QLinear') ? `<div class="viz-op-symbol">→ 再量子化 →</div><div class="viz-tensor"><div class="viz-tensor-label">出力 (uint8)</div><div class="viz-cell hl-y" style="padding:8px 16px">129</div></div>` : ''}
          </div>
          <div class="viz-readout"><strong>${op}：</strong> ${op.startsWith('QLinear') ? '再スケーリングと出力ゼロ点加算まで 1 ノードで完結し、そのまま 8-bit で出力します。' : 'あふれない int32 のまま出力します（後続で scale を掛けて float へ戻します）。'}</div>
        `;
        return;
      }

      root.innerHTML = `
        <div class="viz-toolbar">
          <span class="viz-hint">scale と zero_point を動かして、float32 ⇔ uint8 量子化の変換と量子化誤差を体感しましょう</span>
          <div class="viz-controls">
            <label class="viz-slider-group">scale = <input id="vSc" type="range" min="0.02" max="0.2" step="0.01" value="${scale}"><span>${fmt(scale)}</span></label>
            <label class="viz-slider-group">zero_point = <input id="vZp" type="range" min="0" max="200" step="8" value="${zp}"><span>${zp}</span></label>
          </div>
        </div>
        <div class="viz-stage">
          <div class="viz-tensor"><div class="viz-tensor-label">${isDeq ? '入力: 量子化 uint8' : '入力: float32'}</div>
            <div class="viz-grid" style="grid-template-columns:repeat(4,58px)">
              ${(isDeq ? qs : xs).map((v) => `<div class="viz-cell hl-a">${fmt(v)}</div>`).join('')}
            </div>
          </div>
          <div class="viz-op-symbol">→ ${op} →</div>
          <div class="viz-tensor"><div class="viz-tensor-label">${isDeq ? '復元: float32' : '出力: uint8'}</div>
            <div class="viz-grid" style="grid-template-columns:repeat(4,58px)">
              ${(isDeq ? deqs : qs).map((v) => `<div class="viz-cell hl-y">${fmt(v)}</div>`).join('')}
            </div>
          </div>
        </div>
        <div class="viz-readout">
          ${isDeq ? `<strong>逆量子化式：</strong> (${qs[2]} - ${zp}) × ${fmt(scale)} = <strong>${fmt(deqs[2])}</strong>`
                  : `<strong>量子化式：</strong> clip(round(${xs[2]} / ${fmt(scale)}) + ${zp}, 0, 255) = <strong>${qs[2]}</strong>`}
        </div>
      `;
      root.querySelector('#vSc').addEventListener('input', (e) => { scale = parseFloat(e.target.value); draw(); });
      root.querySelector('#vZp').addEventListener('input', (e) => { zp = +e.target.value; draw(); });
    }
    draw();
  }

  // --- D. Signal & Window Canvas Visualizer ---
  function renderSignal(root, op) {
    root.innerHTML = `
      <div class="viz-toolbar"><span class="viz-hint">${op} の波形・周波数特性カーブ（Canvas リアルタイム描画）</span></div>
      <div class="viz-canvas-box"><canvas id="vSig" width="640" height="220"></canvas></div>
      <div id="vSigRead" class="viz-readout"></div>
    `;
    const canvas = root.querySelector('#vSig');
    const ctx = canvas.getContext('2d');
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const W = canvas.width, H = canvas.height;
    ctx.strokeStyle = dark ? '#2a3d58' : '#dde7f2';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(40, H - 30); ctx.lineTo(W - 20, H - 30); ctx.stroke();

    if (['HannWindow', 'HammingWindow', 'BlackmanWindow'].includes(op)) {
      const N = 64;
      ctx.strokeStyle = '#1d6fe8'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let n = 0; n <= N; n++) {
        let w = 0;
        if (op === 'HannWindow') w = 0.5 * (1 - Math.cos(2 * Math.PI * n / N));
        else if (op === 'HammingWindow') w = 0.54 - 0.46 * Math.cos(2 * Math.PI * n / N);
        else w = 0.42 - 0.5 * Math.cos(2 * Math.PI * n / N) + 0.08 * Math.cos(4 * Math.PI * n / N);
        const px = 40 + (n / N) * (W - 60);
        const py = (H - 30) - w * (H - 60);
        if (n === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      root.querySelector('#vSigRead').innerHTML = `<strong>${op}：</strong> 中央で 1.0、両端で ${op === 'HammingWindow' ? '0.08' : '0.0'} になる滑らかな窓カーブを生成します。`;
    } else if (op === 'MelWeightMatrix') {
      // Draw 6 overlapping triangular Mel filters
      const centers = [80, 150, 235, 340, 465, 590];
      for (let i = 1; i < centers.length - 1; i++) {
        ctx.strokeStyle = PALETTE[i % PALETTE.length];
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(centers[i - 1], H - 30);
        ctx.lineTo(centers[i], 30);
        ctx.lineTo(centers[i + 1], H - 30);
        ctx.stroke();
      }
      root.querySelector('#vSigRead').innerHTML = `<strong>メル三角フィルタバンク：</strong> 左（低音）ほど幅が狭く細かく、右（高音）ほど幅が広い三角フィルタで人間の耳の特性を再現します。`;
    } else {
      // DFT / STFT: time wave on left -> frequency bars on right
      ctx.strokeStyle = '#0d9488'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const t = i / 120;
        const val = Math.sin(2 * Math.PI * 3 * t) + 0.5 * Math.sin(2 * Math.PI * 8 * t);
        const px = 30 + t * 250;
        const py = H / 2 - val * 48;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.fillStyle = dark ? '#e6eef7' : '#16324a';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('時間波形 →', 120, H - 8);
      ctx.fillText('周波数スペクトル（低音〜高音）', 360, H - 8);
      const bars = [10, 14, 95, 18, 12, 10, 14, 55, 12, 8];
      bars.forEach((h, i) => {
        ctx.fillStyle = (i === 2 || i === 7) ? '#1d6fe8' : '#94a8bd';
        ctx.fillRect(350 + i * 24, H - 32 - h * 1.4, 16, h * 1.4);
      });
      root.querySelector('#vSigRead').innerHTML = `<strong>${op}：</strong> 混ざり合った時間波形から、含まれる周波数ピーク（3Hz と 8Hz）を分離して取り出します。`;
    }
  }

  // --- E. Control Flow, Sequence & Optional ---
  function renderControlSeq(root, op) {
    if (op === 'If') {
      let cond = true;
      const draw = () => {
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">cond のスイッチを切り替えて、実行されるサブグラフの変化を確認しましょう</span>
            <div class="viz-controls">
              <button class="viz-btn ${cond ? 'active' : ''}" data-c="1">cond = true</button>
              <button class="viz-btn ${!cond ? 'active' : ''}" data-c="0">cond = false</button>
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-cell ${cond ? 'hl-true' : 'hl-false'}" style="padding:10px 18px">cond = ${cond}</div>
            <div class="viz-op-symbol">→</div>
            <div class="gate-diagram" style="flex:1;max-width:460px">
              <div class="gate-card ${cond ? 'active' : ''}" style="${!cond ? 'opacity:.45' : ''}">
                <div class="gate-title">[true] then_branch</div>
                <div class="gate-formula">y = x × 2 → [6]</div>
                <div class="gate-desc">${cond ? '現在こちらを実行中' : 'スキップ（実行しない）'}</div>
              </div>
              <div class="gate-card ${!cond ? 'active' : ''}" style="${cond ? 'opacity:.45' : ''}">
                <div class="gate-title">[false] else_branch</div>
                <div class="gate-formula">y = x + 10 → [13]</div>
                <div class="gate-desc">${!cond ? '現在こちらを実行中' : 'スキップ（実行しない）'}</div>
              </div>
            </div>
          </div>
          <div class="viz-readout"><strong>出力結果：</strong> ${cond ? '[6]（then_branch のみ実行）' : '[13]（else_branch のみ実行）'}</div>
        `;
        root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { cond = b.dataset.c === '1'; draw(); }));
      };
      draw();
      return;
    }

    if (op === 'Loop' || op === 'Scan') {
      let step = 1;
      const xs = [1, 2, 3, 4];
      const draw = () => {
        const states = [0, 1, 3, 6, 10];
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">ステップを進めて「状態 state が次の周回へバトンパスされる」動きを確認できます</span>
            <div class="viz-controls">
              ${[1, 2, 3, 4].map((s) => `<button class="viz-btn ${step === s ? 'active' : ''}" data-s="${s}">周回 ${s}</button>`).join('')}
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">前の状態 state</div><div class="viz-cell hl-a" style="padding:10px 18px">${states[step - 1]}</div></div>
            <div class="viz-op-symbol">+</div>
            <div class="viz-tensor"><div class="viz-tensor-label">${op === 'Scan' ? `入力スライス x[${step - 1}]` : `周回 i=${step - 1}`}</div><div class="viz-cell hl-b" style="padding:10px 18px">${xs[step - 1]}</div></div>
            <div class="viz-op-symbol">→ body →</div>
            <div class="viz-tensor"><div class="viz-tensor-label">更新状態 state</div><div class="viz-cell hl-y" style="padding:10px 18px">${states[step]}</div></div>
          </div>
          <div class="viz-readout"><strong>これまでの scan 出力履歴：</strong> [${states.slice(1, step + 1).join(', ')}]（最終状態 = <strong>${states[step]}</strong>）</div>
        `;
        root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { step = +b.dataset.s; draw(); }));
      };
      draw();
      return;
    }

    if (op.startsWith('Optional')) {
      let hasVal = true;
      const draw = () => {
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">「中身あり」と「空 (None)」を切り替えて挙動を確認しましょう</span>
            <div class="viz-controls">
              <button class="viz-btn ${hasVal ? 'active' : ''}" data-v="1">値あり: Some([10, 20])</button>
              <button class="viz-btn ${!hasVal ? 'active' : ''}" data-v="0">空: None</button>
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-cell ${hasVal ? 'hl-a' : 'hl-dim'}" style="padding:10px 18px">${hasVal ? 'Optional([10, 20])' : 'Optional(None)'}</div>
            <div class="viz-op-symbol">→ ${op} →</div>
            <div class="viz-cell ${hasVal ? 'hl-y' : 'hl-b'}" style="padding:10px 18px">
              ${op === 'OptionalHasElement' ? (hasVal ? 'true' : 'false')
                : op === 'OptionalGetElement' ? (hasVal ? '[10, 20]（取り出し成功）' : 'エラー（空は開封不可）')
                : (hasVal ? 'Some([10, 20])' : 'None')}
            </div>
          </div>
          <div class="viz-readout">安全パターン：<strong>OptionalHasElement</strong> で true を確認してから <strong>OptionalGetElement</strong> で開封します。</div>
        `;
        root.querySelectorAll('.viz-btn').forEach((b) => b.addEventListener('click', () => { hasVal = b.dataset.v === '1'; draw(); }));
      };
      draw();
      return;
    }

    // Sequence ops
    const seqInfos = {
      SequenceConstruct: { before: 'T0=[1,2], T1=[3,4,5]', after: 'seq = [ [1,2], [3,4,5] ]', note: '形の違うテンソルを 1 つのリスト（Sequence）へまとめます。' },
      SequenceEmpty: { before: '入力なし (dtype=float)', after: 'seq = [ ] (長さ 0)', note: '空っぽのリストを新規作成します。' },
      SequenceAt: { before: 'seq = [ [10], [20,30], [40] ], pos=1', after: '取り出し → [20, 30]', note: '指定番号のテンソル 1 個を取り出します。' },
      SequenceInsert: { before: 'seq = [ [1], [2] ], 追加=[99]', after: 'seq = [ [1], [2], [99] ]', note: '末尾（または指定位置）にテンソルを 1 つ差し込みます。' },
      SequenceErase: { before: 'seq = [ [1], [2], [3] ], pos=1', after: 'seq = [ [1], [3] ]', note: '指定位置のテンソルを 1 つ削除します。' },
      SequenceLength: { before: 'seq = [ T0, T1, T2 ]', after: '長さ = 3 (int64)', note: 'リストに入っているテンソル個数を返します。' },
      SequenceMap: { before: 'seq = [ [1,2], [3,4,5] ]', after: '各要素に ×10 → [ [10,20], [30,40,50] ]', note: 'リスト内の全テンソルへ同じ処理 body を一括適用します。' },
      ConcatFromSequence: { before: 'seq = [ [1,2], [3,4] ]', after: '1テンソル化 → [1, 2, 3, 4]', note: 'リストの全テンソルを連結して通常の 1 テンソルに戻します。' },
      SplitToSequence: { before: 'テンソル [[1,2],[3,4]]', after: 'seq = [ [1,2], [3,4] ]', note: '1 テンソルを指定軸でバラしてシーケンス（リスト）にします。' },
    };
    const info = seqInfos[op];
    root.innerHTML = `
      <div class="viz-stage">
        <div class="viz-tensor"><div class="viz-tensor-label">入力</div><div class="viz-cell hl-a" style="height:auto;padding:12px 16px">${info.before}</div></div>
        <div class="viz-op-symbol">→ ${op} →</div>
        <div class="viz-tensor"><div class="viz-tensor-label">出力</div><div class="viz-cell hl-y" style="height:auto;padding:12px 16px">${info.after}</div></div>
      </div>
      <div class="viz-readout">${info.note}</div>
    `;
  }

  // --- F. Random / Loss / String / Misc Interactive Visualizers ---
  function renderMisc(root, op) {
    // Random ops with Live Reroll button
    if (['RandomNormal', 'RandomNormalLike', 'RandomUniform', 'RandomUniformLike', 'Bernoulli', 'Multinomial'].includes(op)) {
      const gen = () => {
        let vals = [];
        if (op === 'Bernoulli') {
          const ps = [0.1, 0.4, 0.7, 0.95];
          vals = ps.map((p) => ({ in: `p=${p}`, out: Math.random() < p ? 1 : 0 }));
        } else if (op === 'Multinomial') {
          const probs = [0.66, 0.24, 0.10];
          const pick = () => { const u = Math.random(); return u < 0.66 ? 0 : (u < 0.90 ? 1 : 2); };
          vals = [0, 1, 2, 3].map((i) => ({ in: `抽選#${i + 1}`, out: `クラス ${pick()}` }));
        } else if (op.includes('Normal')) {
          const randn = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * Math.PI * Math.random());
          vals = Array.from({ length: 6 }, () => ({ out: fmt(randn()) }));
        } else {
          vals = Array.from({ length: 6 }, () => ({ out: fmt(Math.random()) }));
        }
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">「再サンプリング」ボタンを押すと新しい乱数出力をその場で試せます</span>
            <div class="viz-controls"><button id="vRoll" class="viz-btn active" type="button">再サンプリング</button></div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">${op} の出力例</div>
              <div class="viz-grid" style="grid-template-columns:repeat(${vals.length === 4 ? 4 : 3},84px)">
                ${vals.map((v) => `<div class="viz-cell hl-y" style="font-size:.82rem">${v.in ? v.in + '→' : ''}${v.out}</div>`).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout"><strong>${op}：</strong> ${op.includes('Normal') ? '0 付近が出やすい正規分布（平均0・標準偏差1）' : op.includes('Uniform') ? '0.0〜1.0 から均等に出る一様分布' : op === 'Bernoulli' ? '各マスの確率 p に従う 0/1 コイントス' : 'スコア確率 [66%, 24%, 10%] に従う重み付きくじ引き'}</div>
        `;
        root.querySelector('#vRoll').addEventListener('click', gen);
      };
      gen();
      return;
    }

    // Attention / LinearAttention / SwiGLU / GeGLU / CausalConvWithState / GroupedMatMul / Einsum / Det / Trilu / Dropout / NonMaxSuppression / Loss / Shape / Size / OneHot / NonZero / Compress / Unique / Range / EyeLike / CenterCropPad / CastLike / IsInf / IsNaN / String* / etc.
    if (op === 'Trilu' || op === 'EyeLike') {
      let k = 0, upper = 0;
      const draw = () => {
        const grid = [];
        for (let r = 0; r < 4; r++) {
          for (let c = 0; c < 4; c++) {
            const val = op === 'EyeLike'
              ? (c - r === k ? 1 : 0)
              : (upper ? (c >= r + k ? r * 4 + c + 1 : 0) : (c <= r + k ? r * 4 + c + 1 : 0));
            grid.push({ val, keep: val !== 0 });
          }
        }
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">オフセット k ${op === 'Trilu' ? 'や upper/lower ' : ''}を切り替えて、残る領域がどう動くか確認できます</span>
            <div class="viz-controls">
              ${op === 'Trilu' ? `<button class="viz-btn ${!upper ? 'active' : ''}" data-u="0">下三角 (upper=0)</button><button class="viz-btn ${upper ? 'active' : ''}" data-u="1">上三角 (upper=1)</button>` : ''}
              ${[-1, 0, 1].map((kv) => `<button class="viz-btn ${k === kv ? 'active' : ''}" data-k="${kv}">k = ${kv}</button>`).join('')}
            </div>
          </div>
          <div class="viz-stage">
            <div class="viz-tensor"><div class="viz-tensor-label">出力 [4, 4]</div>
              <div class="viz-grid" style="grid-template-columns:repeat(4,48px)">
                ${grid.map((g) => `<div class="viz-cell ${g.keep ? 'hl-y' : 'hl-dim'}">${g.val}</div>`).join('')}
              </div>
            </div>
          </div>
          <div class="viz-readout">${op === 'EyeLike' ? `対角線 (列 - 行 = ${k}) だけが <strong>1</strong> になります。` : `${upper ? '上三角' : '下三角'}（k = ${k}）だけ残り、反対側がすべて <strong>0</strong> になります。`}</div>
        `;
        root.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => { upper = +b.dataset.u; draw(); }));
        root.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { k = +b.dataset.k; draw(); }));
      };
      draw();
      return;
    }

    if (op === 'NonMaxSuppression') {
      let thr = 0.5;
      const draw = () => {
        const keepB = 0.68 < thr; // Box B IoU with A = 0.68
        root.innerHTML = `
          <div class="viz-toolbar">
            <span class="viz-hint">IoU しきい値を動かして、重なりが大きい重複ボックス B（IoU=0.68）が消える境界を確認しましょう</span>
            <div class="viz-controls">
              <label class="viz-slider-group">iou_threshold = <input id="vIou" type="range" min="0.2" max="0.9" step="0.05" value="${thr}"><span>${fmt(thr)}</span></label>
            </div>
          </div>
          <div class="viz-stage">
            <div class="gate-diagram" style="width:100%">
              <div class="gate-card active"><div class="gate-title">[採用] 枠 A (スコア 0.95)</div><div class="gate-desc">最高スコアのため採用します。</div></div>
              <div class="gate-card ${keepB ? 'active' : ''}" style="${!keepB ? 'opacity:.45' : ''}"><div class="gate-title">${keepB ? '[採用]' : '[除外]'} 枠 B (スコア 0.80 / AとIoU=0.68)</div><div class="gate-desc">${keepB ? 'IoU がしきい値未満のため残します。' : '枠 A と重なりが大きいため除外します。'}</div></div>
              <div class="gate-card active"><div class="gate-title">[採用] 枠 C (スコア 0.72 / AとIoU=0.05)</div><div class="gate-desc">別位置の物体のため採用します。</div></div>
            </div>
          </div>
          <div class="viz-readout">残った検出ボックス：<strong>${keepB ? '[枠 A, 枠 B, 枠 C]' : '[枠 A, 枠 C]（重複した枠 B を除外）'}</strong></div>
        `;
        root.querySelector('#vIou').addEventListener('input', (e) => { thr = parseFloat(e.target.value); draw(); });
      };
      draw();
      return;
    }

    // Structured Flow Cards for all remaining specialized ops
    const flowCards = {
      Attention: [
        { t: '① 相性スコア (Q × K^T / √d)', f: 'Query と Key の内積', d: '各単語が他のどの単語と関連深いかのスコア表を作ります。' },
        { t: '② マスク & Softmax', f: 'is_causal / attn_mask → 確率化', d: '未来やパディングを隠し、合計 1.0 の注目割合にします。' },
        { t: '③ Value の重み付き合成', f: 'Attention重み × V → 出力 Y', d: '注目割合に応じて Value を混ぜ合わせ、KV キャッシュも更新します。' },
      ],
      LinearAttention: [
        { t: '① 状態行列の更新', f: 'S_t = decay·S_{t-1} + K^T·V', d: '過去の文脈を固定サイズの状態行列 S に圧縮記憶します。' },
        { t: '② Query で読み出し', f: 'Y_t = Q_t · S_t', d: 'Softmax なしで高速 O(N) に出力を取り出します。' },
        { t: '③ 状態の引き継ぎ', f: 'present_state → 次ステップへ', d: '長文でもメモリが一定 O(1) のまま推論を続けられます。' },
      ],
      CausalConvWithState: [
        { t: '① 過去バッファ連結', f: 'concat(past_state, X)', d: '前ステップの末尾 K-1 要素と今の入力をつなぎます。' },
        { t: '② 因果 1D 畳み込み', f: '未来を見ない畳み込み', d: '過去〜現在だけで局所パターンを抽出します。' },
        { t: '③ 次状態を出力', f: 'Y, present_state', d: '次のトークン生成用に新しい末尾バッファを返します。' },
      ],
      SwiGLU: [
        { t: '① ゲート側に Swish', f: 'g = X · σ(alpha·X)', d: 'ゲート入力 X を滑らかな Swish (SiLU) に通します。' },
        { t: '② 値側と要素積', f: 'Z = g ⊙ Y', d: '値入力 Y と掛けて重要な特徴だけを通過させます。' },
      ],
      GeGLU: [
        { t: '① ゲート側に GELU', f: 'g = Gelu(X)', d: 'ゲート入力 X に滑らかな GELU を適用します。' },
        { t: '② 値側と要素積', f: 'Z = g ⊙ Y', d: '値入力 Y と掛け合わせて Gemma 等の FFN 出力を作ります。' },
      ],
      GroupedMatMul: [
        { t: '① エキスパート別に区分', f: 'group_list で行を分割', d: 'MoE ルーターで振り分けたトークン群をグループ別に分けます。' },
        { t: '② 並列グループ行列積', f: 'Y_e = X_e @ W_e', d: '各エキスパートの専用重み W_e を 1 ノードで一括実行します。' },
      ],
      Einsum: [
        { t: '① 式を解析', f: '例: "bhqd,bhkd->bhqk"', d: '入力と出力の文字ラベルから各軸の役割を特定します。' },
        { t: '② 共通軸を掛けて合計', f: '右辺にない文字 d を縮約', d: '転置・バッチ積・内積を 1 式でスマートに実行します。' },
      ],
      Det: [
        { t: '① 正方行列を入力', f: '[[3, 8], [4, 6]]', d: '末尾 2 軸が同じ長さ M×M の正方行列を受け取ります。' },
        { t: '② 行列式を算出', f: '3×6 - 8×4 = -14', d: '線形変換による面積・体積の拡大倍率を返します。' },
      ],
      DeformConv: [
        { t: '① 座標オフセット加算', f: 'p + p_k + offset_k', d: '標準グリッドから学習済み offset ぶん参照座標をずらします。' },
        { t: '② 補間して積和', f: 'Σ W_k · X(...) · mask_k', d: '小数位置をバイリニア補間し、重みとマスクを掛けて畳み込みます。' },
      ],
      Col2Im: [
        { t: '① パッチ列を受信', f: '[N, C·kH·kW, L]', d: '展開された L 個の小パッチを受け取ります。' },
        { t: '② 画像空間へ畳み戻し', f: '重なりは加算 → [N, C, H, W]', d: '元の 2D 座標へ並べて 1 枚の画像特徴マップを復元します。' },
      ],
      Dropout: [
        { t: '推論時 (training_mode=false)', f: 'Y = data（素通し）', d: '本番推論では何も消さず 100% そのまま出力します。' },
        { t: '学習時 (training_mode=true)', f: '確率 ratio で 0 化 + 補正', d: '一部をランダムに 0 にし、残りを 1/(1-ratio) 倍します。' },
      ],
      LpPool: [
        { t: '① 局所窓を切り出し', f: '例: 2×2 パッチ [3, 0, 4, 0]', d: '特徴マップ上をカーネル窓でスライドします。' },
        { t: '② Lp ノルムで要約', f: '(3² + 4²)^(1/2) = 5.0', d: '各窓の Lp ノルム（既定 L2）で空間を縮小します。' },
      ],
      GlobalLpPool: [
        { t: '① チャネル面全体を対象', f: 'H×W すべての要素', d: '入力解像度にかかわらずチャネル全体を集約します。' },
        { t: '② Lp ノルムで 1×1 化', f: '[N, C, H, W] → [N, C, 1, 1]', d: '各チャネル 1 数値の代表エネルギーを出力します。' },
      ],
      MaxRoiPool: [
        { t: '① ROI 枠を整数ビン分割', f: '[batch, x1, y1, x2, y2]', d: '各物体枠を pooled_shape（例: 7×7）に分割します。' },
        { t: '② ビンごとの最大値', f: '出力 [R, C, outH, outW]', d: '各マス内の最大値を取り固定サイズへ揃えます。' },
      ],
      MaxUnpool: [
        { t: '① MaxPool の値と位置を受信', f: 'X=[5,8], I=[4,6]', d: '縮小時に記録した最大値の元座標 I を受け取ります。' },
        { t: '② 元の位置へ戻して 0 埋め', f: 'Y[I] = X, 他は 0', d: '元の高解像度マップ上の正確な場所へ値を配置し直します。' },
      ],
      RNN: [
        { t: '① 入力と前状態を合算', f: 'X_t·W^T + H_{t-1}·R^T + B', d: '今の入力と 1 ステップ前の隠れ状態を線形結合します。' },
        { t: '② 活性化関数を通す', f: 'H_t = tanh(...)', d: 'ゲートなしの最もシンプルな再帰更新を行います。' },
      ],
      LRN: [
        { t: '① 近隣チャネルの二乗和', f: '前後 size チャネルを合算', d: '同じ画素位置の近傍チャネルのエネルギーを測ります。' },
        { t: '② 二乗和で割り算', f: 'X / (bias + α/n·ΣX²)^β', d: '突出したチャネル反応を際立たせる局所正規化を行います。' },
      ],
      MeanVarianceNormalization: [
        { t: '① 平均と標準偏差を算出', f: '指定 axes 全体で統計計算', d: '学習重みなしで純粋な平均 μ と標準偏差 σ を求めます。' },
        { t: '② z-score 標準化', f: 'Y = (X - μ) / σ', d: '平均 0・標準偏差 1 に変換します。' },
      ],
      AffineGrid: [
        { t: '① アフィン行列 theta', f: '回転・ズーム・平行移動 [N,2,3]', d: '変形パラメータを受け取ります。' },
        { t: '② 正規化グリッド生成', f: '[-1, 1] の座標表 [N,H,W,2]', d: 'そのまま GridSample へ渡せる座標マップを出力します。' },
      ],
      ImageDecoder: [
        { t: '① 圧縮画像バイト列を入力', f: 'JPEG / PNG の uint8 1D', d: 'ファイルから読んだ生バイト配列を直接受け取ります。' },
        { t: '② 生画素へデコード', f: 'uint8 [H, W, 3] (RGB)', d: 'モデル内で直接画像テンソルへ展開します。' },
      ],
      NegativeLogLikelihoodLoss: [
        { t: '① 正解クラス位置を抽出', f: 'log_probs[n, target[n]]', d: 'LogSoftmax 出力から正解ラベルの対数確率を取り出します。' },
        { t: '② 符号反転して平均', f: 'mean(-log_prob)', d: '正解確率が低いほど大きな損失値を返します。' },
      ],
      SoftmaxCrossEntropyLoss: [
        { t: '① 内部で LogSoftmax', f: '生ロジット → 対数確率', d: '生のスコアから安全に対数確率へ変換します。' },
        { t: '② 正解ラベルで損失計算', f: 'mean(-lsm[n, label[n]])', d: '1 ノードでクロスエントロピー損失を算出します。' },
      ],
      Hardmax: [
        { t: '① 最大値の位置を特定', f: '[2.0, 5.0, 1.0] → 位置 1', d: '指定軸で一番大きい要素を探します。' },
        { t: '② 1位だけ 1.0、他は 0.0', f: '[0.0, 1.0, 0.0]', d: '勝者総取りの One-Hot テンソルを出力します。' },
      ],
      Shape: [
        { t: '① 入力テンソルの形を確認', f: '画像テンソル [2, 3, 224, 224]', d: '中身の数値ではなく各軸の長さだけを見ます。' },
        { t: '② int64 配列として出力', f: '出力: [2, 3, 224, 224]', d: '動的 Reshape や Range の入力として使われます。' },
      ],
      Size: [
        { t: '① 全次元の長さを掛け算', f: '[2, 3, 4] → 2 × 3 × 4', d: 'テンソルに含まれる全要素数を数えます。' },
        { t: '② スカラー int64 出力', f: '出力: 24', d: '0 次元の整数 1 個を返します。' },
      ],
      Range: [
        { t: '① 開始・終了・刻みを指定', f: 'start=0, limit=10, delta=2', d: '等差数列のルールを 3 スカラーで渡します。' },
        { t: '② 連番配列を生成', f: '[0, 2, 4, 6, 8]', d: '位置 ID やインデックス配列を動的に生成します。' },
      ],
      OneHot: [
        { t: '① クラス番号と総数', f: 'indices=[2, 0], depth=4', d: 'ラベル番号とクラス数を指定します。' },
        { t: '② 該当位置だけ 1 に点灯', f: '[[0,0,1,0], [1,0,0,0]]', d: 'One-Hot 表現のテンソルへ展開します。' },
      ],
      Compress: [
        { t: '① bool 条件リスト', f: 'cond = [true, false, true]', d: '残したい位置に true を立てます。' },
        { t: '② true だけ抽出', f: '[[1,2],[3,4],[5,6]] → [[1,2],[5,6]]', d: 'false の行を除いて詰めたテンソルを返します。' },
      ],
      NonZero: [
        { t: '① 0 以外のマスを探索', f: '[[0, 5], [7, 0]]', d: '非ゼロ（または true）の位置を全探索します。' },
        { t: '② 座標表 [rank, 個数]', f: '行=[0, 1], 列=[1, 0]', d: '各軸の座標リストを int64 行列で返します。' },
      ],
      Unique: [
        { t: '① 重複を含む配列', f: '[3, 1, 2, 1, 3]', d: 'ダブっている要素を探します。' },
        { t: '② ユニーク値と出現回数', f: 'Y=[1, 2, 3], counts=[2, 1, 2]', d: '重複を取り除いた一覧と頻度等を返します。' },
      ],
      CenterCropPad: [
        { t: '① 目標サイズと比較', f: '入力 4×4 vs 目標 2×2 (または 6×6)', d: '大きければ中央を切り抜き、小さければ周囲に 0 を足します。' },
        { t: '② 中央揃えで統一', f: '常に中心基準で目標サイズへ一致', d: '1 ノードでクロップとパディングを自動切替します。' },
      ],
      CastLike: [
        { t: '① 見本の型を確認', f: 'target_type の型 = float16', d: '第 2 入力の型だけを参照します（中身や形は無視）。' },
        { t: '② 同じ型へ自動変換', f: 'input(int64) → output(float16)', d: '混合精度パイプラインで安全に型を揃えます。' },
      ],
      Upsample: [
        { t: '① 倍率 scales で拡大', f: '2×2 × scales=[2,2] → 4×4', d: '旧 opset (7〜9) 時代の拡大専用オペレータです。' },
        { t: '② 新規開発では Resize へ', f: 'opset 10 で非推奨（Deprecated）', d: '現行モデルでは上位互換の Resize を使います。' },
      ],
      Scatter: [
        { t: '① ScatterElements の旧名', f: 'opset 11 で非推奨（Deprecated）', d: '動作は ScatterElements と完全に同じです。' },
        { t: '② 現行では ScatterElements', f: '指定軸の indices 位置へ上書き', d: '新規モデルでは ScatterElements を使用してください。' },
      ],
      TensorScatter: [
        { t: '① KV キャッシュと書き込み位置', f: 'past_cache [B, L, D], pos=2', d: '固定長キャッシュの書き込み開始位置を指定します。' },
        { t: '② 連続スライス高速更新', f: 'cache[:, 2:4] = update', d: '再確保なしで更新（circular モードでリングバッファ対応）。' },
      ],
      IsInf: [
        { t: '① 数値配列を検査', f: '[1.0, +inf, -inf, nan]', d: '無限大が混入していないか 1 マスずつ調べます。' },
        { t: '② bool マスク出力', f: '[false, true, true, false]', d: '±inf の位置だけ true になります（nan は false）。' },
      ],
      IsNaN: [
        { t: '① 数値配列を検査', f: '[1.0, nan, +inf, 0.0]', d: '計算不能（NaN）が混入していないか調べます。' },
        { t: '② bool マスク出力', f: '[false, true, false, false]', d: 'NaN の位置だけ true になり、Where で安全に置換できます。' },
      ],
      RegexFullMatch: [
        { t: '① 正規表現パターン指定', f: 'pattern = "[0-9]+"', d: 'RE2 構文のパターンで文字列全体をチェックします。' },
        { t: '② 一致結果を bool 出力', f: '["123","abc","45a"] → [true,false,false]', d: '完全一致する要素だけ true を返します。' },
      ],
      StringConcat: [
        { t: '① 2つの文字列配列', f: '["Hello ","Hi "] ＋ ["ONNX","AI"]', d: '同じ位置どうしをブロードキャスト対応でつなげます。' },
        { t: '② 連結された文字列', f: '["Hello ONNX", "Hi AI"]', d: '数値の Add の文字列バージョンです。' },
      ],
      StringNormalizer: [
        { t: '① 小文字化＆不要語除去', f: '["The","ONNX","is","Great"]', d: 'case_change_action="LOWER" と stopwords を適用します。' },
        { t: '② クリーンな単語列', f: '["onnx", "great"]', d: 'TfIdfVectorizer の前処理として活躍します。' },
      ],
      StringSplit: [
        { t: '① 区切り文字で分割', f: '["a,b,c", "d,e"] (delimiter=",")', d: '各文字列を指定文字で切り分け、短い行は "" で揃えます。' },
        { t: '② 分割表 Y と個数 Z', f: 'Y=[["a","b","c"],["d","e",""]], Z=[3,2]', d: '分割結果と本来の単語数を 2 出力で返します。' },
      ],
      TfIdfVectorizer: [
        { t: '① n-gram 出現回数を集計', f: '["onnx", "ai", "onnx"]', d: '辞書登録された単語・フレーズの出現回数をカウントします。' },
        { t: '② IDF 重みを掛けて数値化', f: 'TF × IDF → [3.0, 1.2, 0.0]', d: 'テキストを機械学習モデル向けの数値ベクトルへ変換します。' },
      ],
    };

    const cards = flowCards[op] || [{ t: op, f: '入力 → 出力', d: 'ONNX 標準オペレータ' }];
    root.innerHTML = `
      <div class="viz-toolbar"><span class="viz-hint">${op} の処理ステップを図式化しています（カードをクリックして注目）</span></div>
      <div class="gate-diagram">
        ${cards.map((c, i) => `
          <div class="gate-card ${i === 0 ? 'active' : ''}">
            <div class="gate-title">${c.t}</div>
            <div class="gate-formula">${c.f}</div>
            <div class="gate-desc">${c.d}</div>
          </div>
        `).join('')}
      </div>
    `;
    root.querySelectorAll('.gate-card').forEach((card) => {
      card.addEventListener('click', () => {
        root.querySelectorAll('.gate-card').forEach((x) => x.classList.remove('active'));
        card.classList.add('active');
      });
    });
  }

  // Register all 91 remaining ops into window.ONNX_VIZ_ROUTER
  ['CumSum', 'CumProd', 'LogCumSumExp'].forEach((k) => { R[k] = renderCumOp; });
  ['BitShift', 'BitwiseAnd', 'BitwiseNot', 'BitwiseOr', 'BitwiseXor', 'BitCast', 'Pack', 'Unpack'].forEach((k) => { R[k] = renderBitwise; });
  ['QuantizeLinear', 'DequantizeLinear', 'DequantizePacked', 'DynamicQuantizeLinear', 'ConvInteger', 'MatMulInteger', 'QLinearConv', 'QLinearMatMul'].forEach((k) => { R[k] = renderQuant; });
  ['BlackmanWindow', 'HammingWindow', 'HannWindow', 'DFT', 'STFT', 'MelWeightMatrix'].forEach((k) => { R[k] = renderSignal; });
  ['If', 'Loop', 'Scan', 'SequenceConstruct', 'SequenceEmpty', 'SequenceAt', 'SequenceInsert', 'SequenceErase', 'SequenceLength', 'SequenceMap', 'ConcatFromSequence', 'SplitToSequence', 'Optional', 'OptionalHasElement', 'OptionalGetElement'].forEach((k) => { R[k] = renderControlSeq; });
  [
    'RandomNormal', 'RandomNormalLike', 'RandomUniform', 'RandomUniformLike', 'Bernoulli', 'Multinomial',
    'Trilu', 'EyeLike', 'NonMaxSuppression',
    'Attention', 'LinearAttention', 'CausalConvWithState', 'SwiGLU', 'GeGLU', 'GroupedMatMul', 'Einsum', 'Det',
    'DeformConv', 'Col2Im', 'Dropout', 'LpPool', 'GlobalLpPool', 'MaxRoiPool', 'MaxUnpool', 'RNN',
    'LRN', 'MeanVarianceNormalization', 'AffineGrid', 'ImageDecoder', 'NegativeLogLikelihoodLoss', 'SoftmaxCrossEntropyLoss',
    'Hardmax', 'Shape', 'Size', 'Range', 'OneHot', 'Compress', 'NonZero', 'Unique', 'CenterCropPad', 'CastLike',
    'Upsample', 'Scatter', 'TensorScatter', 'IsInf', 'IsNaN',
    'RegexFullMatch', 'StringConcat', 'StringNormalizer', 'StringSplit', 'TfIdfVectorizer'
  ].forEach((k) => { R[k] = renderMisc; });
})();
