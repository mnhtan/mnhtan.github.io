# Phan Minh Tân · Portfolio

Portfolio cá nhân về kinh doanh B2B, dữ liệu và những công cụ tôi phát triển để hỗ trợ công việc.

**[Xem portfolio](https://mnhtan.github.io/)** · [Dự án AMHub và demo quy trình](https://mnhtan.github.io/?project=amhub#sales-demo)

[![Giao diện portfolio Phan Minh Tân](docs/screenshots/portfolio-home.png)](https://mnhtan.github.io/)

## Nội dung

- Gallery dự án xếp lớp khi cuộn, mở trang chi tiết cho từng dự án.
- Cảnh mở đầu và hiệu ứng giọt nước tương tác; hỗ trợ tùy chọn giảm chuyển động.
- Ảnh giao diện thật của Tendoo, AM Landing, Aurora Banking, AMHub và Viettel ProTrack. Các bản demo có nhãn dữ liệu mẫu.
- Báo cáo Power BI và demo quy trình bán hàng chạy ngay trong trình duyệt.

## Chạy tại máy

```sh
npm ci
npm run dev
```

Mã giao diện chính nằm trong `src/portfolio/`; dữ liệu dự án ở `src/portfolio/projectData.ts`, hình ảnh ở `public/portfolio/`. Cả `/` và `/portfolio-preview.html` dùng cùng giao diện React.

## Triển khai

```sh
npm run build
```

GitHub Actions build React/TypeScript bằng Vite và đưa thư mục `build/` lên GitHub Pages khi nhánh `main` được cập nhật. Website chính thức: https://mnhtan.github.io/.

Các tài nguyên bản thiết kế cũ được giữ lại trong `portfolio-design-assets/`; chúng không phải entry của bản triển khai hiện tại. Demo Tendoo độc lập vẫn nằm ở `public/demo/tendoo/`.
