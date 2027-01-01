/* Kabel dan probe di atas foto alat ukur (Modul 4). */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // Posisi relatif (0..1) terhadap foto.
  const POS = {
    termPos: [0.285, 0.36],   // puncak terminal (+) pada m4-aki-atas
    termNeg: [0.79, 0.205],   // puncak terminal (-) pada m4-aki-atas
    jackRed: [0.656, 0.82],   // lubang VΩmA
    jackBlk: [0.50, 0.82],    // lubang COM
    jack10A: [0.346, 0.82],   // lubang 10A (uji arus bocor)
    cableLug: [0.645, 0.29],  // sepatu kabel negatif yang dilepas
    negPost: [0.56, 0.44]     // terminal (-) aki pada m4-kabel-negatif-lepas
  };
  let probeH = 100; // tinggi foto probe (mengikuti CSS), kabel disambung di pangkalnya

  // Titik relatif pada sebuah elemen, dalam piksel terhadap rig.
  function point(rig, el, [x, y]) {
    const a = rig.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return { x: b.left - a.left + x * b.width, y: b.top - a.top + y * b.height };
  }
  const curve = (a, b) => `M${a.x} ${a.y} C${a.x} ${a.y + 60}, ${b.x} ${b.y + 60}, ${b.x} ${b.y}`;

  // Kabel dari lubang meter ke pangkal probe
  const lead = (a, t) => `M${a.x} ${a.y} C${a.x} ${a.y + 70}, ${t.x} ${t.y - probeH - 24}, ${t.x} ${t.y - probeH + 4}`;

  let probeState = 'correct';
  const custom = { red: null, blk: null }; // posisi hasil seret saat probe lepas

  function tip(which) {
    const rig = $('mmRig');
    const batt = $('mmBatt');
    const own = which === 'red' ? POS.termPos : POS.termNeg;
    const other = which === 'red' ? POS.termNeg : POS.termPos;
    if (probeState === 'correct') return point(rig, batt, own);
    if (probeState === 'reverse') return point(rig, batt, other);
    return point(rig, batt, custom[which] || [own[0] + (which === 'red' ? -0.15 : 0.15), 0.85]);
  }

  function drawProbes() {
    const rig = $('mmRig');
    if (!rig || !rig.clientWidth) return;
    probeH = $('mmProbeRed').offsetHeight || 100;
    for (const [which, id, jack] of [['red', 'Red', POS.jackRed], ['blk', 'Blk', POS.jackBlk]]) {
      const t = tip(which);
      const probe = $(`mmProbe${id}`);
      probe.style.left = `${t.x}px`;
      probe.style.top = `${t.y}px`;
      $(`mmWire${id}`).setAttribute('d', lead(point(rig, $('mmMeter'), jack), t));
    }
    for (const [id, pos] of [['mmTermPos', POS.termPos], ['mmTermNeg', POS.termNeg]]) {
      $(id).style.left = `${pos[0] * 100}%`;
      $(id).style.top = `${pos[1] * $('mmBatt').offsetHeight}px`;
    }
  }

  function drawDrain() {
    const rig = $('pdRig');
    if (!rig || !rig.clientWidth) return;
    const batt = $('pdBatt');
    const meter = $('pdMeter');
    // Arus: kabel negatif kendaraan -> lubang 10A -> COM -> terminal (-) aki
    const dRed = curve(point(rig, batt, POS.cableLug), point(rig, meter, POS.jack10A));
    const dBlk = curve(point(rig, meter, POS.jackBlk), point(rig, batt, POS.negPost));
    ['pdWireRed', 'pdFlowWire1'].forEach((id) => $(id).setAttribute('d', dRed));
    ['pdWireBlk', 'pdFlowWire2'].forEach((id) => $(id).setAttribute('d', dBlk));
  }

  // Kabel rangkaian Modul 3: mendatar di layar lebar, di sisi kanan bila bertumpuk.
  function drawSim() {
    const rig = $('simRig');
    if (!rig || !rig.clientWidth) return;
    const batt = $('simBatt');
    const stacked = getComputedStyle(rig).gridTemplateColumns.split(' ').length === 1;
    const link = (from, to, fx, tx) => {
      if (stacked) {
        const a = point(rig, from, [1, 0.5]);
        const b = point(rig, to, [1, 0.5]);
        return `M${a.x} ${a.y} C${a.x + 34} ${a.y}, ${b.x + 34} ${b.y}, ${b.x} ${b.y}`;
      }
      const a = point(rig, from, [fx, 0.85]);
      const b = point(rig, to, [tx, 0.85]);
      const low = Math.max(a.y, b.y) + Math.min(70, Math.max(30, batt.clientWidth * 0.3));
      return `M${a.x} ${a.y} C${a.x} ${low}, ${b.x} ${low}, ${b.x} ${b.y}`;
    };
    const chip = $('simAccChip');
    const starter = link(batt, $('simStarter'), 0.3, 0.6);
    const alt = link($('simAlt'), batt, 0.4, 0.7);
    const from = point(rig, $('simBattCell'), [0.5, 1]);
    const to = point(rig, chip, [0.5, 0]);
    const acc = `M${from.x} ${from.y} L${to.x} ${to.y}`;
    for (const [ids, d] of [[['simWireStarter', 'simFlowDischarge'], starter], [['simWireAlt', 'simFlowCharge'], alt], [['simWireAcc', 'simFlowAcc'], acc]]) {
      ids.forEach((id) => $(id).setAttribute('d', d));
    }
  }

  function setProbes(next) {
    probeState = next;
    if (next !== 'loose') { custom.red = null; custom.blk = null; }
    drawProbes();
  }

  // Probe yang dilepas di terminal yang sudah terisi akan bertukar tempat.
  function drop(which, at, onChange) {
    const rig = $('mmRig');
    const batt = $('mmBatt');
    const reach = Math.max(32, batt.clientWidth * 0.1);
    const near = (pos) => { const p = point(rig, batt, pos); return Math.hypot(p.x - at.x, p.y - at.y) <= reach; };
    const hit = near(POS.termPos) ? 'pos' : near(POS.termNeg) ? 'neg' : null;
    if (hit) {
      const reversed = (which === 'red') === (hit === 'neg');
      onChange(reversed ? 'reverse' : 'correct');
      return;
    }
    const box = batt.getBoundingClientRect();
    const a = rig.getBoundingClientRect();
    custom[which] = [(at.x + a.left - box.left) / box.width, (at.y + a.top - box.top) / box.height];
    const otherKey = which === 'red' ? 'blk' : 'red';
    if (probeState !== 'loose') {
      const other = tip(otherKey);
      custom[otherKey] = [(other.x + a.left - box.left) / box.width, (other.y + a.top - box.top) / box.height];
    }
    onChange('loose');
  }

  function init(onChange) {
    for (const [which, id, label, file] of [['red', 'mmProbeRed', 'Probe merah (+)', 'm4-probe-merah.png'], ['blk', 'mmProbeBlk', 'Probe hitam (−)', 'm4-probe-hitam.png']]) {
      const probe = $(id);
      const img = new Image();
      img.alt = '';
      img.draggable = false;
      img.onload = () => { probe.textContent = ''; probe.classList.add('has-photo'); probe.appendChild(img); };
      probe.textContent = label;
      probe.title = `Foto: assets/foto/${file}`;
      img.src = `assets/foto/${file}`;

      let dragging = false;
      const at = (e) => { const a = $('mmRig').getBoundingClientRect(); return { x: e.clientX - a.left, y: e.clientY - a.top }; };
      probe.addEventListener('pointerdown', (e) => { dragging = true; probe.setPointerCapture(e.pointerId); e.preventDefault(); });
      probe.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const p = at(e);
        probe.style.left = `${p.x}px`;
        probe.style.top = `${p.y}px`;
        const rid = which === 'red' ? 'mmWireRed' : 'mmWireBlk';
        $(rid).setAttribute('d', lead(point($('mmRig'), $('mmMeter'), which === 'red' ? POS.jackRed : POS.jackBlk), p));
      });
      probe.addEventListener('pointerup', (e) => { if (dragging) { dragging = false; drop(which, at(e), onChange); } });
      probe.addEventListener('pointercancel', () => { dragging = false; drawProbes(); });
    }
    const observer = new ResizeObserver(() => { drawProbes(); drawDrain(); drawSim(); });
    [$('mmRig'), $('pdRig'), $('simRig')].forEach((el) => observer.observe(el));
  }

  window.BateraiRig = { init, setProbes };
})();
