/*****************************************************************
 * course.js
 * ---------------------------------------------------------------
 * Quản lý khóa học: Thêm / Sửa / Xóa / Tìm kiếm + LocalStorage
 *****************************************************************/

import { courses as defaultCourses } from "../../js/data.js";

/*****************************************************************
 * ĐỒNG BỘ VỚI js/shop.js (public)
 * ---------------------------------------------------------------
 * Key LocalStorage: "ai_training_courses"
 * Sau lần seed đầu: LS là nguồn DUY NHẤT.
 * Không merge seed mỗi lần load (tránh khóa đã xóa hiện lại trên web).
 *****************************************************************/
const STORAGE_KEY = "ai_training_courses";
const COURSES_DATA_VERSION = "2026-08-12-v2";
const COURSES_VERSION_KEY = "ai_training_courses_version";
const courses = [];

const DEFAULT_VIDEOS = [
    { title: "Bài 1 – Giới thiệu khóa học", youtubeId: "zjm6r2KNRyk", duration: "12:00" },
    { title: "Bài 2 – Nội dung chính", youtubeId: "jC4vQYHZLtE", duration: "18:00" },
    { title: "Bài 3 – Thực hành", youtubeId: "LCEmiRjPEtQ", duration: "15:00" }
];

function normalizeCourse(c) {
    if (!c || c.id == null) return null;
    const id = Number(c.id);
    if (Number.isNaN(id)) return null;
    const seed = defaultCourses.find((s) => Number(s.id) === id);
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

let editId = null;

const modal = new bootstrap.Modal(document.getElementById("courseModal"));
const courseTableBody = document.getElementById("courseTableBody");

const txtTitle = document.getElementById("title");
const txtPrice = document.getElementById("price");
const txtCategory = document.getElementById("category");
const txtImage = document.getElementById("image");
const txtDescription = document.getElementById("description");
const txtStatus = document.getElementById("status");
const txtLevel = document.getElementById("level");
const txtLessons = document.getElementById("lessons");
const txtDuration = document.getElementById("duration");
const imgPreview = document.getElementById("imgPreview");

const btnAdd = document.getElementById("btnAdd");
const btnSave = document.getElementById("btnSave");
const txtSearch = document.getElementById("txtSearch");

/* ===========================================================
   LOCAL STORAGE — single source of truth
=========================================================== */

function saveToLocalStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

function loadFromLocalStorage() {
    const ver = localStorage.getItem(COURSES_VERSION_KEY);
    // Đổi version seed → nạp lại 4 khóa phổ biến + Claude từ data.js
    if (ver !== COURSES_DATA_VERSION) {
        courses.length = 0;
        courses.push(...defaultCourses.map(normalizeCourse).filter(Boolean));
        saveToLocalStorage();
        localStorage.setItem(COURSES_VERSION_KEY, COURSES_DATA_VERSION);
        return;
    }

    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) {
        courses.length = 0;
        courses.push(...defaultCourses.map(normalizeCourse).filter(Boolean));
        saveToLocalStorage();
        localStorage.setItem(COURSES_VERSION_KEY, COURSES_DATA_VERSION);
        return;
    }

    try {
        const localCourses = JSON.parse(data);
        if (!Array.isArray(localCourses) || localCourses.length === 0) {
            courses.length = 0;
            courses.push(...defaultCourses.map(normalizeCourse).filter(Boolean));
            saveToLocalStorage();
            return;
        }
        courses.length = 0;
        courses.push(...localCourses.map(normalizeCourse).filter(Boolean));
    } catch (error) {
        courses.length = 0;
        courses.push(...defaultCourses.map(normalizeCourse).filter(Boolean));
        saveToLocalStorage();
    }
}

/* ===========================================================
   FORMAT GIÁ
=========================================================== */

function formatPrice(price) {
    return price.toLocaleString("vi-VN") + " đ";
}

/* ===========================================================
   RENDER
=========================================================== */

function renderRow(course) {
    const st = course.status || "active";
    const isSelling = st === "active";
    const badge =
        isSelling ? '<span class="badge bg-success">Đang bán</span>'
        : st === "hidden" || st === "inactive" ? '<span class="badge bg-secondary">Ẩn</span>'
        : `<span class="badge bg-info">${st}</span>`;
    const toggleLabel = isSelling ? "Ẩn bán" : "Bật bán";
    const toggleClass = isSelling ? "btn-outline-secondary" : "btn-outline-success";
    return `
    <tr>
        <td>${course.id}</td>
        <td><img src="${course.image}" class="blog-image" alt=""></td>
        <td>
            <div class="fw-semibold">${course.title}</div>
            <div class="small text-muted">${course.lessons || 0} bài · ${course.level || ""}</div>
        </td>
        <td>${formatPrice(course.price)}</td>
        <td>${course.category}</td>
        <td>${badge}</td>
        <td>
            <button class="btn ${toggleClass} btn-sm btn-toggle-status" data-id="${course.id}" title="Bật/tắt bán trên trang công khai">${toggleLabel}</button>
            <button class="btn btn-warning btn-sm btn-edit" data-id="${course.id}">Sửa</button>
            <button class="btn btn-danger btn-sm btn-delete" data-id="${course.id}">Xóa</button>
        </td>
    </tr>
    `;
}

function renderCourses(list = courses) {
    courseTableBody.innerHTML = "";
    list.forEach((course) => {
        courseTableBody.innerHTML += renderRow(course);
    });
}

/* ===========================================================
   HELPERS
=========================================================== */

function findCourseById(id) {
    return courses.find((c) => c.id == id);
}

function generateId() {
    if (courses.length === 0) return 1;
    return Math.max(...courses.map((c) => c.id)) + 1;
}

function clearForm() {
    txtTitle.value = "";
    txtPrice.value = "";
    txtCategory.value = "";
    txtImage.value = "";
    txtDescription.value = "";
    if (txtStatus) txtStatus.value = "active";
    if (txtLevel) txtLevel.value = "Cơ bản";
    if (txtLessons) txtLessons.value = "3";
    if (txtDuration) txtDuration.value = "";
    imgPreview.src = "https://placehold.co/900x400?text=Preview";
}

/* ===========================================================
   THÊM
=========================================================== */

btnAdd.addEventListener("click", () => {
    clearForm();
    editId = null;
    modal.show();
});

/* ===========================================================
   LƯU (THÊM / SỬA)
=========================================================== */

btnSave.addEventListener("click", () => {
    const title = txtTitle.value.trim();
    const price = Number(txtPrice.value);
    const category = txtCategory.value.trim();
    const image = txtImage.value.trim();
    const description = txtDescription.value.trim();
    const status = (txtStatus && txtStatus.value === "hidden") ? "hidden" : "active";
    const level = (txtLevel && txtLevel.value) ? txtLevel.value : "Cơ bản";
    const lessons = Math.max(1, Number(txtLessons && txtLessons.value) || 3);
    const duration = (txtDuration && txtDuration.value.trim()) || "";

    if (title === "") {
        alert("Vui lòng nhập tên khóa học.");
        txtTitle.focus();
        return;
    }

    if (!price || price <= 0) {
        alert("Vui lòng nhập giá hợp lệ.");
        txtPrice.focus();
        return;
    }

    if (category === "") {
        alert("Vui lòng nhập danh mục.");
        txtCategory.focus();
        return;
    }

    if (image === "") {
        alert("Vui lòng nhập link ảnh.");
        txtImage.focus();
        return;
    }

    if (editId === null) {
        // Thêm mới — đủ field để public + video hoạt động ngay, đồng bộ status bán
        courses.push({
            id: generateId(),
            title,
            price,
            category,
            image,
            description,
            lessons,
            duration,
            level,
            status,
            videos: [...DEFAULT_VIDEOS]
        });
        alert(status === "active" ? "Thêm khóa học thành công (đang bán)!" : "Thêm khóa học thành công (đã ẩn)!");
    } else {
        const course = findCourseById(editId);
        if (course) {
            course.title = title;
            course.price = price;
            course.category = category;
            course.image = image;
            course.description = description;
            course.status = status;          // đồng bộ trạng thái bán với trang public
            course.level = level;
            course.lessons = lessons;
            course.duration = duration;
            if (!course.videos || !course.videos.length) course.videos = [...DEFAULT_VIDEOS];
        }
        alert("Cập nhật khóa học thành công!");
    }

    modal.hide();
    clearForm();
    saveToLocalStorage();
    renderCourses();
    editId = null;
});

/* ===========================================================
   SỬA / XÓA (Event Delegation)
=========================================================== */

courseTableBody.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;

    const id = Number(button.dataset.id);

    if (button.classList.contains("btn-edit")) {
        openEditModal(id);
    }

    if (button.classList.contains("btn-delete")) {
        deleteCourse(id);
    }

    if (button.classList.contains("btn-toggle-status")) {
        toggleCourseStatus(id);
    }
});

/** Bật/tắt trạng thái bán → đồng bộ ngay với trang public (getCourses) */
function toggleCourseStatus(id) {
    const course = findCourseById(id);
    if (!course) return;
    const next = (course.status === "active") ? "hidden" : "active";
    course.status = next;
    saveToLocalStorage();
    renderCourses();
}

function openEditModal(id) {
    const course = findCourseById(id);
    if (!course) return;

    editId = id;

    txtTitle.value = course.title;
    txtPrice.value = course.price;
    txtCategory.value = course.category;
    txtImage.value = course.image;
    txtDescription.value = course.description || "";
    if (txtStatus) txtStatus.value = (course.status === "hidden" || course.status === "inactive") ? "hidden" : "active";
    if (txtLevel) txtLevel.value = course.level || "Cơ bản";
    if (txtLessons) txtLessons.value = course.lessons || 3;
    if (txtDuration) txtDuration.value = course.duration || "";
    imgPreview.src = course.image;

    modal.show();
}

function deleteCourse(id) {
    const index = courses.findIndex((c) => c.id == id);
    if (index === -1) return;

    const confirmDelete = confirm("Bạn có chắc muốn xóa khóa học này?");
    if (!confirmDelete) return;

    courses.splice(index, 1);
    saveToLocalStorage();
    renderCourses();
}

/* ===========================================================
   XEM TRƯỚC ẢNH
=========================================================== */

txtImage.addEventListener("keyup", () => {
    imgPreview.src = txtImage.value;
});

/* ===========================================================
   TÌM KIẾM
=========================================================== */

txtSearch.addEventListener("keyup", () => {
    const keyword = txtSearch.value.toLowerCase().trim();

    const filtered = courses.filter((c) =>
        c.title.toLowerCase().includes(keyword)
    );

    renderCourses(filtered);
});

/* ===========================================================
   KHỞI TẠO
=========================================================== */

loadFromLocalStorage();
renderCourses();
