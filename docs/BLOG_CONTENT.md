# Blog & ảnh lá trà — cách làm việc

## Bài viết (`content/blog/*.md`)

Mỗi bài là một file Markdown có front-matter (xem một bài bất kỳ để lấy mẫu). `content/blog` là **nguồn chính** cho các slug nằm trong đó.

```
npm run test:blog          # kiểm tra toàn bộ bài (cũng chạy trong `npm test`)
BLOG_VERBOSE=1 npm run test:blog   # in thêm các cảnh báo cần người đọc lại
npx tsx scripts/generate-blog-covers.ts [slug...]   # sinh ảnh bìa public/blog/<slug>.webp
npm run blog:sync -- --dry # xem kế hoạch, không ghi DB
npm run blog:sync          # ghi/cập nhật các bài vào bảng `articles`
```

- Thứ tự/ngày đăng bài mới: `content/blog/_order.json` (mới nhất trước; mỗi vị trí cách nhau 6 ngày, tính từ 18/11/2026). Bài thay thế bài cũ giữ ngày của bài cũ (`DEFAULT_ARTICLES`).
- `replaces: slug-cu` trong front-matter đặt bài cũ sang `ARCHIVED`. Bài `ARCHIVED`/`DRAFT` không còn truy cập được qua URL; slug cũ `loi-ich-suc-khoe-cua-tra-xanh` được chuyển hướng 301 sang bài mới (`next.config.mjs`).
- Staging (Docker): `docker-compose.yml` đặt `BLOG_SYNC=true`, `start.sh` chạy `scripts/sync-blog.ts` mỗi lần khởi động (idempotent; lỗi nội dung thì dừng trước khi ghi). Production: không bật mặc định.
- **Lưu ý khi sửa trong trang admin:** các slug có trong `content/blog` sẽ bị ghi đè ở lần sync sau. Muốn sửa lâu dài, sửa file `.md`.

### Quy tắc nội dung (được `test:blog` kiểm tra)

- Không tuyên bố sức khoẻ/điều trị/giảm cân/detox, không so sánh tuyệt đối hay cam kết ("số 1", "đảm bảo chất lượng", "100% tự nhiên"…) — dự án vừa gỡ các tuyên bố này để hợp Luật Quảng cáo/Luật An toàn thực phẩm. Cụm có phủ định ("không thay thế thuốc") chỉ cảnh báo.
- Bộ lọc bài viết (`lib/article-sanitizer.ts`) **xoá bảng, ảnh và HTML**; chỉ dùng `##`/`###`, danh sách, trích dẫn, link. Link nội bộ (`/tin-tuc/...`, `/san-pham`) mở cùng tab, link ngoài mở tab mới + `nofollow`.
- Mỗi bài phải có ≥ 3 nguồn trong front-matter, mục `## Nguồn tham khảo`, link nội bộ trỏ đúng slug đang tồn tại.
- Ghi chú kiểm chứng của từng người viết nằm ở `content/blog/_notes/` (không được đưa lên website).

## Ảnh lá trà (`public/tea/`)

Ảnh WebP đã tách nền (alpha), từ ảnh có giấy phép mở. `public/tea/manifest.json` ghi tác giả, giấy phép, nguồn, thay đổi; trang `/nguon-anh` hiển thị đủ để ghi công. Khi thêm ảnh mới **phải** thêm dòng tương ứng vào manifest.

Nơi dùng (qua `lib/data/tea-visuals.ts`):
- `/hieu-ve-tra`: 6 nhóm trà + bộ chọn cách pha (brew finder).
- Trang chủ: thẻ danh mục (nhận loại trà theo tên/slug danh mục).
- Ảnh sản phẩm: `ProductImage` tự chuyển sang ảnh lá trà đúng loại khi ảnh sản phẩm thiếu hoặc lỗi (thẻ sản phẩm, thư viện ảnh, giỏ hàng, sản phẩm liên quan). Lý do: 6/10 URL Unsplash trong `seed-data.json` đã trả 404.
- Ảnh bìa bài viết (`public/blog/`): ghép từ các ảnh trên bằng `scripts/generate-blog-covers.ts`.
