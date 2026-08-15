/*****************************************************************
 * js/main.js — Logic trang chủ (index.html) & products.html
 *****************************************************************/

import { getCourses } from "./shop.js";
import { createProductCardHTML } from "./components.js";
import { addToCart, updateCartBadge } from "./shop.js";
import { renderAuthState } from "./customerAuth.js";

function renderCourses(list) {
  const grid = document.getElementById("product-grid");
  const empty = document.getElementById("product-empty");
  if (!grid) return;

  if (!list || list.length === 0) {
    grid.innerHTML = "";
    if (empty) empty.classList.remove("hidden");
    return;
  }

  if (empty) empty.classList.add("hidden");
  grid.innerHTML = list.map(createProductCardHTML).join("");

  // Gắn sự kiện Add to cart
  grid.querySelectorAll(".btn-add-cart").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const id = Number(btn.dataset.id);
      const result = addToCart(id);
      if (result.success) {
        btn.classList.add("bg-indigo-600", "text-white");
        setTimeout(() => btn.classList.remove("bg-indigo-600", "text-white"), 600);
      }
    });
  });

  // Refresh icons Lucide
  if (window.lucide) lucide.createIcons();
}

export function filterCourses(keyword = "") {
  const q = keyword.trim().toLowerCase();
  const all = getCourses();
  if (!q) return renderCourses(all);

  const filtered = all.filter(
    (c) =>
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      (c.category || "").toLowerCase().includes(q)
  );
  renderCourses(filtered);
}

function init() {
  renderAuthState();
  updateCartBadge();

  // Render khóa học
  filterCourses("");

  // Ô tìm kiếm
  const searchInput = document.getElementById("course-search");
  if (searchInput) {
    searchInput.addEventListener("input", () => filterCourses(searchInput.value));
  }

  // Mobile menu
  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => mobileMenu.classList.toggle("hidden"));
  }

  if (window.lucide) lucide.createIcons();
}

document.addEventListener("DOMContentLoaded", init);
