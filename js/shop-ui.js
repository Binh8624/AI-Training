/*****************************************************************
 * shop-ui.js
 * ---------------------------------------------------------------
 * Lớp "tiện ích UI" mỏng bọc quanh shop.js, dùng chung ở mọi
 * trang public (index.html, product-detail.html, cart.html...)
 * để không phải lặp lại cùng 1 đoạn kiểm tra đăng nhập + cập
 * nhật số trên icon giỏ hàng ở nhiều nơi.
 *****************************************************************/

import { getCurrentCustomer } from "./customerAuth.js";
import * as shop from "./shop.js";

/*
 * addToCart(courseId)
 * ---------------------------------------------------------------
 * Wrapper của shop.addToCart(): tự kiểm tra đăng nhập trước.
 * - Chưa đăng nhập -> hỏi có muốn qua trang đăng nhập không
 * - Đã đăng nhập -> thêm vào giỏ, báo kết quả, cập nhật badge
 */
export function addToCart(courseId) {
    const customer = getCurrentCustomer();

    if (!customer) {
        const goLogin = confirm("Bạn cần đăng nhập để mua khóa học. Đến trang đăng nhập ngay?");
        if (goLogin) window.location.href = "login.html";
        return;
    }

    const result = shop.addToCart(customer.id, Number(courseId));

    if (!result.success) {
        alert(result.message);
        return;
    }

    alert("Đã thêm vào giỏ hàng!");
    updateCartBadge();
}

/*
 * updateCartBadge()
 * ---------------------------------------------------------------
 * Cập nhật số hiển thị trên icon giỏ hàng (chấm đỏ ở góc) theo
 * đúng số khóa học đang có trong giỏ của khách đang đăng nhập.
 * Gọi hàm này ở CUỐI mỗi trang có icon giỏ hàng trên nav.
 */
export function updateCartBadge() {
    const badge = document.querySelector("[data-cart-badge]");
    if (!badge) return;

    const customer = getCurrentCustomer();
    const count = customer ? shop.getCart(customer.id).length : 0;

    badge.textContent = count;
    badge.classList.toggle("hidden", count === 0);
}
