-- =================================================================
-- AI TRAINING — THIẾT KẾ DATABASE (MySQL 8+)
-- -----------------------------------------------------------------
-- File này thiết kế lại đúng những gì đang được mô phỏng bằng
-- LocalStorage trong js/data.js + admin/js/*.js, để khi Backend
-- (Spring Boot) làm thật thì có sẵn schema map 1-1 với Frontend,
-- không phải đoán lại cấu trúc dữ liệu.
--
-- Quy ước:
--   - Khóa chính: id BIGINT AUTO_INCREMENT
--   - Thời gian: DATETIME, tự set bằng DEFAULT CURRENT_TIMESTAMP
--   - Giá tiền: BIGINT (đơn vị: VNĐ, không dùng số thập phân
--     để tránh sai số float khi tính toán)
-- =================================================================

CREATE DATABASE IF NOT EXISTS ai_training
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ai_training;

-- -----------------------------------------------------------------
-- 1) STAFF_ACCOUNTS — Tài khoản NỘI BỘ (nhân sự AI Training)
-- -----------------------------------------------------------------
-- Map với: js/data.js -> `users`, quản lý ở admin/users.html
-- Đây là tài khoản Admin/Staff dùng để đăng nhập vào /admin,
-- KHÔNG liên quan tới khách hàng mua khóa học.
-- role: "Admin" (toàn quyền) | "Staff" (quyền hạn chế)
-- status: "active" (đang hoạt động) | "locked" (đã khóa)
-- -----------------------------------------------------------------
CREATE TABLE staff_accounts (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(150)  NOT NULL,
    email         VARCHAR(150)  NOT NULL UNIQUE,
    password_hash VARCHAR(255)  NOT NULL,          -- luôn lưu hash (bcrypt), KHÔNG lưu plain text
    role          ENUM('Admin', 'Staff') NOT NULL DEFAULT 'Staff',
    status        ENUM('active', 'locked') NOT NULL DEFAULT 'active',
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------
-- 2) CUSTOMERS — Tài khoản KHÁCH HÀNG (học viên) của website
-- -----------------------------------------------------------------
-- Map với: js/customerAuth.js (đang lưu tạm ở LocalStorage
-- key "ai_training_customers"). Bảng này TÁCH RIÊNG khỏi
-- staff_accounts vì 2 hệ đăng nhập độc lập — khách hàng không
-- bao giờ được cấp quyền vào /admin.
-- -----------------------------------------------------------------
CREATE TABLE customers (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(150) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    status        ENUM('active', 'locked') NOT NULL DEFAULT 'active',  -- Admin/Staff khóa ở admin/customers.html
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------
-- 3) COURSES — Khóa học
-- -----------------------------------------------------------------
-- Map với: js/data.js -> `courses`, quản lý ở admin/courses.html
-- hiển thị công khai ở index.html (#product-grid, có tìm kiếm).
-- -----------------------------------------------------------------
CREATE TABLE courses (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255)  NOT NULL,
    description TEXT,
    price       BIGINT        NOT NULL,             -- đơn vị VNĐ
    image_url   VARCHAR(500),
    category    VARCHAR(100),
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Phục vụ tính năng "Tìm kiếm khóa học" (lọc theo title/category)
    INDEX idx_courses_title (title),
    INDEX idx_courses_category (category)
);

-- -----------------------------------------------------------------
-- 4) BLOGS — Bài viết Blog
-- -----------------------------------------------------------------
-- Map với: js/data.js -> `blogs`, quản lý ở admin/blogs.html,
-- hiển thị công khai ở blog.html / blog-detail.html.
-- author_id trỏ về staff_accounts vì chỉ Admin/Staff mới viết
-- được bài (khách hàng chỉ bình luận, không viết bài).
-- -----------------------------------------------------------------
CREATE TABLE blogs (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    content     TEXT NOT NULL,
    image_url   VARCHAR(500),
    author_id   BIGINT,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (author_id) REFERENCES staff_accounts(id)
        ON DELETE SET NULL
);

-- -----------------------------------------------------------------
-- 5) COMMENTS — Bình luận Blog
-- -----------------------------------------------------------------
-- Map với: js/data.js -> `comments`, được:
--   - Khách hàng (customer_id) tạo mới ở blog-detail.html
--     -> luôn tạo với status = "pending"
--   - Admin/Staff duyệt/xóa ở admin/comments.html
--     -> chỉ status = "approved" mới hiển thị công khai
-- -----------------------------------------------------------------
CREATE TABLE comments (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    blog_id     BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    content     TEXT NOT NULL,
    status      ENUM('pending', 'approved') NOT NULL DEFAULT 'pending',
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (blog_id) REFERENCES blogs(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,

    -- Phục vụ trang admin lọc theo trạng thái + trang public lấy
    -- bình luận đã duyệt của 1 bài viết
    INDEX idx_comments_blog_status (blog_id, status)
);

-- -----------------------------------------------------------------
-- 6) ORDERS / ORDER_ITEMS — Đơn hàng mua khóa học
-- -----------------------------------------------------------------
-- Map với: js/shop.js (LocalStorage key "ai_training_orders"),
-- dùng ở cart.html -> checkout.html -> my-courses.html -> video.html
-- và xem toàn bộ ở admin/orders.html.
--
-- Khi có Backend thật, việc mở khóa video (video.html) PHẢI kiểm
-- tra ở server dựa trên order_items (customer đã có order status
-- "paid" chứa course_id đó chưa) — không được chỉ kiểm tra bằng
-- JavaScript ở Frontend như bản demo này, vì người dùng có thể
-- sửa LocalStorage để giả mạo đã mua.
-- -----------------------------------------------------------------
CREATE TABLE orders (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id   BIGINT NOT NULL,
    total_amount  BIGINT NOT NULL,                  -- tổng tiền, đơn vị VNĐ
    status        ENUM('pending', 'paid', 'cancelled') NOT NULL DEFAULT 'pending',
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE order_items (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id   BIGINT NOT NULL,
    course_id  BIGINT NOT NULL,
    price      BIGINT NOT NULL,                     -- giá tại thời điểm mua (không đổi dù course.price sau này đổi)

    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- -----------------------------------------------------------------
-- 7) PAYMENT_SETTINGS — Cấu hình QR thanh toán
-- -----------------------------------------------------------------
-- Map với: admin/settings.html (phần "Setting QR thanh toán"),
-- đang lưu tạm ở LocalStorage key "ai_training_settings_qr".
-- Chỉ cần 1 dòng cấu hình hiện tại (bảng dạng key-value đơn giản).
-- -----------------------------------------------------------------
CREATE TABLE payment_settings (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    bank_name   VARCHAR(150),
    account_owner VARCHAR(150),
    account_number VARCHAR(50),
    qr_image_url   VARCHAR(500),
    updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
