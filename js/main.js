import { courses as defaultCourses } from './data.js';
import { createProductCardHTML } from './components.js';
import { addToCart, updateCartBadge } from './shop-ui.js';

const STORAGE_KEY = 'ai_training_courses';

function mergeCourses(localCourses) {
  if (!Array.isArray(localCourses)) {
    return [...defaultCourses];
  }

  const courseMap = new Map();
  defaultCourses.forEach((course) => courseMap.set(course.id, { ...course }));
  localCourses.forEach((course) => {
    if (!course || typeof course.id !== 'number') return;
    courseMap.set(course.id, { ...course });
  });

  return [...courseMap.values()];
}

function loadCourses() {
  const storedData = localStorage.getItem(STORAGE_KEY);
  if (!storedData) {
    return defaultCourses;
  }

  try {
    const parsed = JSON.parse(storedData);
    return mergeCourses(parsed);
  } catch (error) {
    return defaultCourses;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const productContainer = document.getElementById('product-grid');
  const emptyState = document.getElementById('product-empty');
  const searchInput = document.getElementById('course-search');
  const sortSelect = document.getElementById('sort-select');
  const courses = loadCourses();

  /*
   * renderCourses(list)
   * ---------------------------------------------------------
   * Vẽ lại lưới khóa học từ 1 mảng courses cho trước.
   * Tách thành hàm riêng để vừa dùng lúc load trang, vừa dùng
   * lại mỗi khi người dùng gõ vào ô tìm kiếm.
   */
  function renderCourses(list) {
    if (!productContainer) return;

    if (list.length === 0) {
      productContainer.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    productContainer.innerHTML = list.map(course => createProductCardHTML(course)).join('');

    if (window.lucide) {
      window.lucide.createIcons();
    }
  }

  function applySort(list, sortKey) {
    if (!sortKey) return list;
    const copy = [...list];
    switch (sortKey) {
      case 'price_asc':
        return copy.sort((a,b) => a.price - b.price);
      case 'price_desc':
        return copy.sort((a,b) => b.price - a.price);
      case 'popularity_desc':
        return copy.sort((a,b) => (b.popularity || 0) - (a.popularity || 0));
      case 'popularity_asc':
        return copy.sort((a,b) => (a.popularity || 0) - (b.popularity || 0));
      default:
        return list;
    }
  }

  /*
   * filterCourses(keyword)
   * ---------------------------------------------------------
   * Tìm kiếm khóa học theo tên (title), mô tả (description) và
   * danh mục (category) — không phân biệt hoa/thường, so khớp
   * kiểu "includes" nên không cần gõ trùng khớp tuyệt đối.
   */
  function filterCourses(keyword) {
    const kw = keyword.trim().toLowerCase();

    if (kw === '') return courses;

    return courses.filter((course) => {
      return (
        course.title.toLowerCase().includes(kw) ||
        course.description.toLowerCase().includes(kw) ||
        course.category.toLowerCase().includes(kw)
      );
    });
  }

  if (productContainer) {
    renderCourses(courses);

    productContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.btn-add-cart');
      if (btn) {
        const courseId = btn.getAttribute('data-id');
        addToCart(courseId);
      }
    });
  }

  // Lọc lại danh sách mỗi khi người dùng gõ vào ô tìm kiếm.
  // Dùng sự kiện "input" (không phải "keyup") để bắt được cả
  // paste/xóa bằng chuột, gõ tới đâu lọc tới đó.
    if (searchInput) {
    const doFilterAndSort = () => {
      const filtered = filterCourses(searchInput.value);
      const sorted = sortSelect ? applySort(filtered, sortSelect.value) : filtered;
      renderCourses(sorted);
    };

    searchInput.addEventListener('input', doFilterAndSort);

    if (sortSelect) {
      sortSelect.addEventListener('change', doFilterAndSort);
    }
  }

  // Cập nhật số trên icon giỏ hàng theo đúng khách đang đăng nhập
  updateCartBadge();
});