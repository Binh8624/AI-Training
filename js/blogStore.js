/*****************************************************************
 * blogStore.js
 * ---------------------------------------------------------------
 * Nơi DUY NHẤT đọc/ghi dữ liệu Blog, dùng chung cho:
 *   - admin/js/blog.js         (trang quản trị /admin/blogs.html)
 *   - blog.html, blog-detail.html   (trang public)
 *   - blog-editor.html         (khách hàng/người dùng tự viết blog)
 *
 * QUAN TRỌNG: tất cả cùng dùng 1 STORAGE_KEY "ai_training_blogs"
 * trong LocalStorage — giống cách blogComments.js đã làm cho bình
 * luận. Trước đây blog.html/blog-detail.html đọc thẳng mảng tĩnh
 * `blogs` trong js/data.js nên KHÔNG thấy được blog Admin vừa
 * thêm (Admin lưu ở LocalStorage riêng, trang public không đọc
 * lại) — module này sửa triệt để lỗi đó.
 *
 * Quy tắc DUYỆT bài (giống bình luận):
 *   - Blog do ADMIN đăng   -> status "approved" ngay (hiện công khai luôn)
 *   - Blog do KHÁCH HÀNG đăng -> status "pending" (chờ Admin duyệt
 *     ở admin/blogs.html mới hiển thị công khai). Khách vẫn thấy
 *     được bài "chờ duyệt" của chính mình ở trang Blog của tôi.
 *****************************************************************/

import { blogs as seedBlogs } from "./data.js";

const STORAGE_KEY = "ai_training_blogs";

function loadBlogs() {
    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) {
        // Chưa có gì trong LocalStorage -> dùng dữ liệu mẫu ban đầu
        // Dữ liệu mẫu coi như của Admin nên luôn "approved".
        const seeded = seedBlogs.map((b) => ({
            ...b,
            source: b.source || "admin",
            status: b.status || "approved"
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
    }

    try {
        const parsed = JSON.parse(data);
        // Phòng hờ dữ liệu cũ chưa có field source/status
        return parsed.map((b) => ({
            source: "admin",
            status: "approved",
            ...b
        }));
    } catch {
        return [...seedBlogs];
    }
}

function saveBlogs(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/*
 * Lấy TOÀN BỘ blog (dùng cho trang Admin quản lý).
 */
export function getAllBlogs() {
    return loadBlogs();
}

/*
 * Lấy các blog ĐÃ DUYỆT để hiển thị công khai, mới nhất lên trước.
 */
export function getPublicBlogs() {
    return loadBlogs()
        .filter((b) => b.status === "approved")
        .reverse();
}

/*
 * Lấy các blog do 1 khách hàng cụ thể đã viết (mọi trạng thái),
 * dùng cho trang "Blog của tôi".
 */
export function getBlogsByAuthor(authorId) {
    return loadBlogs()
        .filter((b) => b.authorId === authorId)
        .reverse();
}

/*
 * Lấy 1 blog theo id. Trả về undefined nếu không có.
 */
export function getBlogById(id) {
    return loadBlogs().find((b) => b.id == id);
}

/*
 * Tìm kiếm theo tiêu đề hoặc tác giả trong 1 danh sách cho trước
 * (dùng lại cho cả ô tìm kiếm public lẫn admin).
 */
export function searchBlogs(list, keyword) {
    const kw = (keyword || "").toLowerCase().trim();
    if (!kw) return list;
    return list.filter(
        (b) =>
            b.title.toLowerCase().includes(kw) ||
            b.author.toLowerCase().includes(kw)
    );
}

/*
 * addBlog({ title, author, authorId, image, content }, { isAdmin })
 * ---------------------------------------------------------------
 * - isAdmin = true  -> status "approved" ngay (Admin đăng)
 * - isAdmin = false -> status "pending" (khách hàng đăng, chờ duyệt)
 */
export function addBlog({ title, author, authorId = null, image, content }, { isAdmin = false } = {}) {
    const all = loadBlogs();

    const newBlog = {
        id: all.length === 0 ? 1 : Math.max(...all.map((b) => b.id)) + 1,
        title: title.trim(),
        author: author.trim(),
        authorId,
        image: image.trim(),
        content: content.trim(),
        createdAt: new Date().toLocaleDateString("vi-VN"),
        source: isAdmin ? "admin" : "customer",
        status: isAdmin ? "approved" : "pending"
    };

    all.push(newBlog);
    saveBlogs(all);

    return newBlog;
}

/*
 * updateBlog(id, { title, author, image, content })
 * Admin sửa nội dung blog (giữ nguyên status/source hiện có).
 */
export function updateBlog(id, { title, author, image, content }) {
    const all = loadBlogs();
    const blog = all.find((b) => b.id == id);
    if (!blog) return null;

    blog.title = title.trim();
    blog.author = author.trim();
    blog.image = image.trim();
    blog.content = content.trim();

    saveBlogs(all);
    return blog;
}

/*
 * setBlogStatus(id, status) -> "approved" | "pending"
 * Admin duyệt hoặc thu hồi duyệt 1 bài của khách hàng.
 */
export function setBlogStatus(id, status) {
    const all = loadBlogs();
    const blog = all.find((b) => b.id == id);
    if (!blog) return null;

    blog.status = status;
    saveBlogs(all);
    return blog;
}

/*
 * deleteBlog(id)
 */
export function deleteBlog(id) {
    const all = loadBlogs();
    const index = all.findIndex((b) => b.id == id);
    if (index === -1) return false;

    all.splice(index, 1);
    saveBlogs(all);
    return true;
}
