/*****************************************************************
 * blogComments.js
 * ---------------------------------------------------------------
 * Đọc/ghi bình luận Blog cho TRANG PUBLIC (blog-detail.html).
 *
 * QUAN TRỌNG: dùng chung STORAGE_KEY "ai_training_comments" với
 * admin/js/comment.js, để 2 phía luôn thấy cùng 1 dữ liệu:
 *   - Khách gửi bình luận ở đây  -> lưu status "pending"
 *     -> xuất hiện trong hàng chờ duyệt ở admin/comments.html
 *   - Admin bấm "Duyệt" ở admin/comments.html -> status "approved"
 *     -> bình luận đó mới hiển thị công khai ở trang này
 *
 * Nếu 2 file dùng khác STORAGE_KEY, dữ liệu sẽ KHÔNG đồng bộ —
 * đây là lỗi hay gặp khi tách file, nên đặc biệt lưu ý khi sửa.
 *****************************************************************/

import { comments as seedComments } from "./data.js";

const STORAGE_KEY = "ai_training_comments";

function loadComments() {
    const data = localStorage.getItem(STORAGE_KEY);

    // Chưa có gì trong LocalStorage -> dùng dữ liệu mẫu ban đầu
    if (!data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seedComments));
        return [...seedComments];
    }

    try {
        return JSON.parse(data);
    } catch {
        return [...seedComments];
    }
}

function saveComments(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/*
 * Lấy các bình luận ĐÃ DUYỆT của 1 bài blog, mới nhất lên trước.
 */
export function getApprovedComments(blogId) {
    const all = loadComments();
    return all
        .filter((c) => c.blogId == blogId && c.status === "approved")
        .reverse();
}

/*
 * Đếm số bình luận đã duyệt của 1 bài blog (hiển thị "X bình luận")
 */
export function countApprovedComments(blogId) {
    return getApprovedComments(blogId).length;
}

/*
 * addComment({ blogId, blogTitle, author, content })
 * ---------------------------------------------------------------
 * Khách gửi bình luận mới. Luôn tạo với status "pending" —
 * PHẢI được Admin duyệt ở admin/comments.html mới public.
 */
export function addComment({ blogId, blogTitle, author, content }) {
    const all = loadComments();

    const newComment = {
        id: all.length === 0 ? 1 : Math.max(...all.map((c) => c.id)) + 1,
        blogId: Number(blogId),
        blogTitle,
        author,
        content: content.trim(),
        createdAt: new Date().toLocaleDateString("vi-VN"),
        // DEMO: "approved" để học viên thấy bình luận ngay sau khi gửi.
        // PRODUCTION: đổi thành "pending" và bắt buộc Admin duyệt ở admin/comments.html.
        status: "approved"
    };

    all.push(newComment);
    saveComments(all);

    return newComment;
}
