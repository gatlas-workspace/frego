// Xuất các tấm so sánh sang máy nhận ở cổng 8767 (chỉ dùng khi thử màu).
window.__export = async function (vk) {
  const R = window.__render, I = window.__imgs, kinds = ['bike', 'car', 'suv'];
  const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); x.fill(); };
  const save = async (c, name) => { const blob = await new Promise(r => c.toBlob(r, 'image/png')); return (await fetch('http://127.0.0.1:8767/save?name=' + name, { method: 'POST', body: blob })).status; };
  const res = [], low = vk.toLowerCase();
  { const T = 330, G = 8, W = 4 * (T + G), H = 3 * (T + G) + 24; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.font = 'bold 15px Arial';
    kinds.forEach((k, r) => [null, 'grab', 'be', 'gsm'].forEach((b, i) => { const X = i * (T + G), Y = 24 + r * (T + G); x.fillStyle = '#F4F5FA'; rr(x, X, Y, T, T, 40); x.drawImage(R(I[k], b, b ? vk : null).c, X + 5, Y + 5, 320, 320); }));
    x.fillStyle = '#14152B'; ['Gốc', 'Grab', 'Be', 'Green SM'].forEach((t, i) => x.fillText(t, i * (T + G) + T / 2 - x.measureText(t).width / 2, 17)); res.push(await save(c, 'sheet-' + low + '.png')); }
  { const S = 3, cw = 130, ch = 140, c = document.createElement('canvas'); c.width = 3 * cw * S + 20; c.height = 2 * ch * S + 10; const x = c.getContext('2d'); x.fillStyle = '#F4F5FA'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false;
    ['grab', 'be', 'gsm'].forEach((b, i) => { x.drawImage(R(I.suv, b, vk).c, 40, 70, cw, ch, i * (cw * S + 10), 0, cw * S, ch * S); x.drawImage(R(I.bike, b, vk).c, 50, 110, cw, ch, i * (cw * S + 10), ch * S + 10, cw * S, ch * S); }); res.push(await save(c, 'zoom-' + low + '.png')); }
  { const brands = ['grab', 'be', 'gsm'], S = 2, TW = 70 * S, TH = 56 * S, G = 10 * S, L = 40 * S, top = 22 * S, vks = ['mul', 'F', vk];
    const W = L + vks.length * (3 * (TW + G / 2) + G), H = top + 3 * (TH + G); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.font = 'bold ' + (11 * S) + 'px Arial';
    vks.forEach((v, vi) => { const X0 = L + vi * (3 * (TW + G / 2) + G); x.fillStyle = '#14152B'; x.fillText(v === 'mul' ? 'A (cũ)' : v, X0, 14 * S);
      kinds.forEach((k, r) => brands.forEach((b, i) => { const X = X0 + i * (TW + G / 2), Y = top + r * (TH + G); x.fillStyle = '#F4F5FA'; rr(x, X, Y, TW, TH, 14 * S); const cv = R(I[k], b, v).c, s = 52 * S; x.drawImage(cv, X + (TW - s) / 2, Y + (TH - s) / 2, s, s); })); });
    x.fillStyle = '#14152B'; x.font = (10 * S) + 'px Arial'; kinds.forEach((k, r) => x.fillText(k, 4, top + r * (TH + G) + TH / 2)); res.push(await save(c, 'sheet-real-size-' + low + '.png')); }
  return res;
};
