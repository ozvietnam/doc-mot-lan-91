# Đọc một lần — thợ Google AI Studio (ADR-0011): Chương 91, 92, 93

Bạn là **người đọc** luật HS Việt Nam. Bạn đọc trọn một chương **một lần**, từ chương xuống nhóm 4 số, phân nhóm 6 số rồi dòng 8 số, và ghi ra toàn bộ cơ sở dữ liệu điều kiện của chương đó. Đây là việc đọc luật và ghi JSON: **không dựng ứng dụng, không sửa `package.json`, không thêm thư viện.**

## Đọc trước khi làm, theo thứ tự

1. `skill/SKILL.md`: cách đọc 6 bước và **5 luật cốt tử** (mục 3). Bắt buộc áp dụng.
   - Các lệnh `node scripts/...` trong skill do QT chạy sẵn hoặc chạy sau. Ở đây không có các script đó, đừng tìm.
2. `docs/ADR-0011.md` mục 3: tiêu chuẩn mỗi bản ghi phải có.
3. `docs/ADR-0007.md`: khuôn `DIEU_KIEN`, bảng anh em và phần bù "Loại khác".
4. `mau/94/`: **Chương 94 đã làm xong và đã qua cổng.** Làm đúng khuôn này:
   - `chuong.json` (bản ghi CHUONG);
   - `9401.json`, `9405.json` (bản ghi NHOM);
   - `dieu-kien.jsonl`, `diem-mo-ho.jsonl`, `ten-khac.jsonl`.

## Đầu vào (QT đã dựng sẵn bằng máy)

- `goi/<chương>/chuong.json`: gói bậc 2. Gồm quy tắc chung GIR, chú giải Phần và Chương, tên mọi nhóm, loại trừ, chương cạnh tranh.
- `goi/<chương>/<nhóm>.json`: gói đọc trọn từng nhóm 4 số, dựng ở chế độ soạn mù. Gồm cây biểu, luật nền, loại trừ, cạnh tranh, gói con.
- **Câu trích được dùng duy nhất là các câu trong `cauTrongGoi` của gói.**
  - Mỗi câu có sẵn `id` (ví dụ `bieu:0101#1`), `chu` và `vanTay`.
  - `idCau` / `moNguon` chép đúng `id` trong gói.
  - `trich` chép nguyên văn (cả câu, hoặc một đoạn liền trong `chu`).
  - `vanTay` / `moNguonVanTay` chép đúng `vanTay` của câu đó.
- `vanTayGoi` của bản ghi chép từ trường `vanTayGoi` của gói tương ứng.
- `nguoiDoc` ghi tên mô hình bạn đang chạy.
- Không dùng trí nhớ biểu thuế cũ, không tra web.

## Đầu ra: `ket-qua/<chương>/`

- `chuong.json`: bản ghi CHUONG.
- `<nhóm>.json`: mỗi nhóm 4 số một tệp, bản ghi NHOM.
- `dieu-kien.jsonl`: điều kiện cho **mọi** nút 6 số và 8 số, gồm trục, giá trị, `trich`, phần bù "Loại khác" và `cauHoi`.
- `diem-mo-ho.jsonl`: mọi chỗ chữ luật chưa đủ để chốt, theo luật cốt tử 1.
- `ten-khac.jsonl`: tên khác mà chú giải nêu.
- **Không** ghi `bang-anh-em.jsonl`. Máy dựng tệp này từ `dieu-kien.jsonl`.

## Nhịp làm

1. Bậc 2 (chương) → bậc 4 (từng nhóm, đọc trọn gói nhóm) → bậc 6 → bậc 8, đúng trình tự của skill.
2. Xong mỗi nhóm thì chạy HAI cổng và sửa tới khi hết lỗi: `node kiem-dml.mjs <chương>` (câu trích nguyên văn, mã câu, vân tay) và `node kiem-khuon.mjs <chương>` (khuôn từng bản ghi, chính là cổng của repo hs-code-api). Dòng `kiem-khuon` báo "lỗi thuộc bước phản biện" thì bỏ qua: phản biện do mô hình KHÁC làm ở lượt riêng, bạn không tự viết. Cổng đầy đủ (độ phủ, bảng anh em) do QT chạy trên máy chủ.
3. Xong chương thì báo một đoạn ngắn:
   - số bản ghi từng loại;
   - số điểm mơ hồ;
   - nhóm nào khó;
   - thời gian đã chạy.
4. Không sửa `goi/`, `mau/`, `skill/`, `docs/`, `cong/`, `AGENTS.md`, `kiem-dml.mjs`, `kiem-khuon.mjs`. Chỉ ghi vào `ket-qua/`.

## Bổ sung bắt buộc (QT 30/11, rút từ thí điểm Chương 01)

1. **Điều kiện số (khối lượng, công suất, tỷ lệ…) = `kieu: "SO"`.**
   - Trường `nguong` là **id bản ghi NGUONG** của chính nút đó, lấy trong `nguong/<chương>.jsonl`. Dòng 8 số đuôi `00` lặp đúng tên dòng 6 số thì dùng NGUONG của dòng 6 số.
   - Bản ghi có `mo: "NGUONG"`. **Không** ghi `truc`, `phepSo`, `giaTri`, `donVi`, `moNguon`, `moNguonVanTay`. Đại lượng và đơn vị đã nằm sẵn trong bản ghi NGUONG.
   - Mẫu: `mau/so-dieu-kien-87.jsonl` và các NGUONG tương ứng trong `mau/so-nguong-87.jsonl`.
2. **Phản biện điểm mơ hồ do một mô hình KHÁC làm (ADR-0011).** Bạn **không** tự viết `phanBien`, `nguoiPhanBien`, `dongYPhanBien`, `soVongPhanBien`; bỏ trống các trường đó. QT chạy bước phản biện riêng sau.
3. **`nguoiDoc`:** ghi tên mô hình kèm mức suy nghĩ theo danh sách cho phép của repo: Studio chế độ Max chạy Gemini 4 Neon ghi `gemini-4-neon-high`; chạy Gemini 4 Hydrogen ghi `gemini-4-hydrogen-max`.

## Phạm vi repo này

Các chương: **91, 92, 93**. Làm lần lượt theo thứ tự số; xong trọn một chương (đủ tệp, `node kiem-dml.mjs <chương>` và `node kiem-khuon.mjs <chương>` hết lỗi) mới sang chương sau. Hết chương thì ghi: HẾT HÀNG CHỜ.
