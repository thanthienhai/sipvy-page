# Ảnh lá trà đã tách nền

Ảnh WebP có kênh alpha (nền trong suốt), cạnh dài tối đa 1000px, dùng đặt lên nền xanh đậm / kem / cam. Danh sách đầy đủ (id, kind, alt tiếng Việt, kích thước, tác giả, giấy phép, link nguồn) nằm trong `manifest.json`.

Tất cả ảnh lấy từ Wikimedia Commons, giấy phép CC0, Public domain, CC BY hoặc CC BY-SA. Ảnh gốc không nằm trong repo. Ảnh đã chỉnh sửa (tách nền, cắt, đổi kích thước, chuyển WebP).

## Yêu cầu ghi công (attribution)

- CC BY / CC BY-SA: bắt buộc ghi tên tác giả, tên giấy phép (kèm link) và link nguồn, và nêu rõ ảnh đã được chỉnh sửa. Gợi ý đặt một trang "Ghi công hình ảnh" lấy dữ liệu từ `manifest.json`.
- CC BY-SA (`shareAlike: true`): bản đã chỉnh sửa phải được chia sẻ theo cùng giấy phép CC BY-SA. Chỉ áp dụng cho chính các ảnh này, không lan sang mã nguồn hay phần còn lại của website. Cần cân nhắc với bên pháp lý nếu dùng trong ấn phẩm thương mại.
- CC0 / Public domain: không bắt buộc ghi công (vẫn ghi trong manifest).
- Ảnh `pho-nhi-2` có tác giả do Wikimedia Commons suy ra từ thông tin bản quyền (ghi chú trong manifest); nên kiểm tra lại trang nguồn trước khi phát hành.

## Tạo lại

1. Tải ảnh từ trang file Commons (link trong `manifest.json`), dùng bản thumbnail 1280px.
2. Tách nền bằng `rembg` model `isnet-general-use` (Python venv riêng: `pip install "rembg[cpu]" pillow numpy opencv-python-headless`).
3. Giữ thành phần lớn nhất, erode alpha 1px, làm mượt alpha (Gaussian 0.8), inpaint màu viền để bỏ viền trắng/xám, crop sát chủ thể + 4% đệm, resize cạnh dài <= 1000px.
4. Lưu WebP chất lượng 85 (giảm dần nếu > 150KB), `method=6`.
5. Xem thử bằng cách ghép lên nền `#14532d` và `#f3f1ea`.

## Nguồn và giấy phép

| File | Tác giả | Giấy phép | Nguồn |
|---|---|---|---|
| la-che-tuoi-1.webp | Baby Devi 26 | CC BY-SA 4.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:One_leaf_two_buds_of_Assam_tea.jpg) |
| la-che-tuoi-2.webp | Solaiabhirami | CC BY-SA 4.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Tea_sprouts.jpg) |
| tra-xanh-1.webp | soultea.de/André Helbig | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Gr%C3%BCner_Tee_Gunpowder.jpg) |
| tra-xanh-2.webp | Marie-Lan Nguyen | CC BY 2.5 | [Commons](https://commons.wikimedia.org/wiki/File:Maofeng_green_tea.jpg) |
| tra-xanh-3.webp | soultea.de/André Helbig | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Soultea_Gr%C3%BCner_Tee_Chun_Mee_gro%C3%9F.jpg) |
| tra-xanh-4.webp | soultea.de/André Helbig | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:White-monkey-gross.jpg) |
| tra-trang-1.webp | chaidrakon.ru | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Bai_Mudan.jpg) |
| tra-trang-2.webp | soultea.de/André Helbig | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Wei%C3%9Fer_Tee_Pai_Mu_Tan.jpg) |
| tra-trang-3.webp | WJ Houtman | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Meepitiya-White_tea-Silver_Tips.jpg) |
| tra-trang-4.webp | Badagnani (talk) | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Baimudan.JPG) |
| o-long-1.webp | soultea.de/André Helbig | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Dung-ti-oolong-gross.jpg) |
| o-long-2.webp | Difference engine | CC BY-SA 4.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Mi_Lan_Xiang_Oolong_Tea_cropped.jpg) |
| tra-den-1.webp | soultea.de/André Helbig | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Assam-Tee_SFTGFOP1.jpg) |
| tra-den-2.webp | Difference engine | CC BY-SA 4.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Lapsang_Souchong.jpg) |
| tra-den-3.webp | Shwabb1 | CC BY-SA 4.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Dianhong_Jinluo.jpg) |
| pho-nhi-1.webp | soultea.de/André Helbig | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Soultea-Pu-erh-first-grade.jpg) |
| pho-nhi-2.webp | Yongxinge (tác giả do Wikimedia Commons suy ra từ thông tin bản quyền) | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Pu-erh_tea.JPG) |
| shan-tuyet-1.webp | VuThiAnh | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Che_Shan_tuyet.JPG) |
| tra-sen-1.webp | Mullookkaaran | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Bud_of_Nelumbo_nucifera.jpg) |
| tra-sen-2.webp | Hong Zhang (jennyzhh2008), nguồn gốc Pixabay | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Lotus_flower_(978659).jpg) |
| tra-sen-3.webp | H. Zell | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Nelumbo_nucifera_002.JPG) |
| tra-sen-4.webp | VasuVR | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:LPK23-92-Lepakshi-Lotus_bud_Nelumbo_nucifera_Nandi_garden_2795.jpg) |
| tra-nhai-1.webp | PapiPijuan | CC BY-SA 4.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Jasminum_sambac_Flower.jpg) |
| tra-nhai-2.webp | Prenn | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Jasminum_sambac_(2).JPG) |
| thao-moc-1.webp | soultea.de/André Helbig | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Nanaminze_geschnitten_und_getrocknet.jpg) |
| thao-moc-2.webp | soultea.de/André Helbig | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Rooibos_geschnitten.jpg) |
| thao-moc-3.webp | soultea.de/André Helbig | CC BY-SA 3.0 (SA) | [Commons](https://commons.wikimedia.org/wiki/File:Honigbusch_(Honeybush)_geschnitten_und_getrocknet.jpg) |
