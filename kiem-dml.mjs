#!/usr/bin/env node
// Cổng nhẹ cho "đọc một lần" trên Studio (QT 30/11): chỉ kiểm câu trích. Dùng: node kiem-dml.mjs <chương>
// Mọi object có idCau|nguon kèm trich: mã câu phải có trong cauTrongGoi của gói chương đó, trich là đoạn
// nguyên văn của câu, vanTay|moNguonVanTay (nếu có) khớp. Cổng đầy đủ (khuôn, phủ, bảng anh em) QT chạy trên máy chủ.
import fs from 'node:fs';
import path from 'node:path';

const GOC = path.dirname(new URL(import.meta.url).pathname);
const ch = String(process.argv[2] || '').padStart(2, '0');
const chuan = (s) => String(s ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const cau = new Map();
for (const f of fs.readdirSync(path.join(GOC, 'goi', ch))) {
  const g = JSON.parse(fs.readFileSync(path.join(GOC, 'goi', ch, f), 'utf8'));
  for (const c of g.cauTrongGoi || []) cau.set(c.id, c);
}
const dirKq = path.join(GOC, 'ket-qua', ch);
const loi = []; let soTrich = 0;
function kiem(o, noi) {
  if (Array.isArray(o)) { o.forEach((x, i) => kiem(x, `${noi}[${i}]`)); return; }
  if (!o || typeof o !== 'object') return;
  // Cặp đúng theo khuôn (đo trên Ch.94 đã qua cổng): idCau|nguon đi với trich + vanTay; moNguon chỉ trỏ câu, đi với moNguonVanTay.
  if (typeof o.moNguon === 'string' && /#\d+$/.test(o.moNguon)) {
    const c = cau.get(o.moNguon);
    if (!c) loi.push(`${noi}: moNguon ${o.moNguon} không có trong gói`);
    else if (o.moNguonVanTay && o.moNguonVanTay !== c.vanTay) loi.push(`${noi}: moNguonVanTay sai cho ${o.moNguon}`);
  }
  for (const [khoaId, khoaVt] of [['idCau', 'vanTay'], ['nguon', 'vanTay']]) {
    if (typeof o[khoaId] === 'string' && /#\d+$/.test(o[khoaId]) && 'trich' in o) {
      soTrich += 1;
      const c = cau.get(o[khoaId]);
      if (!c) loi.push(`${noi}: ${khoaId} ${o[khoaId]} không có trong gói`);
      else {
        if (!chuan(c.chu).includes(chuan(o.trich))) loi.push(`${noi}: trich không nguyên văn câu ${o[khoaId]}`);
        if (o[khoaVt] && o[khoaVt] !== c.vanTay) loi.push(`${noi}: ${khoaVt} sai cho ${o[khoaId]}`);
      }
    }
  }
  for (const [k, v] of Object.entries(o)) if (v && typeof v === 'object') kiem(v, `${noi}.${k}`);
}
if (!fs.existsSync(dirKq)) { console.log(`chưa có ket-qua/${ch}/`); process.exit(1); }
for (const f of fs.readdirSync(dirKq)) {
  const tho = fs.readFileSync(path.join(dirKq, f), 'utf8');
  try {
    if (f.endsWith('.jsonl')) tho.split('\n').filter((l) => l.trim()).forEach((l, i) => kiem(JSON.parse(l), `${f}:${i + 1}`));
    else kiem(JSON.parse(tho), f);
  } catch (e) { loi.push(`${f}: JSON hỏng (${e.message})`); }
}
const nhom = fs.readdirSync(path.join(GOC, 'goi', ch)).filter((f) => /^\d{4}\.json$/.test(f));
const thieu = nhom.filter((f) => !fs.existsSync(path.join(dirKq, f)));
if (!fs.existsSync(path.join(dirKq, 'chuong.json'))) loi.push('thiếu chuong.json');
console.log(`Chương ${ch}: ${soTrich} câu trích, ${loi.length} lỗi; nhóm chưa có tệp: ${thieu.map((f) => f.slice(0, 4)).join(' ') || 'không'}`);
for (const l of loi.slice(0, 30)) console.log('  ✗ ' + l);
process.exit(loi.length || thieu.length ? 1 : 0);
