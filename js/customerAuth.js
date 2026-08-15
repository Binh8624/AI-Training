/*****************************************************************
 * js/customerAuth.js — Xác thực KHÁCH HÀNG (học viên)
 * ---------------------------------------------------------------
 * TÁCH RIÊNG hoàn toàn khỏi admin/js/auth.js.
 * LocalStorage keys:
 *   ai_training_customers  → danh sách tài khoản khách
 *   ai_training_session    → session đang đăng nhập (customer)
 *****************************************************************/

const CUSTOMERS_KEY = "ai_training_customers";
const SESSION_KEY = "ai_training_session";

/** Seed khách hàng demo — đổi version để force nạp lại dữ liệu mẫu */
const CUSTOMERS_DATA_VERSION = "2026-08-15-v1";
const CUSTOMERS_VERSION_KEY = "ai_training_customers_version";

const SEED_CUSTOMERS = [
  {
    id: 1,
    name: "Nguyễn Văn A",
    email: "nguyenvana@email.com",
    password: "123456",
    phone: "0901234567",
    status: "active",
    createdAt: "2026-06-01"
  },
  {
    id: 2,
    name: "Trần Thị B",
    email: "tranthib@email.com",
    password: "123456",
    phone: "0912345678",
    status: "active",
    createdAt: "2026-06-15"
  },
  {
    id: 3,
    name: "Lê Minh Cường",
    email: "leminhcuong@email.com",
    password: "123456",
    phone: "0923456789",
    status: "active",
    createdAt: "2026-07-02"
  },
  {
    id: 4,
    name: "Phạm Thu Hà",
    email: "phamthuha@email.com",
    password: "123456",
    phone: "0934567890",
    status: "active",
    createdAt: "2026-07-10"
  },
  {
    id: 5,
    name: "Hoàng Đức Anh",
    email: "hoangducanh@email.com",
    password: "123456",
    phone: "0945678901",
    status: "locked",
    createdAt: "2026-07-18"
  },
  {
    id: 6,
    name: "Võ Thị Lan",
    email: "vothilan@email.com",
    password: "123456",
    phone: "0956789012",
    status: "active",
    createdAt: "2026-07-25"
  },
  {
    id: 7,
    name: "Đặng Quốc Bảo",
    email: "dangquocbao@email.com",
    password: "123456",
    phone: "0967890123",
    status: "active",
    createdAt: "2026-08-01"
  },
  {
    id: 8,
    name: "Bùi Ngọc Mai",
    email: "buingocmai@email.com",
    password: "123456",
    phone: "0978901234",
    status: "active",
    createdAt: "2026-08-05"
  }
];

function loadCustomers() {
  const ver = localStorage.getItem(CUSTOMERS_VERSION_KEY);
  if (ver !== CUSTOMERS_DATA_VERSION) {
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(SEED_CUSTOMERS));
    localStorage.setItem(CUSTOMERS_VERSION_KEY, CUSTOMERS_DATA_VERSION);
    return [...SEED_CUSTOMERS];
  }
  const raw = localStorage.getItem(CUSTOMERS_KEY);
  if (!raw) {
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(SEED_CUSTOMERS));
    localStorage.setItem(CUSTOMERS_VERSION_KEY, CUSTOMERS_DATA_VERSION);
    return [...SEED_CUSTOMERS];
  }
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list) || list.length === 0) {
      localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(SEED_CUSTOMERS));
      return [...SEED_CUSTOMERS];
    }
    return list;
  } catch {
    return [...SEED_CUSTOMERS];
  }
}

function saveCustomers(list) {
  localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(list));
}

/** Alias cho admin/customers.html */
export function getCustomers() {
  return loadCustomers().map(sanitize);
}

export { saveCustomers };

/** Đăng ký tài khoản mới */
export function registerCustomer({ name, email, password, phone }) {
  const customers = loadCustomers();
  email = (email || "").trim().toLowerCase();

  if (!name || !email || !password) {
    return { success: false, message: "Vui lòng điền đầy đủ thông tin." };
  }
  if (customers.some((c) => c.email === email)) {
    return { success: false, message: "Email đã được sử dụng." };
  }

  const newCustomer = {
    id: customers.length === 0 ? 1 : Math.max(...customers.map((c) => c.id)) + 1,
    name: name.trim(),
    email,
    password,
    phone: (phone || "").trim(),
    status: "active",
    createdAt: new Date().toISOString().slice(0, 10)
  };

  customers.push(newCustomer);
  saveCustomers(customers);

  // Tự đăng nhập sau khi đăng ký
  setSession(newCustomer);
  return { success: true, customer: sanitize(newCustomer) };
}

/** Đăng nhập */
export function loginCustomer(email, password) {
  const customers = loadCustomers();
  email = (email || "").trim().toLowerCase();
  password = (password || "").trim();

  const found = customers.find(
    (c) => c.email === email && c.password === password
  );

  if (!found) {
    return { success: false, message: "Email hoặc mật khẩu không đúng." };
  }
  if (found.status === "locked") {
    return { success: false, message: "Tài khoản đã bị khóa. Liên hệ hỗ trợ." };
  }

  setSession(found);
  return { success: true, customer: sanitize(found) };
}

/** Đăng xuất */
export function logoutCustomer() {
  localStorage.removeItem(SESSION_KEY);
}

function setSession(customer) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      id: customer.id,
      name: customer.name,
      email: customer.email
    })
  );
}

/** Lấy session hiện tại (null nếu chưa login) */
export function getCurrentCustomer() {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function sanitize(c) {
  const { password, ...rest } = c;
  return rest;
}

/**
 * Cập nhật UI theo trạng thái đăng nhập.
 * Gọi trên mọi trang public:
 *   - Ẩn/hiện [data-guest-only] / [data-auth-only]
 *   - Điền tên vào [data-customer-name]
 *   - Gắn logout cho [data-logout-customer]
 */
export function renderAuthState() {
  const customer = getCurrentCustomer();
  const isLoggedIn = !!customer;

  document.querySelectorAll("[data-guest-only]").forEach((el) => {
    el.classList.toggle("hidden", isLoggedIn);
    if (isLoggedIn) el.style.display = "none";
    else el.style.display = "";
  });

  document.querySelectorAll("[data-auth-only]").forEach((el) => {
    el.classList.toggle("hidden", !isLoggedIn);
    if (!isLoggedIn) el.style.display = "none";
    else {
      el.style.display = "";
      el.classList.remove("hidden");
      // một số chỗ dùng flex
      if (el.classList.contains("items-center")) el.style.display = "flex";
    }
  });

  document.querySelectorAll("[data-customer-name]").forEach((el) => {
    el.textContent = customer ? customer.name : "";
  });

  document.querySelectorAll("[data-logout-customer]").forEach((el) => {
    el.onclick = (e) => {
      e.preventDefault();
      logoutCustomer();
      window.location.href = "index.html";
    };
  });
}

/** Dành cho admin/customers.html – lấy toàn bộ khách */
export function getAllCustomers() {
  return loadCustomers().map(sanitize);
}

/** Admin khóa / mở khóa */
export function setCustomerStatus(id, status) {
  const customers = loadCustomers();
  const idx = customers.findIndex((c) => c.id === Number(id));
  if (idx === -1) return false;
  customers[idx].status = status;
  saveCustomers(customers);
  return true;
}

/** Admin xóa khách */
export function deleteCustomer(id) {
  let customers = loadCustomers();
  customers = customers.filter((c) => c.id !== Number(id));
  saveCustomers(customers);
  return true;
}
