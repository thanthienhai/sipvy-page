# Đo lường (mục 6.8 và 6.9)

Site không gắn sẵn công cụ phân tích. Mọi sự kiện được bắn bằng `track()` trong `lib/analytics.ts`: phát `CustomEvent` tên `sipvy:<sự_kiện>` trên `window`, và đẩy vào `window.dataLayer` nếu trang đã khai báo (ví dụ khi gắn Google Tag Manager). Dữ liệu chỉ gồm nhãn, đường dẫn, số lượng, giá trị; không có thông tin cá nhân.

## Sự kiện

| Sự kiện | Khi nào | Dữ liệu |
|---|---|---|
| `marketing_cta` | Bấm các nút CTA dùng `MarketingButtonLink` (hero trang chủ, trang Quà tặng, Quà Tết, bài blog...) | `label`, `href`, `location` |
| `add_to_cart` | Thêm vào giỏ (trang sản phẩm, "Mua kèm", gợi ý trang Genz) | `product`, `variant`, `quantity`, `value`, `source` (`product_page`, `related`, `mood_matcher`) |
| `buy_now` | Bấm "Mua ngay" ở trang sản phẩm (sau `add_to_cart`) | `product`, `value` |
| `begin_order` | Lần đầu khách bấm vào một ô của form đặt hàng | `items`, `value` |
| `order_submitted` | Gửi đơn thành công | `reference`, `value`, `items`, `payment`, `gift` |
| `chat_click` | Bấm nút chat (Messenger/Zalo), kể cả nút nổi | `channel`, `location`, `with_message` |
| `phone_click` | Bấm bất kỳ link `tel:` (hotline) | `location` (đường dẫn trang) |
| `newsletter_signup` | Đăng ký nhận tin thành công | `source` |
| `contact_submitted` | Gửi form liên hệ thành công | `topic` |

Cách nghe thử trong trình duyệt (F12 → Console):

```js
['add_to_cart','buy_now','begin_order','order_submitted','chat_click','phone_click','marketing_cta']
  .forEach(e => window.addEventListener('sipvy:' + e, ev => console.log(e, ev.detail)))
```

Lưu ý: `order_submitted` ghi nhận lúc gửi form, không phải lúc SIPVY xác nhận đơn. Đơn thật nằm trong Google Sheet.

## Chỉ số mục tiêu

| Chỉ số | Công thức | Nguồn |
|---|---|---|
| Tỉ lệ thêm vào giỏ | phiên có `add_to_cart` ÷ phiên | Công cụ phân tích |
| Tỉ lệ bắt đầu đặt | phiên có `begin_order` ÷ phiên có giỏ | Công cụ phân tích |
| Tỉ lệ gửi đơn | phiên có `order_submitted` ÷ phiên | Công cụ phân tích + Sheet "Đơn hàng" |
| Đơn từ chat | số tin nhắn đặt hàng ÷ tổng đơn | Đếm tay từ Messenger/Zalo + Sheet |
| Doanh thu Hộp khám phá và hộp quà | tổng tiền các đơn có sản phẩm `dung-thu`/`qua-tang` | Sheet "Đơn hàng" (cột Sản phẩm, Tổng) |
| Số đơn quà | số dòng có cột "Là quà" = Có | Sheet "Đơn hàng" |

## Số đo cơ sở (cần bạn điền)

Chưa có số liệu trước khi triển khai các thay đổi, và tôi không bịa số. Hãy ghi lại số của **ít nhất 2 tuần gần nhất trước khi đưa bản mới lên**, từ Google Sheet (số đơn, doanh thu) và từ công cụ phân tích nếu có:

| Chỉ số | Trước khi triển khai | Sau 2 tuần | Sau 4 tuần |
|---|---|---|---|
| Số phiên truy cập | | | |
| Tỉ lệ thêm vào giỏ | | | |
| Tỉ lệ gửi đơn | | | |
| Số đơn / tuần | | | |
| Giá trị đơn trung bình | | | |
| Đơn có Hộp khám phá hoặc gói thử | | | |
| Đơn quà (cột "Là quà") | | | |
| Lượt bấm chat / gọi | | | |
