/*****************************************************************
 * blog.js
 * ---------------------------------------------------------------
 * Quản lý Blog ở trang Admin (admin/blogs.html)
 * - Hiển thị danh sách Blog (cả bài Admin đăng lẫn bài khách hàng
 *   gửi từ blog-editor.html)
 * - Thêm / Sửa / Xóa Blog
 * - Duyệt / Hủy duyệt bài viết của khách hàng (status "pending")
 * - Tìm kiếm theo tiêu đề / tác giả
 *
 * Toàn bộ đọc/ghi dữ liệu đi qua js/blogStore.js — CÙNG một
 * STORAGE_KEY với trang public (blog.html, blog-detail.html) và
 * trang blog-editor.html, để 3 nơi luôn thấy đúng 1 dữ liệu.
 *****************************************************************/

import {
    getAllBlogs,
    addBlog,
    updateBlog,
    deleteBlog as removeBlog,
    setBlogStatus,
    searchBlogs
} from "../../js/blogStore.js";

let editId = null;

const modal = new bootstrap.Modal(
    document.getElementById("blogModal")
);

const blogTableBody =
    document.getElementById("blogTableBody");

const txtTitle =
    document.getElementById("title");

const txtAuthor =
    document.getElementById("author");

const txtImage =
    document.getElementById("image");

const txtContent =
    document.getElementById("content");

const btnAdd =
    document.getElementById("btnAdd");

const btnSave =
    document.getElementById("btnSave");

document.addEventListener("DOMContentLoaded", () => {
    renderBlogs();
});

function statusBadge(blog) {
    if (blog.status === "pending") {
        return `<span class="badge bg-warning text-dark">Chờ duyệt</span>`;
    }
    return `<span class="badge bg-success">Đã duyệt</span>`;
}

function rowHTML(blog) {
    const approveBtn = blog.status === "pending"
        ? `<button class="btn btn-success btn-sm btn-approve" data-id="${blog.id}">Duyệt</button>`
        : "";

    return `
    <tr>
        <td>${blog.id}</td>
        <td><img src="${blog.image}" class="blog-image"></td>
        <td>${blog.title}</td>
        <td>
            ${blog.author}
            ${blog.source === "customer" ? '<div class="text-muted" style="font-size:11px">Khách hàng gửi</div>' : ""}
        </td>
        <td>${blog.createdAt}</td>
        <td>${statusBadge(blog)}</td>
        <td>
            ${approveBtn}
            <button class="btn btn-warning btn-sm btn-edit" data-id="${blog.id}">Sửa</button>
            <button class="btn btn-danger btn-sm btn-delete" data-id="${blog.id}">Xóa</button>
        </td>
    </tr>
    `;
}

function renderBlogs(list) {
    const data = list || getAllBlogs().slice().reverse();
    blogTableBody.innerHTML = data.map(rowHTML).join("");
}

btnAdd.addEventListener("click", () => {
    clearForm();
    editId = null;
    modal.show();
});

function clearForm() {
    txtTitle.value = "";
    txtAuthor.value = "";
    txtImage.value = "";
    txtContent.value = "";
}

function findBlogById(id) {
    return getAllBlogs().find(blog => blog.id == id);
}

btnSave.addEventListener("click", () => {
    saveBlog();
});

function saveBlog() {
    const title = txtTitle.value.trim();
    const author = txtAuthor.value.trim();
    const image = txtImage.value.trim();
    const content = txtContent.value.trim();

    if (title === "") {
        alert("Vui lòng nhập tiêu đề.");
        txtTitle.focus();
        return;
    }
    if (author === "") {
        alert("Vui lòng nhập tác giả.");
        txtAuthor.focus();
        return;
    }
    if (image === "") {
        alert("Vui lòng nhập link ảnh.");
        txtImage.focus();
        return;
    }
    if (content === "") {
        alert("Vui lòng nhập nội dung.");
        txtContent.focus();
        return;
    }

    if (editId === null) {
        addBlog({ title, author, image, content }, { isAdmin: true });
        alert("Thêm Blog thành công!");
    } else {
        updateBlog(editId, { title, author, image, content });
        alert("Cập nhật Blog thành công!");
    }

    modal.hide();
    clearForm();
    renderBlogs();
    editId = null;
}

blogTableBody.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.classList.contains("btn-edit")) {
        openEditModal(id);
    }
    if (button.classList.contains("btn-delete")) {
        deleteBlog(id);
    }
    if (button.classList.contains("btn-approve")) {
        approveBlog(id);
    }
});

function openEditModal(id) {
    const blog = findBlogById(id);
    if (!blog) return;

    editId = id;

    txtTitle.value = blog.title;
    txtAuthor.value = blog.author;
    txtImage.value = blog.image;
    txtContent.value = blog.content;

    modal.show();
}

function deleteBlog(id) {
    const confirmDelete = confirm("Bạn có chắc muốn xóa Blog này?");
    if (!confirmDelete) return;

    removeBlog(id);
    renderBlogs();
}

function approveBlog(id) {
    setBlogStatus(id, "approved");
    renderBlogs();
}

const txtSearch = document.getElementById("txtSearch");

txtSearch.addEventListener("keyup", () => {
    searchBlog();
});

function searchBlog() {
    const keyword = txtSearch.value;
    const all = getAllBlogs().slice().reverse();
    const filtered = searchBlogs(all, keyword);
    renderBlogs(filtered);
}

const txtImageInput = document.getElementById("image");
const imgPreview = document.getElementById("imgPreview");

if (imgPreview) {
    txtImageInput.addEventListener("keyup", () => {
        imgPreview.src = txtImageInput.value;
    });
}
