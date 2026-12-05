/* ONNX Chart-Shiki Reference - Interactive Helpers & Color Theme Switcher */
(function () {
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('onnx-docs-theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);
  const savedChart = localStorage.getItem('onnx-chart-color') || 'blue';
  root.setAttribute('data-chart', savedChart);
  const savedFont = localStorage.getItem('onnx-book-font') || 'serif';
  root.setAttribute('data-font', savedFont);

  window.addEventListener('DOMContentLoaded', () => {
    // 1. Chart color switcher (青・黄・白・赤チャート)
    const chartBtns = Array.from(document.querySelectorAll('.chart-dot'));
    const syncChartBtns = () => {
      const cur = root.getAttribute('data-chart') || 'blue';
      chartBtns.forEach((b) => b.classList.toggle('active', b.dataset.color === cur));
    };
    syncChartBtns();
    chartBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const color = btn.dataset.color;
        root.setAttribute('data-chart', color);
        localStorage.setItem('onnx-chart-color', color);
        syncChartBtns();
      });
    });

    // 2. Dark / Light mode toggle & Book font toggle (UD明朝 / UDゴシック)
    const fontBtn = document.getElementById('fontToggle');
    const updateFontBtn = () => {
      if (!fontBtn) return;
      const isSans = root.getAttribute('data-font') === 'sans';
      fontBtn.textContent = isSans ? 'ゴシック' : '明朝';
      fontBtn.title = isSans ? '現在: UDゴシック体（クリックでUD明朝体へ切替）' : '現在: UD明朝体（クリックでUDゴシック体へ切替）';
    };
    updateFontBtn();
    if (fontBtn) {
      fontBtn.addEventListener('click', () => {
        const next = root.getAttribute('data-font') === 'sans' ? 'serif' : 'sans';
        root.setAttribute('data-font', next);
        localStorage.setItem('onnx-book-font', next);
        updateFontBtn();
      });
    }

    const themeBtn = document.getElementById('themeToggle');
    const updateThemeIcon = () => {
      if (!themeBtn) return;
      const dark = root.getAttribute('data-theme') === 'dark';
      themeBtn.textContent = dark ? '明' : '暗';
      themeBtn.title = dark ? '紙面（ライト）モード' : 'ナイト学習（ダーク）モード';
    };
    updateThemeIcon();
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        localStorage.setItem('onnx-docs-theme', next);
        updateThemeIcon();
      });
    }

    // 3. Mobile sidebar toggle
    const menuBtn = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    if (menuBtn && sidebar) {
      menuBtn.addEventListener('click', () => sidebar.classList.toggle('open'));
      document.addEventListener('click', (e) => {
        if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
          sidebar.classList.remove('open');
        }
      });
    }

    // 4. Populate Chart-Shiki Table of Contents sidebar
    const sidebarNav = document.getElementById('sidebarNav');
    const currentOp = document.body.dataset.op || '';
    if (sidebarNav && window.ONNX_OPS && window.ONNX_CATEGORIES) {
      const renderSidebar = (query) => {
        const q = (query || '').trim().toLowerCase();
        let html = '';
        window.ONNX_CATEGORIES.forEach((cat, idx) => {
          const ops = window.ONNX_OPS.filter((o) => o.catId === cat.id && (
            !q || o.name.toLowerCase().includes(q) || o.subtitle.toLowerCase().includes(q) || o.catName.toLowerCase().includes(q) || String(o.exNum).includes(q)
          ));
          if (!ops.length) return;
          html += `<div class="nav-group"><div class="nav-group-title">第${idx + 1}章 ${cat.name} (${ops.length})</div>`;
          for (const op of ops) {
            const active = op.name === currentOp ? ' active' : '';
            html += `<a class="nav-link${active}" href="${op.file}"><span>${op.displayName || op.name}</span><span class="nav-ex-num">${op.exNum}</span></a>`;
          }
          html += '</div>';
        });
        sidebarNav.innerHTML = html || '<div style="padding:10px;font-size:.85rem;color:var(--text-muted)">該当する例題がありません</div>';
        const activeEl = sidebarNav.querySelector('.nav-link.active');
        if (activeEl && !q) activeEl.scrollIntoView({ block: 'center' });
      };
      renderSidebar('');
      const sideFilter = document.getElementById('sidebarFilter');
      if (sideFilter) sideFilter.addEventListener('input', (e) => renderSidebar(e.target.value));
    }

    // 5. Copy buttons on code blocks
    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pre = btn.closest('.code-block').querySelector('pre');
        if (!pre) return;
        const text = pre.innerText;
        navigator.clipboard.writeText(text).then(() => {
          const orig = btn.textContent;
          btn.textContent = 'コピー済 ✓';
          setTimeout(() => { btn.textContent = orig; }, 1600);
        }).catch(() => {
          const ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          btn.textContent = 'コピー済 ✓';
          setTimeout(() => { btn.textContent = 'コピー'; }, 1600);
        });
      });
    });

    // 6. Quick Search Modal (Ctrl+K / /)
    const searchBackdrop = document.getElementById('searchModalBackdrop');
    const searchInput = document.getElementById('quickSearchInput');
    const searchResults = document.getElementById('quickSearchResults');
    const searchTrigger = document.getElementById('searchTrigger');

    const openSearch = () => {
      if (!searchBackdrop) return;
      searchBackdrop.classList.add('open');
      searchInput.value = '';
      renderSearch('');
      setTimeout(() => searchInput.focus(), 20);
    };
    const closeSearch = () => { if (searchBackdrop) searchBackdrop.classList.remove('open'); };
    const renderSearch = (query) => {
      if (!searchResults || !window.ONNX_OPS) return;
      const q = (query || '').trim().toLowerCase();
      const hits = window.ONNX_OPS.filter((o) =>
        !q ||
        o.name.toLowerCase().includes(q) ||
        (o.displayName && o.displayName.toLowerCase().includes(q)) ||
        o.subtitle.toLowerCase().includes(q) ||
        o.catName.toLowerCase().includes(q) ||
        String(o.exNum).includes(q)
      ).slice(0, 26);
      searchResults.innerHTML = hits.map((o, idx) => `
        <a class="search-item${idx === 0 ? ' selected' : ''}" href="${o.file}">
          <div class="search-item-head">
            <span>[${o.exLabel} ${o.exNum}] ${o.displayName || o.name}</span>
            <span class="search-item-cat">${o.catName} / opset ${o.opset}</span>
          </div>
          <div class="search-item-sub">${o.subtitle}</div>
        </a>
      `).join('') || '<div style="padding:18px;text-align:center;color:var(--text-muted)">一致する例題が見つかりません</div>';
    };

    if (searchTrigger) searchTrigger.addEventListener('click', openSearch);
    if (searchBackdrop) searchBackdrop.addEventListener('click', (e) => { if (e.target === searchBackdrop) closeSearch(); });
    if (searchInput) {
      searchInput.addEventListener('input', (e) => renderSearch(e.target.value));
      searchInput.addEventListener('keydown', (e) => {
        const items = Array.from(searchResults.querySelectorAll('.search-item'));
        const cur = items.findIndex((el) => el.classList.contains('selected'));
        if (e.key === 'ArrowDown' && items.length) {
          e.preventDefault();
          items[cur]?.classList.remove('selected');
          items[(cur + 1) % items.length].classList.add('selected');
        } else if (e.key === 'ArrowUp' && items.length) {
          e.preventDefault();
          items[cur]?.classList.remove('selected');
          items[(cur - 1 + items.length) % items.length].classList.add('selected');
        } else if (e.key === 'Enter' && items.length) {
          e.preventDefault();
          const target = items[cur >= 0 ? cur : 0];
          if (target) window.location.href = target.getAttribute('href');
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearch();
      } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        openSearch();
      } else if (e.key === 'Escape') {
        closeSearch();
      }
    });
  });
})();
