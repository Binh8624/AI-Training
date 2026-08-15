/*****************************************************************
 * admin/js/dashboard.js
 * ---------------------------------------------------------------
 * File này KHÔNG dùng ES module (import/export) vì dashboard.html
 * đang load bằng thẻ: <script src="js/dashboard.js"></script>
 * Nếu viết "import ..." sẽ lỗi: Cannot use import statement outside a module.
 *
 * Dữ liệu lấy từ LocalStorage (cùng key với các module admin khác).
 *****************************************************************/

(function () {
  const COURSES_KEY = "ai_training_courses";
  const BLOGS_KEY = "ai_training_blogs";
  const ORDERS_KEY = "ai_training_orders";
  const CUSTOMERS_KEY = "ai_training_customers";
  const COMMENTS_KEY = "ai_training_comments";

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : fallback;
    } catch {
      return fallback;
    }
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  document.addEventListener("DOMContentLoaded", function () {
    const courses = loadJSON(COURSES_KEY, []);
    const blogs = loadJSON(BLOGS_KEY, []);
    const orders = loadJSON(ORDERS_KEY, []);
    const customers = loadJSON(CUSTOMERS_KEY, []);
    const comments = loadJSON(COMMENTS_KEY, []);

    const revenue = orders
      .filter(function (o) { return o.status === "paid"; })
      .reduce(function (s, o) { return s + (o.total || 0); }, 0);

    // Chỉ ghi đè nếu HTML có sẵn các id này (không phá layout tĩnh)
    setText("stat-courses", courses.length || document.getElementById("stat-courses")?.textContent);
    setText("stat-blogs", blogs.length || document.getElementById("stat-blogs")?.textContent);
    setText("stat-orders", orders.length);
    setText("stat-customers", customers.length);
    setText(
      "stat-comments",
      comments.filter(function (c) { return c.status === "pending"; }).length
    );
    setText(
      "stat-revenue",
      new Intl.NumberFormat("vi-VN").format(revenue) + " đ"
    );

    const tbody = document.getElementById("recent-orders-body");
    if (tbody) {
      const recent = orders.slice().reverse().slice(0, 5);
      if (recent.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="4" class="text-center text-muted py-3">Chưa có đơn hàng</td></tr>';
      } else {
        tbody.innerHTML = recent
          .map(function (o) {
            return (
              "<tr>" +
              "<td>#" + o.id + "</td>" +
              "<td>" + (o.customerName || "—") + "</td>" +
              "<td>" + new Intl.NumberFormat("vi-VN").format(o.total || 0) + " đ</td>" +
              '<td><span class="badge bg-success">' + o.status + "</span></td>" +
              "</tr>"
            );
          })
          .join("");
      }
    }

    // Khóa học phổ biến — dùng ĐÚNG ảnh + title từ ai_training_courses (đồng bộ Admin & public)
    const popularBox = document.getElementById("popular-courses");
    if (popularBox) {
      const selling = courses.filter(function (c) {
        return c && c.status !== "hidden" && c.status !== "inactive";
      });
      const list = (selling.length ? selling : courses).slice(0, 4);
      if (list.length === 0) {
        popularBox.innerHTML =
          '<div class="text-muted small py-2">Chưa có khóa học</div>';
      } else {
        popularBox.innerHTML = list
          .map(function (c) {
            const img =
              c.image ||
              "https://placehold.co/80x60?text=Course";
            const title = c.title || "Khóa học";
            const students =
              typeof c.students === "number"
                ? c.students
                : Math.floor(80 + (Number(c.id) || 1) * 37);
            return (
              '<div class="course-item">' +
              '<img src="' +
              img +
              '" alt="' +
              title.replace(/"/g, "&quot;") +
              '">' +
              "<div>" +
              "<strong>" +
              title +
              "</strong>" +
              "<small>" +
              students +
              " học viên</small>" +
              "</div>" +
              "</div>"
            );
          })
          .join("");
      }
    }
  });
})();
