# Giai đoạn 0 — Quyết định tạm và dữ liệu đã chỉnh

Lập ngày 2026-11-26. Đây là **bản nháp để site chạy được và các giai đoạn sau có dữ liệu làm việc**. Mọi mục đánh dấu **TẠM** là giả định của người soạn, chưa được chủ shop xác nhận. Chủ shop thay giá trị thật vào các chỗ nêu dưới đây, không cần sửa mã.

Khi chạy `npm run build:data`, script in cảnh báo cho đến khi không còn mục nào `"provisional": true` trong `data/catalog.json`.

## 1. Tóm tắt các quyết định

| Mục (PLAN.md) | Quyết định tạm | Trạng thái | Chủ shop thay ở đâu |
|---|---|---|---|
| 0.1 Lời hứa chưa kiểm chứng | Coi **tất cả là "Không/chưa có"**: tem chống giả + QR, đăng ký Bộ Công Thương, đơn doanh nghiệp/in logo/từ 50 hộp, giao nhiều địa chỉ, thiệp khắc laser, thanh toán VISA/MOMO/VNPay. Thanh toán thật: **COD và chuyển khoản**. | TẠM, gỡ chữ ở GĐ1 | Nếu có thật: báo lại để giữ nguyên chữ và bổ sung bằng chứng |
| 0.2 Mạng xã hội, Zalo | **Chưa có dữ liệu để xác nhận**. Giữ nguyên các link hiện có (`facebook.com/sipvy`, `instagram.com/sipvy`, `youtube.com/@sipvy`, `m.me/sipvy`) và coi là **chưa kiểm chứng**. Chưa có Zalo, TikTok. | CẦN BẠN | Danh sách link thật gửi cho tôi, hoặc sửa `components/footer.tsx`, `app/lien-he/page.tsx` |
| 0.3 Thông tin pháp nhân | **Không bịa**. Để trống, chờ tên pháp nhân, mã số thuế, địa chỉ đầy đủ, giờ làm việc. Hiện chỉ có "Phường Việt Yên, Bắc Ninh", hotline 0362 023 048, email sipvy@sipvy.com. | CẦN BẠN | `lib/site-config.ts` (sẽ thêm khi có dữ liệu) |
| 0.4 Danh sách sản phẩm chủ lực | Giữ **15 trà** (3 mức giá × 5 dòng), ẩn 25 trà còn lại và toàn bộ 12 phụ kiện. Xem mục 2. | TẠM | `keep` trong `data/catalog.json` |
| 0.5 Chiến lược giá | **Không sản phẩm nào đang giảm giá.** Bỏ giá gạch của dữ liệu gốc (gạch ở 52/52 sản phẩm và gạch sai ở biến thể 200g/500g). Giá bán giữ nguyên như dữ liệu gốc. | TẠM | `promos` trong `data/catalog.json` |
| 0.6 Gói thử và Hộp khám phá | Thêm 4 gói thử 20g (45–55k) và Hộp khám phá 4 vị (179k). Xem mục 3. | TẠM | `newProducts` trong `data/catalog.json` |
| 0.7 Ba hộp quà | Thêm hộp 199k, 399k, 699k. Xem mục 3. | TẠM | `newProducts` trong `data/catalog.json` |
| 0.8 Ngày Tết dương lịch | Đã quy đổi và kiểm tra. Xem mục 4. Lịch nghỉ vận chuyển chưa có. | Quy đổi xong, lịch giao CẦN BẠN | Dùng ở GĐ5.4 |
| 0.9 Danh sách khách xin đánh giá | Chỉ chủ shop làm được. | CẦN BẠN | — |
| 0.10 Matcha, trà sữa mộc, túi lọc | **Coi là "Không có"** (danh mục không có sản phẩm nào như vậy). Trang Genz sẽ được viết lại theo thứ có thật ở GĐ5.2. | TẠM | Nếu có, thêm sản phẩm vào `newProducts` với thẻ `genz` |

## 2. Danh mục trà giữ lại (mục 0.4)

Tên, mô tả mức giá và thẻ là **đặt theo mức giá**, chưa phản ánh vùng trà, mùa hái hay hương vị thật vì dữ liệu gốc không có. Chủ shop nên thay bằng tên trà thật.

| Dòng | Hằng ngày | Tuyển chọn | Quà biếu |
|---|---|---|---|
| Shan Tuyết Cổ Thụ | `tra-tra-shan-tuyet-6` · 160.000₫ | `…-1` · 270.000₫ | `…-5` · 680.000₫ |
| Trà Xanh Tân Cương | `tra-tra-xanh-11` · 180.000₫ | `…-12` · 410.000₫ | `…-13` · 690.000₫ |
| Trà Ô Long | `tra-tra-o-long-21` · 200.000₫ | `…-23` · 290.000₫ | `…-22` · 580.000₫ |
| Trà Sen | `tra-tra-sen-33` · 230.000₫ | `…-34` · 470.000₫ | `…-29` · 610.000₫ |
| Trà Thảo Mộc | `tra-tra-thao-moc-37` · 250.000₫ | `…-40` · 340.000₫ | `…-35` · 490.000₫ |

(giá cho 100g; 200g và 500g giữ nguyên bảng giá gốc)

- Chọn theo nguyên tắc: một mức dễ bắt đầu, một mức tầm trung, một mức làm quà trong mỗi dòng; giữ lại các slug mà trang Genz đang dùng (`tra-tra-shan-tuyet-1`, `tra-tra-o-long-21`, `tra-tra-thao-moc-35`).
- Slug và SKU **không đổi**. Chỉ tên hiển thị đổi.
- "Trà Sen Tây Hồ / Huế" đổi thành "Trà Sen" vì dữ liệu không nói rõ lô nào là Tây Hồ.
- **Hậu quả cần biết:** 37 trang sản phẩm bị ẩn sẽ trả 404. Nếu trước đó site đã được chia sẻ hoặc lập chỉ mục, thêm slug vào `keep` để hiện lại, hoặc nhờ tôi thêm chuyển hướng.
- Nhóm "Phụ kiện trà đạo" bị ẩn vì chưa có ảnh thật (12 sản phẩm dùng ảnh trống).

## 3. Sản phẩm mới (mục 0.6, 0.7) — toàn bộ là TẠM

Giá tính theo giá/100g của trà "Hằng ngày" cộng phí hộp và thiệp **ước lượng**. Chủ shop cần đối chiếu giá vốn thực trước khi bán.

| Sản phẩm | Slug | Giá | Nội dung |
|---|---|---|---|
| Hộp khám phá 4 vị | `hop-kham-pha-4-vi` | 179.000₫ | 4 gói 20g: Shan Tuyết, trà xanh, ô long, trà sen |
| Gói thử Ô Long 20g | `goi-thu-o-long` | 49.000₫ | 20g |
| Gói thử Trà Xanh 20g | `goi-thu-tra-xanh` | 45.000₫ | 20g |
| Gói thử Shan Tuyết 20g | `goi-thu-shan-tuyet` | 45.000₫ | 20g |
| Gói thử Trà Sen 20g | `goi-thu-tra-sen` | 55.000₫ | 20g |
| Hộp quà Tặng bạn | `hop-qua-tang-ban` | 199.000₫ | Ô long 40g + trà xanh 40g + thiệp |
| Hộp quà Tặng người thương | `hop-qua-tang-nguoi-thuong` | 399.000₫ | Ô long 50g + trà sen 50g + trà xanh 50g + thiệp |
| Hộp quà Biếu bố mẹ | `hop-qua-bieu-bo-me` | 699.000₫ | Shan Tuyết 100g + trà sen 50g + thiệp (hộp cứng) |

Chưa có, cần bổ sung:
- **Ảnh thật.** Hiện dùng ảnh có sẵn (`/banner/hieu-ve-tra.jpg` cho hộp quà và Hộp khám phá, ảnh dòng trà cho gói thử). Ba hộp quà đang dùng cùng một ảnh.
- **Tồn kho thật.** Mọi sản phẩm đang là 100.
- **Hạn dùng** (`shelfLife`) của mọi sản phẩm: dữ liệu gốc không có.
- Hộp khám phá và các hộp quà chưa có hướng dẫn pha (để trống, không bịa).
- "Pha được khoảng 2–4 lần" tính từ hướng dẫn gốc "khoảng 5–8g cho một lần pha".

Hiệu ứng có sẵn, không sửa mã:
- Trang `/qua-tang` và `/qua-tet` tự hiện 3 hộp quà (lọc theo danh mục `qua-tang` và thẻ `qua-tet`), không còn rơi về trà lẻ.
- Trang chủ hiện 8 sản phẩm nổi bật: Hộp khám phá, Gói thử Ô Long, Hộp quà Tặng bạn, rồi trà "Hằng ngày" và Shan Tuyết "Tuyển chọn".
- Hộp quà 699k được miễn phí vận chuyển; hộp 199k và 399k có phí 30.000₫ (ngưỡng 500.000₫).

## 4. Mốc Tết Đinh Mùi 2027 (mục 0.8)

Quy đổi bằng thuật toán âm lịch Việt Nam (múi giờ UTC+7). Đã kiểm tra thuật toán trên ngày mùng 1 Tết của 2024, 2025, 2026, 2027 và khớp (10/02/2024, 29/01/2025, 17/02/2026, 06/02/2027).

Tháng Chạp năm Bính Ngọ **chỉ có 29 ngày** (không có 30 Chạp). 29 Chạp (30 Tết) là 05/02/2027.

| Mốc trên trang `/qua-tet` | Âm lịch | Dương lịch |
|---|---|---|
| Đặt sớm đến hết | 15/12 | **Thứ Sáu 22/01/2027** |
| Giai đoạn chính | 16/12 – 20/12 | 23/01 – 27/01/2027 |
| (Trang đang ghi) hạn cuối doanh nghiệp | 21/12 – 26/12 | 28/01 – 02/02/2027 |
| (Trang đang ghi) ngừng nhận đơn mới | 27/12 | Thứ Tư 03/02/2027 |
| 30 Tết | 29/12 | Thứ Sáu 05/02/2027 |
| Mùng 1 Tết | 01/01 | Thứ Bảy 06/02/2027 |

**Cảnh báo:** trang đang hẹn ngừng nhận đơn ngày 03/02, chỉ còn 2 ngày trước Tết. Chính sách giao 2–5 ngày làm việc, sau 1 ngày xử lý (FAQ trang Genz). Tính ngược từ 05/02: đơn giao toàn quốc phải đặt chậm nhất khoảng **28/01/2027 (21/12 Âm)**, còn chưa tính đơn vị vận chuyển nghỉ sớm. Đề xuất tạm: nhận đơn giao toàn quốc đến hết **27/01/2027 (20/12 Âm)**; sau đó chỉ nhận đơn nội thành nếu SIPVY tự giao được. **Cần bạn xác nhận với đơn vị vận chuyển.**

## 4b. Giả định thêm ở Giai đoạn 2

- **Giá mỗi lần pha** trên thẻ sản phẩm là ước tính: giá ÷ (số gam ÷ 6g). 6g là giữa khoảng "5–8g" trong hướng dẫn pha của dữ liệu gốc. Đổi bằng `servingGrams` trong `data/catalog.json` (chung) hoặc trong `overrides` của từng sản phẩm. Hộp quà không hiện giá này.
- **Nhãn trên thẻ** suy ra từ thẻ dữ liệu (`tags`), bảng nhãn nằm ở `lib/product-labels.ts`. "Cho người mới" gắn với gói thử và Hộp khám phá; "Hợp pha lạnh" chỉ gắn với ô long (theo mô tả gốc "uống nóng hay ủ lạnh đều hợp").

## 5. Việc chủ shop cần làm để thay giá trị tạm

1. Xác nhận 0.1 (từng lời hứa Có/Không), 0.2 (link thật), 0.3 (pháp nhân), 0.9 (danh sách khách).
2. Đặt tên trà thật cho 15 sản phẩm (vùng, mùa hái, vị) trong `overrides` của `data/catalog.json`.
3. Đối chiếu giá và nội dung 8 sản phẩm mới với giá vốn và khả năng đóng gói.
4. Chốt giảm giá nếu có (điền `promos`), giá gạch phải lớn hơn giá bán.
5. Chụp ảnh thật và thay đường dẫn `images`.
6. Điền tồn kho và hạn dùng thật.
7. Sau khi sửa, bỏ `"provisional": true` ở các mục đã xác nhận và chạy `npm run build:data`.

## 6. Cách khôi phục

- Hiện lại trà cũ: thêm slug vào `keep`.
- Về hoàn toàn dữ liệu cũ: để `"keep": []`, `"newProducts": []`, `"overrides": {}`. Giá gạch gốc không còn nếu không đặt `promos`.
