/*****************************************************************
 * js/shop.js — Giỏ hàng & Đơn hàng (LocalStorage)
 * ---------------------------------------------------------------
 * Keys:
 *   ai_training_cart    → [{ courseId, quantity }]
 *   ai_training_orders  → [{ id, customerId, items, total, status, createdAt }]
 *****************************************************************/

import { courses as seedCourses } from "./data.js";
import { getCurrentCustomer } from "./customerAuth.js";

const CART_KEY = "ai_training_cart";
const ORDERS_KEY = "ai_training_orders";
const COURSES_KEY = "ai_training_courses";
/** Đổi số này khi cập nhật seed khóa học → tự ghi đè LS courses (giữ cart/orders) */
const COURSES_DATA_VERSION = "2026-08-12-v2";
const COURSES_VERSION_KEY = "ai_training_courses_version";

/**
 * NGUỒN DỮ LIỆU KHÓA HỌC — ĐỒNG BỘ VỚI ADMIN
 * ---------------------------------------------------------------
 * LocalStorage key "ai_training_courses" là nguồn DUY NHẤT sau lần
 * seed đầu tiên. KHÔNG merge lại seed mỗi lần đọc (tránh khóa học
 * Admin đã xóa bị hiện lại trên web).
 *
 * Public chỉ hiện khóa status !== "hidden" / "inactive".
 * Admin (course.js) hiện tất cả để quản lý.
 */
const DEFAULT_VIDEOS = [
  { title: "Bài 1 – Giới thiệu khóa học", youtubeId: "zjm6r2KNRyk", duration: "12:00" },
  { title: "Bài 2 – Nội dung chính", youtubeId: "jC4vQYHZLtE", duration: "18:00" },
  { title: "Bài 3 – Thực hành", youtubeId: "LCEmiRjPEtQ", duration: "15:00" }
];

function normalizeCourse(c) {
  if (!c || c.id == null) return null;
  const id = Number(c.id);
  if (Number.isNaN(id)) return null;
  // Lấy videos từ seed nếu local thiếu
  const seed = seedCourses.find((s) => Number(s.id) === id);
  const videos =
    (Array.isArray(c.videos) && c.videos.length) ? c.videos
    : (seed?.videos && seed.videos.length) ? seed.videos
    : DEFAULT_VIDEOS;
  return {
    id,
    title: c.title || seed?.title || "Khóa học",
    description: c.description ?? seed?.description ?? "",
    price: Number(c.price) || 0,
    category: c.category || seed?.category || "Khác",
    image: c.image || seed?.image || "https://placehold.co/600x400?text=Course",
    lessons: Number(c.lessons) || videos.length || seed?.lessons || 0,
    duration: c.duration || seed?.duration || "",
    level: c.level || seed?.level || "Cơ bản",
    status: c.status || "active",
    videos
  };
}

/** Đọc raw list từ LS (hoặc seed lần đầu) — dùng nội bộ + admin đồng bộ */
export function loadAllCourses() {
  const ver = localStorage.getItem(COURSES_VERSION_KEY);
  // Seed mới (đổi COURSES_DATA_VERSION) → ghi đè danh sách khóa học
  if (ver !== COURSES_DATA_VERSION) {
    const seeded = seedCourses.map((c) => normalizeCourse(c));
    localStorage.setItem(COURSES_KEY, JSON.stringify(seeded));
    localStorage.setItem(COURSES_VERSION_KEY, COURSES_DATA_VERSION);
    return seeded;
  }
  const raw = localStorage.getItem(COURSES_KEY);
  if (!raw) {
    const seeded = seedCourses.map((c) => normalizeCourse(c));
    localStorage.setItem(COURSES_KEY, JSON.stringify(seeded));
    localStorage.setItem(COURSES_VERSION_KEY, COURSES_DATA_VERSION);
    return seeded;
  }
  try {
    const local = JSON.parse(raw);
    if (!Array.isArray(local) || local.length === 0) {
      const seeded = seedCourses.map((c) => normalizeCourse(c));
      localStorage.setItem(COURSES_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return local.map(normalizeCourse).filter(Boolean);
  } catch {
    const seeded = seedCourses.map((c) => normalizeCourse(c));
    localStorage.setItem(COURSES_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

/** Public: chỉ khóa học đang bán (không hidden/inactive) */
export function getCourses() {
  return loadAllCourses().filter(
    (c) => c.status !== "hidden" && c.status !== "inactive"
  );
}

export function getCourseById(id) {
  const n = Number(id);
  // Tìm trong full list (kể cả hidden) để trang video/admin không lỗi
  return loadAllCourses().find((c) => c.id === n) || null;
}

/* ===================== CART ===================== */

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

export function addToCart(courseId, quantity = 1) {
  const course = getCourseById(courseId);
  if (!course) return { success: false, message: "Khóa học không tồn tại." };

  const cart = getCart();
  const existing = cart.find((i) => i.courseId === Number(courseId));
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.push({ courseId: Number(courseId), quantity });
  }
  saveCart(cart);
  return { success: true, cart };
}

export function removeFromCart(courseId) {
  let cart = getCart().filter((i) => i.courseId !== Number(courseId));
  saveCart(cart);
  return cart;
}

export function updateCartQuantity(courseId, quantity) {
  const cart = getCart();
  const item = cart.find((i) => i.courseId === Number(courseId));
  if (!item) return cart;
  if (quantity <= 0) return removeFromCart(courseId);
  item.quantity = quantity;
  saveCart(cart);
  return cart;
}

export function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
}

export function getCartDetails() {
  const cart = getCart();
  const courses = getCourses();
  let total = 0;
  const items = cart
    .map((i) => {
      const course = courses.find((c) => c.id === i.courseId);
      if (!course) return null;
      const lineTotal = course.price * i.quantity;
      total += lineTotal;
      return { ...i, course, lineTotal };
    })
    .filter(Boolean);
  return { items, total, count: items.reduce((s, i) => s + i.quantity, 0) };
}

export function updateCartBadge() {
  const { count } = getCartDetails();
  document.querySelectorAll("[data-cart-badge]").forEach((el) => {
    if (count > 0) {
      el.textContent = count > 99 ? "99+" : String(count);
      el.classList.remove("hidden");
    } else {
      el.classList.add("hidden");
    }
  });
}

/* ===================== ORDERS ===================== */

/** Đổi version để nạp lại đơn hàng mẫu (không đụng cart) */
const ORDERS_DATA_VERSION = "2026-08-15-v1";
const ORDERS_VERSION_KEY = "ai_training_orders_version";

/** Đơn hàng mẫu — đồng bộ với seed khách hàng + khóa học */
const SEED_ORDERS = [
  {
    id: 1,
    customerId: 1,
    customerName: "Nguyễn Văn A",
    customerEmail: "nguyenvana@email.com",
    items: [
      { courseId: 1, title: "Python", price: 599000, quantity: 1 },
      { courseId: 5, title: "Claude AI Cơ bản – Làm chủ Prompt", price: 499000, quantity: 1 }
    ],
    total: 1098000,
    status: "paid",
    createdAt: "01/07/2026, 10:25:00"
  },
  {
    id: 2,
    customerId: 2,
    customerName: "Trần Thị B",
    customerEmail: "tranthib@email.com",
    items: [
      { courseId: 2, title: "Web Fullstack", price: 1299000, quantity: 1 }
    ],
    total: 1299000,
    status: "paid",
    createdAt: "05/07/2026, 14:12:00"
  },
  {
    id: 3,
    customerId: 3,
    customerName: "Lê Minh Cường",
    customerEmail: "leminhcuong@email.com",
    items: [
      { courseId: 3, title: "Python Game", price: 799000, quantity: 1 },
      { courseId: 1, title: "Python", price: 599000, quantity: 1 }
    ],
    total: 1398000,
    status: "paid",
    createdAt: "12/07/2026, 09:40:00"
  },
  {
    id: 4,
    customerId: 4,
    customerName: "Phạm Thu Hà",
    customerEmail: "phamthuha@email.com",
    items: [
      { courseId: 6, title: "Prompt Engineering nâng cao", price: 599000, quantity: 1 }
    ],
    total: 599000,
    status: "paid",
    createdAt: "18/07/2026, 16:05:00"
  },
  {
    id: 5,
    customerId: 6,
    customerName: "Võ Thị Lan",
    customerEmail: "vothilan@email.com",
    items: [
      { courseId: 4, title: "Logic Math", price: 449000, quantity: 1 },
      { courseId: 5, title: "Claude AI Cơ bản – Làm chủ Prompt", price: 499000, quantity: 1 }
    ],
    total: 948000,
    status: "paid",
    createdAt: "28/07/2026, 11:30:00"
  },
  {
    id: 6,
    customerId: 7,
    customerName: "Đặng Quốc Bảo",
    customerEmail: "dangquocbao@email.com",
    items: [
      { courseId: 2, title: "Web Fullstack", price: 1299000, quantity: 1 },
      { courseId: 6, title: "Prompt Engineering nâng cao", price: 599000, quantity: 1 }
    ],
    total: 1898000,
    status: "paid",
    createdAt: "03/08/2026, 08:55:00"
  },
  {
    id: 7,
    customerId: 8,
    customerName: "Bùi Ngọc Mai",
    customerEmail: "buingocmai@email.com",
    items: [
      { courseId: 1, title: "Python", price: 599000, quantity: 1 }
    ],
    total: 599000,
    status: "paid",
    createdAt: "08/08/2026, 19:20:00"
  },
  {
    id: 8,
    customerId: 1,
    customerName: "Nguyễn Văn A",
    customerEmail: "nguyenvana@email.com",
    items: [
      { courseId: 3, title: "Python Game", price: 799000, quantity: 1 }
    ],
    total: 799000,
    status: "paid",
    createdAt: "12/08/2026, 13:15:00"
  }
];

function loadOrders() {
  const ver = localStorage.getItem(ORDERS_VERSION_KEY);
  if (ver !== ORDERS_DATA_VERSION) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(SEED_ORDERS));
    localStorage.setItem(ORDERS_VERSION_KEY, ORDERS_DATA_VERSION);
    return [...SEED_ORDERS];
  }
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(SEED_ORDERS));
      localStorage.setItem(ORDERS_VERSION_KEY, ORDERS_DATA_VERSION);
      return [...SEED_ORDERS];
    }
    const list = JSON.parse(raw);
    if (!Array.isArray(list) || list.length === 0) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(SEED_ORDERS));
      return [...SEED_ORDERS];
    }
    return list;
  } catch {
    return [...SEED_ORDERS];
  }
}

function saveOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

/**
 * Checkout – tạo đơn hàng từ giỏ hiện tại.
 * Yêu cầu đã đăng nhập customer.
 */
export function checkout() {
  const customer = getCurrentCustomer();
  if (!customer) {
    return { success: false, message: "Vui lòng đăng nhập trước khi thanh toán.", needLogin: true };
  }

  const { items, total } = getCartDetails();
  if (items.length === 0) {
    return { success: false, message: "Giỏ hàng đang trống." };
  }

  const orders = loadOrders();
  const newOrder = {
    id: orders.length === 0 ? 1 : Math.max(...orders.map((o) => o.id)) + 1,
    customerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    items: items.map((i) => ({
      courseId: i.courseId,
      title: i.course.title,
      price: i.course.price, // giá tại thời điểm mua
      quantity: i.quantity
    })),
    total,
    status: "paid", // demo: coi như thanh toán thành công
    createdAt: new Date().toLocaleString("vi-VN")
  };

  orders.push(newOrder);
  saveOrders(orders);
  clearCart();

  return { success: true, order: newOrder };
}

/** Khóa học đã mua của customer hiện tại */
export function getMyCourses() {
  const customer = getCurrentCustomer();
  if (!customer) return [];

  // Dùng == để tránh lệch kiểu number/string giữa session và order
  const orders = loadOrders().filter(
    (o) => o.customerId == customer.id && (o.status === "paid" || o.status === "completed")
  );

  const courseMap = new Map();
  orders.forEach((order) => {
    (order.items || []).forEach((item) => {
      const cid = Number(item.courseId);
      if (!courseMap.has(cid)) {
        const full = getCourseById(cid);
        courseMap.set(cid, {
          courseId: cid,
          title: item.title || full?.title || "Khóa học",
          price: item.price || full?.price || 0,
          quantity: item.quantity || 1,
          image: full?.image || item.image || "",
          description: full?.description || "",
          lessons: full?.lessons || (full?.videos ? full.videos.length : 0),
          duration: full?.duration || "",
          level: full?.level || "",
          // Quan trọng: luôn có videos để trang video.html phát được
          videos: (full?.videos && full.videos.length)
            ? full.videos
            : [
                { title: "Bài 1 – Giới thiệu khóa học", youtubeId: "zjm6r2KNRyk", duration: "12:00" },
                { title: "Bài 2 – Nội dung chính", youtubeId: "jC4vQYHZLtE", duration: "18:00" },
                { title: "Bài 3 – Thực hành", youtubeId: "LCEmiRjPEtQ", duration: "15:00" }
              ]
        });
      }
    });
  });
  return [...courseMap.values()];
}

/** Kiểm tra customer đã mua khóa học chưa */
export function hasPurchased(courseId) {
  const id = Number(courseId);
  return getMyCourses().some((c) => Number(c.courseId) === id);
}

/** Admin: lấy tất cả đơn hàng */
export function getAllOrders() {
  return loadOrders().reverse();
}
