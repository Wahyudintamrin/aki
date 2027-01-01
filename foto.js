/* Penampil foto interaktif (dipakai bertahap oleh tiap modul).
   Koordinat hotspot relatif (0..1) terhadap foto, sehingga pas di semua ukuran layar. */
(() => {
  'use strict';
  const DIR = 'assets/foto/';
  const NS = 'http://www.w3.org/2000/svg';

  // Titik hotspot per foto: { part: [x, y] }. Diisi setelah foto asli tersedia.
  const HOTSPOTS = {
    'm2-potongan.jpg': {
      terminal: [0.148, 0.093],
      vent: [0.457, 0.168],
      cells: [0.563, 0.371],
      plates: [0.186, 0.605],
      electrolyte: [0.823, 0.432],
      case: [0.50, 0.90]
    }
  };

  function svgEl(name, attrs) {
    const el = document.createElementNS(NS, name);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  function show(box, file, alt, opts = {}) {
    if (!box || box.dataset.file === file) return;
    box.dataset.file = file;
    box._observer?.disconnect();
    box.textContent = '';
    box.classList.remove('is-missing');

    const frame = document.createElement('div');
    frame.className = 'bk-frame';
    const img = new Image();
    img.alt = alt;
    frame.appendChild(img);
    box.appendChild(frame);

    img.onerror = () => {
      if (box.dataset.file !== file) return;
      box.classList.add('is-missing');
      box.innerHTML = '<div class="bk-empty" role="img"><strong>Foto belum ada</strong><code></code><span></span></div>';
      box.querySelector('.bk-empty').setAttribute('aria-label', `Foto belum ada: ${file}`);
      box.querySelector('code').textContent = DIR + file;
      box.querySelector('span').textContent = alt;
    };
    img.onload = () => {
      if (box.dataset.file !== file) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      frame.style.maxWidth = `calc(70vh * ${w / h})`;
      const points = Object.entries(HOTSPOTS[file] || {});
      if (points.length && opts.hotspots) addHotspots(box, frame, points, w, h, opts.labels);
      if (opts.zoom !== false) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bk-zoom';
        btn.textContent = 'Perbesar';
        btn.setAttribute('aria-label', `Perbesar foto: ${alt}`);
        btn.addEventListener('click', () => openZoom(img.src, alt));
        frame.appendChild(btn);
      }
    };
    img.src = DIR + file;
  }

  function addHotspots(box, frame, points, w, h, labels) {
    const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, class: 'bk-overlay' });
    points.forEach(([part, [x, y]]) => {
      const g = svgEl('g', { class: 'bk-spot', 'data-bpart': part, tabindex: '0', role: 'button', 'aria-label': labels?.[part] || part });
      g.append(svgEl('circle', { class: 'bk-hit', cx: x * w, cy: y * h }), svgEl('circle', { class: 'bk-dot', cx: x * w, cy: y * h }));
      if (box.dataset.selected === part) g.classList.add('selected');
      svg.appendChild(g);
    });
    frame.appendChild(svg);
    // Jaga area sentuh minimal 44 px pada ukuran tampil berapa pun.
    const resize = () => {
      if (!frame.clientWidth) return;
      const unit = w / frame.clientWidth;
      svg.querySelectorAll('.bk-hit').forEach((c) => c.setAttribute('r', 22 * unit));
      svg.querySelectorAll('.bk-dot').forEach((c) => c.setAttribute('r', 10 * unit));
    };
    box._observer = new ResizeObserver(resize);
    box._observer.observe(frame);
    resize();
  }

  let dialog = null;
  function openZoom(src, alt) {
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'bk-lightbox';
      dialog.innerHTML = '<div class="bk-lightbox-bar"><button type="button" data-z="-">−</button><button type="button" data-z="+">+</button><button type="button" data-z="x">Tutup</button></div><div class="bk-lightbox-stage" tabindex="0"><img alt=""></div>';
      document.body.appendChild(dialog);
      let zoom = 1;
      const img = dialog.querySelector('img');
      dialog.setZoom = (z) => { zoom = Math.min(4, Math.max(1, z)); img.style.width = `${zoom * 100}%`; };
      dialog.addEventListener('click', (e) => {
        const z = e.target.closest('[data-z]')?.dataset.z;
        if (z === 'x') dialog.close();
        else if (z) dialog.setZoom(zoom + (z === '+' ? 0.5 : -0.5));
      });
      // Pintasan aplikasi (N, R, P, L) tidak boleh aktif di balik dialog.
      dialog.addEventListener('keydown', (e) => e.stopPropagation());
    }
    const img = dialog.querySelector('img');
    img.src = src;
    img.alt = alt;
    dialog.setZoom(1);
    dialog.showModal();
  }

  function select(box, part) {
    if (!box) return;
    box.dataset.selected = part;
    box.querySelectorAll('.bk-spot').forEach((el) => el.classList.toggle('selected', el.dataset.bpart === part));
  }

  window.BateraiFoto = { show, select };
})();
