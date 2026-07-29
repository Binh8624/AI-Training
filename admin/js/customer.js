/*****************************************************************
 * customer.js
 * ---------------------------------------------------------------
 * Trang admin/customers.html — Admin/Staff xem & quản lý tài
 * khoản KHÁCH HÀNG (học viên) của website.
 *
 * QUAN TRỌNG: file này import getCustomers/saveCustomers từ
 * js/customerAuth.js (dùng CHUNG 1 nguồn dữ liệu LocalStorage
 * với trang đăng ký/đăng nhập công khai) — không tạo danh sách
 * riêng, để Admin luôn thấy đúng danh sách khách hàng thật.
 *
 * Trang này KHÔNG có nút "Thêm khách hàng" — khách hàng chỉ tự
 * tạo tài khoản qua register.html. Admin chỉ có quyền: xem,
 * khóa/mở khóa (không cho đăng nhập), và xóa tài khoản.
 *
 * ⚠️ Dù Admin sửa gì ở đây, khách hàng vẫn KHÔNG BAO GIỜ được
 * cấp quyền vào /admin — đó là 2 khái niệm tách biệt hoàn toàn
 * (xem admin/js/auth.js và database/README.md).
 *****************************************************************/

import { getCustomers, saveCustomers } from "../../js/customerAuth.js";

const customerTableBody = document.getElementById("customerTableBody");
const txtSearch = document.getElementById("txtSearch");

/* ===========================================================
   RENDER
=========================================================== */

function statusBadge(status) {
    return status === "locked"
        ? `<span class="badge bg-danger">Đã khóa</span>`
        : `<span class="badge bg-success">Đang hoạt động</span>`;
}

function renderRow(customer) {
    // Dữ liệu cũ (đăng ký trước khi có field status) coi như "active"
    const status = customer.status || "active";

    return `
    <tr>
        <td>${customer.id}</td>
        <td>${customer.name}</td>
        <td>${customer.email}</td>
        <td>${statusBadge(status)}</td>
        <td>${customer.createdAt || "—"}</td>
        <td>
            <button class="btn btn-outline-secondary btn-sm btn-toggle" data-id="${customer.id}">
                ${status === "active" ? "Khóa" : "Mở khóa"}
            </button>
            <button class="btn btn-danger btn-sm btn-delete" data-id="${customer.id}">Xóa</button>
        </td>
    </tr>
    `;
}

function renderCustomers(list) {
    if (list.length === 0) {
        customerTableBody.innerHTML = `
        <tr>
            <td colspan="6" class="text-center text-muted py-4">
                Chưa có khách hàng nào đăng ký.
            </td>
        </tr>
        `;
        return;
    }

    customerTableBody.innerHTML = list.map(renderRow).join("");
}

function getFilteredList() {
    const keyword = txtSearch.value.toLowerCase().trim();
    const customers = getCustomers();

    if (keyword === "") return customers;

    return customers.filter(
        (c) =>
            c.name.toLowerCase().includes(keyword) ||
            c.email.toLowerCase().includes(keyword)
    );
}

function refresh() {
    renderCustomers(getFilteredList());
}

/* ===========================================================
   KHÓA / MỞ KHÓA / XÓA (Event Delegation)
=========================================================== */

customerTableBody.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.classList.contains("btn-toggle")) {
        toggleStatus(id);
    }

    if (button.classList.contains("btn-delete")) {
        deleteCustomer(id);
    }
});

function toggleStatus(id) {
    const customers = getCustomers();
    const customer = customers.find((c) => c.id === id);
    if (!customer) return;

    const current = customer.status || "active";
    customer.status = current === "active" ? "locked" : "active";

    saveCustomers(customers);
    refresh();
}

function deleteCustomer(id) {
    const customers = getCustomers();
    const index = customers.findIndex((c) => c.id === id);
    if (index === -1) return;

    const confirmDelete = confirm(
        "Bạn có chắc muốn xóa tài khoản khách hàng này? Hành động không thể hoàn tác."
    );
    if (!confirmDelete) return;

    customers.splice(index, 1);
    saveCustomers(customers);
    refresh();
}

/* ===========================================================
   TÌM KIẾM
=========================================================== */

txtSearch.addEventListener("keyup", refresh);

/* ===========================================================
   KHỞI TẠO
=========================================================== */

refresh();
