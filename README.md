# AI Training – Nền tảng học trực tuyến khóa học AI

Website demo (Frontend + LocalStorage) cho dự án **Quản lý Agile / Scrum** – Nhóm 5.

## Công nghệ

- HTML + Tailwind CSS + JavaScript (ES Module)
- LocalStorage mô phỏng Backend
- Database schema MySQL sẵn sàng (`database/schema.sql`)

## Cấu trúc chính

```
├── index.html, products.html, product-detail.html
├── cart.html, checkout.html
├── login.html, register.html
├── my-courses.html, video.html
├── blog.html, blog-detail.html
├── js/
│   ├── data.js          # Seed data (courses, blogs, users, comments)
│   ├── customerAuth.js  # Auth khách hàng
│   ├── shop.js          # Giỏ hàng & đơn hàng
│   ├── main.js          # Trang chủ / products
│   ├── components.js    # UI helpers
│   └── blogComments.js
├── admin/               # Trang quản trị
│   ├── login.html
│   ├── dashboard.html, courses.html, blogs.html, ...
│   └── js/
└── database/
    ├── schema.sql
    └── README.md
```

## Tài khoản demo

### Khách hàng (Frontend)
| Email | Mật khẩu |
|-------|----------|
| nguyenvana@email.com | 123456 |
| tranthib@email.com | 123456 |

### Admin (trang `/admin`)
| Username | Password | Role |
|----------|----------|------|
| superadmin | Super@1234 | Admin |
| staffuser | Staff@1234 | Staff |

## Chạy project

Mở bằng Live Server (VS Code) hoặc bất kỳ static server nào:

```bash
npx serve .
# hoặc
python -m http.server 5500
```

Truy cập: `http://localhost:5500`

## Luồng chính

1. Khách xem khóa học → Thêm giỏ → Đăng nhập/Đăng ký → Thanh toán
2. Sau thanh toán → **Khóa học của tôi** → Xem video
3. Admin đăng nhập `/admin` → Quản lý courses, blogs, orders, customers, comments

## Lưu ý

- Auth **staff** và **customer** tách biệt hoàn toàn.
- Mật khẩu đang lưu plain text chỉ để demo — khi lên Backend phải hash (bcrypt).
- Schema MySQL đã map 1-1 với LocalStorage để chuyển Backend Spring Boot dễ dàng.
