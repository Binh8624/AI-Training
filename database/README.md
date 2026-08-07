# Thiết kế Database — AI Training

File `schema.sql` trong thư mục này là bản thiết kế database (MySQL)
cho dự án, được thiết kế **map 1-1** với dữ liệu đang mô phỏng bằng
LocalStorage ở Frontend hiện tại, để khi làm Backend thật (Spring Boot)
không phải đoán lại cấu trúc.

## Sơ đồ quan hệ (ERD dạng chữ)

```
staff_accounts (Admin/Staff)
      │ 1
      │
      │ N
    blogs ──────────────┐
      │ 1                │
      │                  │
      │ N                │
   comments               │
      │ N                 │
      │                   │
      │ 1                 │
   customers ──────────── ┘
      │ 1
      │
      │ N
    orders
      │ 1
      │
      │ N
  order_items ────── N:1 ──── courses

payment_settings   (bảng độc lập, chỉ 1 dòng cấu hình hiện tại)
```

## Vì sao tách `staff_accounts` và `customers` thành 2 bảng riêng?

Đây là điểm quan trọng nhất trong thiết kế này — bám sát đúng lỗi đã
gặp ở phần Frontend: ban đầu chỉ có 1 khái niệm "User" dùng chung,
dẫn đến tài khoản khách hàng lọt được vào trang quản trị `/admin`.

Sau khi sửa, dự án tách hẳn 2 khái niệm:

| | `staff_accounts` | `customers` |
|---|---|---|
| Là ai | Nhân sự nội bộ AI Training | Khách hàng / học viên |
| Đăng nhập ở đâu | `admin/login.html` | `login.html` (ngoài thư mục admin) |
| Vai trò | `Admin` (toàn quyền), `Staff` (hạn chế) | không có role, ai cũng như nhau |
| Được vào `/admin`? | Có | **Không, tuyệt đối không** |
| File JS tương ứng | `admin/js/auth.js` | `js/customerAuth.js` |

Khi thiết kế thêm bảng/tính năng mới, luôn tự hỏi: "Đây là hành động
của nhân sự nội bộ hay của khách hàng?" để gắn khóa ngoại đúng bảng
(`staff_accounts` hay `customers`), tránh lặp lại việc gộp chung.

## Mapping bảng ↔ nơi dùng trong code hiện tại

| Bảng | File Frontend đang mô phỏng | Trang liên quan |
|---|---|---|
| `staff_accounts` | `js/data.js` → `users` | `admin/users.html` |
| `customers` | `js/customerAuth.js` (LocalStorage) | `login.html`, `register.html`, `admin/customers.html` (Admin/Staff xem, khóa/mở, xóa) |
| `courses` | `js/data.js` → `courses` | `index.html`, `admin/courses.html` |
| `blogs` | `js/data.js` → `blogs` | `blog.html`, `admin/blogs.html` |
| `comments` | `js/data.js` → `comments` | `blog-detail.html`, `admin/comments.html` |
| `orders` / `order_items` | `js/shop.js` (LocalStorage key `ai_training_orders`) | `cart.html`, `checkout.html`, `my-courses.html`, `video.html`, `admin/orders.html` |
| `payment_settings` | LocalStorage key `ai_training_settings_qr` | `admin/settings.html` |

## Lưu ý khi lên Backend thật

1. **Không lưu mật khẩu thô.** Ở Frontend hiện tại (LocalStorage) mật
   khẩu đang lưu dạng chữ thường chỉ để chạy demo — khi có Backend
   bắt buộc phải băm bằng bcrypt/argon2 trước khi lưu vào cột
   `password_hash`.
2. **Xác thực phải nằm ở Backend**, không chỉ ở Frontend. Việc chặn
   `customers` vào `/admin` hiện đang làm bằng JavaScript
   (`admin/js/auth.js`) — đây chỉ là UX, người dùng vẫn có thể sửa
   LocalStorage để bypass. Backend cần kiểm tra role ở mỗi API,
   không tin tưởng dữ liệu Frontend gửi lên.
3. **`order_items.price`** cố tình lưu lại giá tại thời điểm mua,
   không tham chiếu trực tiếp `courses.price`, để sau này Admin đổi
   giá khóa học không làm sai lệch hóa đơn cũ.
