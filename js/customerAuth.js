/*****************************************************************
 * customerAuth.js
 * ---------------------------------------------------------------
 * Xử lý ĐĂNG NHẬP / ĐĂNG KÝ cho KHÁCH HÀNG (học viên) ở trang
 * public của website (login.html, register.html, index.html...).
 *
 * ⚠️ KHÔNG dùng chung với admin/js/auth.js:
 * ------------------------------------------------------------
 *   - admin/js/auth.js  -> tài khoản NỘI BỘ (Admin/Staff), chỉ
 *                           dùng để vào khu vực /admin.
 *   - customerAuth.js    -> tài khoản KHÁCH HÀNG, dùng để mua
 *                           khóa học, bình luận blog... ở trang
 *                           public. KHÔNG được vào /admin.
 *
 * Hai hệ tài khoản này lưu ở 2 key LocalStorage khác nhau và
 * hoàn toàn độc lập, để tránh lặp lại lỗi trước đây (tài khoản
 * khách lọt được vào trang quản trị).
 *
 * LƯU Ý: Đây là mô phỏng phía Frontend (demo), mật khẩu đang
 * lưu dạng plain text trong LocalStorage — CHỈ để chạy demo.
 * Khi có Backend thật, phải băm mật khẩu (bcrypt...) và xác
 * thực bằng server (JWT/Session), tuyệt đối không lưu mật khẩu
 * thô ở Frontend.
 *****************************************************************/

const CUSTOMERS_KEY = "ai_training_customers";     // danh sách tài khoản khách hàng (đăng ký)
const SESSION_KEY = "ai_training_customer_session"; // khách hàng đang đăng nhập
const CUSTOMER_RESET_KEY = "ai_training_customer_reset_tokens";

/*
 * Lấy toàn bộ danh sách khách hàng đã đăng ký.
 * Export ra để admin/js/customer.js (trang Quản lý khách hàng
 * trong /admin) đọc/ghi CHUNG 1 danh sách này — không tạo bản
 * sao riêng, tránh 2 nơi lệch dữ liệu nhau.
 */
export function getCustomers() {
    const data = localStorage.getItem(CUSTOMERS_KEY);
    return data ? JSON.parse(data) : [];
}

export function saveCustomers(list) {
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(list));
}

/*
 * Lấy khách hàng đang đăng nhập (null nếu chưa đăng nhập)
 */
export function getCurrentCustomer() {
    const data = localStorage.getItem(SESSION_KEY);
    if (!data) return null;
    try {
        return JSON.parse(data);
    } catch {
        return null;
    }
}

/*
 * register({ name, email, password })
 * ---------------------------------------------------------------
 * Đăng ký tài khoản khách hàng mới.
 * Trả về { success: true } hoặc { success: false, message }
 */
export function register({ name, email, password }) {
    name = (name || "").trim();
    email = (email || "").trim().toLowerCase();
    password = (password || "").trim();

    if (!name) return { success: false, message: "Vui lòng nhập họ tên." };

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { success: false, message: "Email không hợp lệ." };
    }

    if (password.length < 6) {
        return { success: false, message: "Mật khẩu phải từ 6 ký tự trở lên." };
    }

    const customers = getCustomers();

    const existed = customers.find((c) => c.email === email);
    if (existed) {
        return { success: false, message: "Email này đã được đăng ký." };
    }

    const newCustomer = {
        id: customers.length === 0 ? 1 : Math.max(...customers.map((c) => c.id)) + 1,
        name,
        email,
        password, // demo only — xem cảnh báo ở đầu file
        status: "active", // "active" | "locked" — Admin có thể khóa ở admin/customers.html
        createdAt: new Date().toLocaleDateString("vi-VN")
    };

    customers.push(newCustomer);
    saveCustomers(customers);

    return { success: true };
}

/*
 * login(email, password)
 * ---------------------------------------------------------------
 * Trả về { success: true } hoặc { success: false, message }
 */
export function login(email, password) {
    email = (email || "").trim().toLowerCase();
    password = (password || "").trim();

    const customers = getCustomers();
    const customer = customers.find(
        (c) => c.email === email && c.password === password
    );

    if (!customer) {
        return { success: false, message: "Email hoặc mật khẩu không đúng." };
    }

    // Tài khoản bị Admin khóa ở admin/customers.html -> không cho đăng nhập
    if (customer.status === "locked") {
        return { success: false, message: "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ hỗ trợ." };
    }

    // Không lưu password vào session, chỉ lưu thông tin cần hiển thị
    localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ id: customer.id, name: customer.name, email: customer.email })
    );

    return { success: true };
}

function genToken() {
    return Math.random().toString(36).slice(2,10) + Date.now().toString(36).slice(-6);
}

export function requestCustomerPasswordReset(email) {
    email = (email || '').trim().toLowerCase();
    const customers = getCustomers();
    const customer = customers.find(c => c.email === email);
    if (!customer) return { success: false, message: 'Email không tồn tại.' };

    const token = genToken();
    const expires = Date.now() + 1000 * 60 * 60; // 1 hour

    const data = JSON.parse(localStorage.getItem(CUSTOMER_RESET_KEY) || '{}');
    data[token] = { email, expires };
    localStorage.setItem(CUSTOMER_RESET_KEY, JSON.stringify(data));

    return { success: true, token };
}

export function resetCustomerPassword(token, newPassword) {
    const data = JSON.parse(localStorage.getItem(CUSTOMER_RESET_KEY) || '{}');
    const info = data[token];
    if (!info) return { success: false, message: 'Token không hợp lệ hoặc đã sử dụng.' };
    if (Date.now() > info.expires) {
        delete data[token];
        localStorage.setItem(CUSTOMER_RESET_KEY, JSON.stringify(data));
        return { success: false, message: 'Token đã hết hạn.' };
    }

    const customers = getCustomers();
    const idx = customers.findIndex(c => c.email === info.email);
    if (idx === -1) return { success: false, message: 'Tài khoản không tồn tại.' };

    customers[idx].password = newPassword;
    saveCustomers(customers);

    delete data[token];
    localStorage.setItem(CUSTOMER_RESET_KEY, JSON.stringify(data));

    return { success: true };
}

/*
 * Đăng xuất khách hàng
 */
export function logoutCustomer() {
    localStorage.removeItem(SESSION_KEY);
    window.location.reload();
}

/*
 * Gắn trạng thái đăng nhập lên khu vực nav (dùng chung cho mọi
 * trang public có phần tử [data-guest-only] / [data-auth-only] /
 * [data-customer-name] / [data-logout-customer])
 *
 * - [data-guest-only]  : chỉ hiện khi CHƯA đăng nhập (nút "Đăng nhập")
 * - [data-auth-only]   : chỉ hiện khi ĐÃ đăng nhập (tên khách + đăng xuất)
 */
export function renderAuthState() {
    const customer = getCurrentCustomer();

    document.querySelectorAll("[data-guest-only]").forEach((el) => {
        el.classList.toggle("hidden", !!customer);
    });

    document.querySelectorAll("[data-auth-only]").forEach((el) => {
        el.classList.toggle("hidden", !customer);
    });

    if (customer) {
        document.querySelectorAll("[data-customer-name]").forEach((el) => {
            el.textContent = customer.name;
        });
    }

    document.querySelectorAll("[data-logout-customer]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            logoutCustomer();
        });
    });
}
