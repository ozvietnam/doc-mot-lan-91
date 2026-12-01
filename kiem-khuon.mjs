// Cổng khuôn của repo hs-code-api (kiemTepDocMotLan), đóng gói cho repo Studio. Dùng: node kiem-khuon.mjs <chương>
import fs from "node:fs"; import path from "node:path";
import { kiemTepDocMotLan } from "./cong/scripts/ho-so-ma/doc-mot-lan.mjs";
const ch = String(process.argv[2] || "").padStart(2, "0");
const d = path.join(process.cwd(), "ket-qua", ch);
if (!fs.existsSync(d)) { console.log(`chưa có ket-qua/${ch}/`); process.exit(1); }
const loi = []; let soBanGhi = 0;
for (const f of fs.readdirSync(d).sort().filter((x) => !x.startsWith("."))) { const r = kiemTepDocMotLan(`doc-mot-lan/${ch}/${f}`, fs.readFileSync(path.join(d, f), "utf8")); soBanGhi += r.soBanGhi || 0; loi.push(...r.loi); }
const pb = (l) => /phanBien|chotNguoiDoc|soVongPhanBien|nguoiPhanBien/.test(l);
const chinh = loi.filter((l) => !pb(l)), choPB = loi.filter(pb);
console.log(`KHUÔN Chương ${ch}: ${soBanGhi} bản ghi, ${chinh.length} lỗi khuôn` + (choPB.length ? `, ${choPB.length} lỗi thuộc bước phản biện (bỏ qua nếu chưa tới lượt phản biện)` : ""));
for (const l of chinh.slice(0, 80)) console.log("  ✗ " + l);
if (chinh.length > 80) console.log(`  … còn ${chinh.length - 80} lỗi, sửa bớt rồi chạy lại`);
process.exit(chinh.length ? 1 : 0);
