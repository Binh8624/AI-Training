/*****************************************************************
 * order.js
 * ---------------------------------------------------------------
 * Trang admin/orders.html — Admin/Staff xem toàn bộ đơn hàng đã
 * đặt trên website (nguồn dữ liệu: js/shop.js, được ghi lúc
 * khách hàng bấm "Tôi đã chuyển khoản" ở checkout.html).
 *
 * Đây là trang CHỈ ĐỌC (read-only) — quản trị viên xem lịch sử
 * bán hàng, không sửa/xóa đơn hàng ở bản demo này để tránh làm
 * sai lệch số liệu doanh thu.
 *****************************************************************/

import { getAllOrders } from "../../js/shop.js";

const orderTableBody = document.getElementById("orderTableBody");
const txtSearch = document.getElementById("txtSearch");

function formatPrice(amount) {
    return new Intl.NumberFormat("vi-VN").format(amount) + " đ";
}

function statusBadge(status) {
    return status === "paid"
        ? `<span class="badge bg-success">Đã thanh toán</span>`
        : `<span class="badge bg-warning">Chờ xử lý</span>`;
}

function renderRow(order) {
    const courseTitles = order.items.map((i) => i.title).join(", ");

    return `
    <tr>
        <td>#${order.id}</td>
        <td>${order.customerName}</td>
        <td class="small">${courseTitles}</td>
        <td>${formatPrice(order.total)}</td>
        <td>${statusBadge(order.status)}</td>
        <td class="small">${order.createdAt}</td>
    </tr>
    `;
}

function renderOrders(list) {
    if (list.length === 0) {
        orderTableBody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center text-muted py-4">
                Chưa có đơn hàng nào.
            </td>
        </tr>
        `;
        return;
    }

    // Đơn mới nhất lên trước
    orderTableBody.innerHTML = [...list].reverse().map(renderRow).join("");
}

function renderStats(orders) {
    const paidOrders = orders.filter((o) => o.status === "paid");
    const revenue = paidOrders.reduce((sum, o) => sum + o.total, 0);
    const coursesSold = paidOrders.reduce((sum, o) => sum + o.items.length, 0);

    document.getElementById("statOrderCount").textContent = orders.length;
    document.getElementById("statRevenue").textContent = formatPrice(revenue);
    document.getElementById("statCoursesSold").textContent = coursesSold;
}

function refresh() {
    const orders = getAllOrders();
    renderStats(orders);

    const keyword = txtSearch.value.toLowerCase().trim();
    const filtered = keyword === ""
        ? orders
        : orders.filter((o) => o.customerName.toLowerCase().includes(keyword));

    renderOrders(filtered);
}

txtSearch.addEventListener("keyup", refresh);

refresh();
