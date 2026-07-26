/*****************************************************************
 * shop.js
 * ---------------------------------------------------------------
 * Toàn bộ logic "bán hàng" của website:
 *   1. Giỏ hàng (theo từng khách hàng đã đăng nhập)
 *   2. Tạo đơn hàng khi thanh toán
 *   3. Kiểm tra khách hàng đã MUA khóa học nào (để mở khóa xem video)
 *
 * ⚠️ Giỏ hàng gắn với TÀI KHOẢN KHÁCH HÀNG (customerId), không
 * phải giỏ hàng ẩn danh — vì phải biết "ai" mua thì mới cấp
 * quyền xem video đúng người. Vì vậy các trang cart.html,
 * product-detail.html... đều yêu cầu đăng nhập trước khi thêm
 * giỏ hàng / thanh toán (xem customerAuth.js).
 *
 * LƯU Ý: Đây là mô phỏng thanh toán bằng LocalStorage, KHÔNG
 * phải cổng thanh toán thật. Nút "Tôi đã chuyển khoản" ở
 * checkout.html chỉ đơn giản đánh dấu đơn hàng là "paid" ngay
 * lập tức — không xác minh giao dịch ngân hàng thật. Khi có
 * Backend cần tích hợp webhook từ ngân hàng/cổng thanh toán
 * (VNPay, Momo, VietQR...) để xác nhận tiền đã về trước khi
 * đổi status đơn hàng.
 *****************************************************************/

import { courses } from "./data.js";

const CART_PREFIX = "ai_training_cart_";     // + customerId -> giỏ hàng riêng từng khách
const ORDERS_KEY = "ai_training_orders";      // danh sách TẤT CẢ đơn hàng (mọi khách hàng)

/* ===========================================================
   GIỎ HÀNG
=========================================================== */

function cartKey(customerId) {
    return CART_PREFIX + customerId;
}

/*
 * Lấy danh sách courseId đang có trong giỏ của 1 khách hàng
 */
export function getCart(customerId) {
    const data = localStorage.getItem(cartKey(customerId));
    return data ? JSON.parse(data) : [];
}

function saveCart(customerId, cart) {
    localStorage.setItem(cartKey(customerId), JSON.stringify(cart));
}

/*
 * Thêm 1 khóa học vào giỏ. Mỗi khóa học chỉ tồn tại 1 lần trong
 * giỏ (không có khái niệm "số lượng" vì khóa học không phải mua
 * nhiều bản). Trả về { success, message }.
 */
export function addToCart(customerId, courseId) {
    if (isPurchased(customerId, courseId)) {
        return { success: false, message: "Bạn đã sở hữu khóa học này rồi." };
    }

    const cart = getCart(customerId);
    if (cart.includes(courseId)) {
        return { success: false, message: "Khóa học đã có trong giỏ hàng." };
    }

    cart.push(courseId);
    saveCart(customerId, cart);
    return { success: true };
}

export function removeFromCart(customerId, courseId) {
    const cart = getCart(customerId).filter((id) => id !== courseId);
    saveCart(customerId, cart);
}

export function clearCart(customerId) {
    saveCart(customerId, []);
}

/*
 * Lấy chi tiết các khóa học đang trong giỏ (kèm giá, tên...)
 * để hiển thị ở cart.html/checkout.html.
 */
export function getCartItems(customerId) {
    const cart = getCart(customerId);
    return cart
        .map((courseId) => courses.find((c) => c.id === courseId))
        .filter(Boolean); // phòng trường hợp khóa học đã bị Admin xóa
}

export function getCartTotal(customerId) {
    return getCartItems(customerId).reduce((sum, c) => sum + c.price, 0);
}

/* ===========================================================
   ĐƠN HÀNG
=========================================================== */

function getOrders() {
    const data = localStorage.getItem(ORDERS_KEY);
    return data ? JSON.parse(data) : [];
}

function saveOrders(orders) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

/*
 * Admin dùng hàm này để xem TẤT CẢ đơn hàng (admin/orders.html)
 */
export function getAllOrders() {
    return getOrders();
}

/*
 * checkout(customerId)
 * ---------------------------------------------------------------
 * Tạo 1 đơn hàng mới từ giỏ hàng hiện tại, đánh dấu "paid" ngay
 * (mô phỏng khách đã bấm "Tôi đã chuyển khoản"), rồi xóa giỏ hàng.
 * Trả về đơn hàng vừa tạo, hoặc null nếu giỏ hàng đang trống.
 */
export function checkout(customerId, customerName) {
    const items = getCartItems(customerId);
    if (items.length === 0) return null;

    const orders = getOrders();

    const newOrder = {
        id: orders.length === 0 ? 1 : Math.max(...orders.map((o) => o.id)) + 1,
        customerId,
        customerName,
        items: items.map((c) => ({ courseId: c.id, title: c.title, price: c.price })),
        total: items.reduce((sum, c) => sum + c.price, 0),
        status: "paid", // demo: coi như thanh toán thành công ngay — xem cảnh báo đầu file
        createdAt: new Date().toLocaleString("vi-VN")
    };

    orders.push(newOrder);
    saveOrders(orders);
    clearCart(customerId);

    return newOrder;
}

/* ===========================================================
   KIỂM TRA ĐÃ MUA (để mở khóa xem video)
=========================================================== */

/*
 * Danh sách courseId mà 1 khách hàng đã mua thành công (status "paid"),
 * gộp từ mọi đơn hàng của khách đó.
 */
export function getPurchasedCourseIds(customerId) {
    const orders = getOrders().filter(
        (o) => o.customerId === customerId && o.status === "paid"
    );

    const ids = new Set();
    orders.forEach((o) => o.items.forEach((item) => ids.add(item.courseId)));
    return [...ids];
}

export function isPurchased(customerId, courseId) {
    return getPurchasedCourseIds(customerId).includes(courseId);
}

/*
 * Danh sách chi tiết khóa học đã mua (dùng cho my-courses.html)
 */
export function getPurchasedCourses(customerId) {
    const ids = getPurchasedCourseIds(customerId);
    return courses.filter((c) => ids.includes(c.id));
}
