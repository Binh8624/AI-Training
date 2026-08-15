/*****************************************************************
 * js/data.js — Dữ liệu mẫu (seed) cho toàn bộ Frontend
 * ---------------------------------------------------------------
 * Map 1-1 với database/schema.sql:
 *   users      → staff_accounts
 *   customers  → customers (được quản lý riêng ở customerAuth.js)
 *   courses    → courses
 *   blogs      → blogs
 *   comments   → comments
 *****************************************************************/

/** Tài khoản Admin/Staff (map staff_accounts) */
export const users = [
  {
    id: 1,
    name: "Bắc Admin",
    email: "superadmin@aitraining.com",
    password: "Super@1234",
    role: "Admin",
    status: "active",
    createdAt: "2026-01-10"
  },
  {
    id: 2,
    name: "Đình Huy",
    email: "staffuser@aitraining.com",
    password: "Staff@1234",
    role: "Staff",
    status: "active",
    createdAt: "2026-02-15"
  },
  {
    id: 3,
    name: "Nguyễn Thị Mai",
    email: "mai.staff@aitraining.com",
    password: "Staff@1234",
    role: "Staff",
    status: "active",
    createdAt: "2026-03-20"
  },
  {
    id: 4,
    name: "Trần Văn Long",
    email: "long.staff@aitraining.com",
    password: "Staff@1234",
    role: "Staff",
    status: "locked",
    createdAt: "2026-04-05"
  }
];

/** Khóa học mẫu (map courses) — đồng bộ với Dashboard "Khóa học phổ biến" */
export const courses = [
  {
    id: 1,
    title: "Python",
    description: "Từ cơ bản đến nâng cao: cú pháp Python, OOP, xử lý dữ liệu, và ứng dụng thực tế trong lập trình.",
    price: 599000,
    category: "Lập trình",
    image: "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=600&h=400&fit=crop",
    lessons: 4,
    duration: "12 giờ",
    level: "Cơ bản - Nâng cao",
    status: "active",
    students: 420,
    videos: [
      { title: "Giới thiệu Python & cài đặt môi trường", youtubeId: "rfscVS0vtbw", duration: "20:00" },
      { title: "Biến, kiểu dữ liệu và cấu trúc điều khiển", youtubeId: "kqtD5dpn9C8", duration: "25:30" },
      { title: "Hàm, module và lập trình hướng đối tượng", youtubeId: "HGOBQOzk4Jg", duration: "30:00" },
      { title: "Thực hành dự án Python nhỏ", youtubeId: "8DvywoWv6fI", duration: "22:15" }
    ]
  },
  {
    id: 2,
    title: "Web Fullstack",
    description: "Xây dựng website fullstack: HTML/CSS/JS phía frontend, API và database phía backend, deploy lên production.",
    price: 1299000,
    category: "Lập trình",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&h=400&fit=crop",
    lessons: 5,
    duration: "20 giờ",
    level: "Trung cấp",
    status: "active",
    students: 368,
    videos: [
      { title: "HTML, CSS & Responsive Layout", youtubeId: "mU6anWqZJcc", duration: "28:00" },
      { title: "JavaScript hiện đại (ES6+)", youtubeId: "PkZNo7MFNFg", duration: "32:00" },
      { title: "Backend API với Node.js", youtubeId: "Oe421EPtiZQ", duration: "35:00" },
      { title: "Kết nối Database & Authentication", youtubeId: "fgdpvwEWJ9M", duration: "24:00" },
      { title: "Deploy fullstack lên cloud", youtubeId: "GJV3g9cT9eE", duration: "18:00" }
    ]
  },
  {
    id: 3,
    title: "Python Game",
    description: "Làm game với Python: Pygame, xử lý input, animation, collision và hoàn thiện một mini-game chơi được.",
    price: 799000,
    category: "Lập trình Game",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&h=400&fit=crop",
    lessons: 4,
    duration: "10 giờ",
    level: "Trung cấp",
    status: "active",
    students: 276,
    videos: [
      { title: "Giới thiệu Pygame & cửa sổ game", youtubeId: "ffc2LdQfH3I", duration: "18:00" },
      { title: "Sprite, animation và điều khiển nhân vật", youtubeId: "Q-__8diFd5U", duration: "26:00" },
      { title: "Va chạm, điểm số và âm thanh", youtubeId: "Z1R5nL1Z1Zg", duration: "22:00" },
      { title: "Hoàn thiện mini-game và đóng gói", youtubeId: "zfnV4H8cW0o", duration: "20:00" }
    ]
  },
  {
    id: 4,
    title: "Logic Math",
    description: "Rèn tư duy logic và toán ứng dụng cho lập trình: mệnh đề, tập hợp, tổ hợp, thuật toán cơ bản.",
    price: 449000,
    category: "Toán tư duy",
    image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600&h=400&fit=crop",
    lessons: 3,
    duration: "8 giờ",
    level: "Cơ bản",
    status: "active",
    students: 198,
    videos: [
      { title: "Logic mệnh đề và bảng chân lý", youtubeId: "g2N0ZZ_WnA0", duration: "16:00" },
      { title: "Tập hợp, quan hệ và ánh xạ", youtubeId: "hV4j1dF9y3E", duration: "19:00" },
      { title: "Tổ hợp, xác suất và ứng dụng code", youtubeId: "3BQ-2eYjZ0A", duration: "21:00" }
    ]
  },
  {
    id: 5,
    title: "Claude AI Cơ bản – Làm chủ Prompt",
    description: "Học cách viết prompt hiệu quả với Claude, tự động hóa công việc văn phòng và nghiên cứu.",
    price: 499000,
    category: "Claude AI",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&h=400&fit=crop",
    lessons: 4,
    duration: "4 giờ",
    level: "Cơ bản",
    status: "active",
    students: 150,
    videos: [
      { title: "Giới thiệu Claude AI & Anthropic", youtubeId: "zjm6r2KNRyk", duration: "12:30" },
      { title: "Cách viết Prompt hiệu quả", youtubeId: "jC4vQYHZLtE", duration: "18:45" },
      { title: "Thực hành Prompt với ví dụ thực tế", youtubeId: "LCEmiRjPEtQ", duration: "22:10" },
      { title: "Tự động hóa công việc văn phòng", youtubeId: "STkK76xWzlM", duration: "15:20" }
    ]
  },
  {
    id: 6,
    title: "Prompt Engineering nâng cao",
    description: "Kỹ thuật prompt chain, few-shot, role-play và tối ưu chi phí token khi làm việc với LLM.",
    price: 599000,
    category: "Prompt",
    image: "https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=600&h=400&fit=crop",
    lessons: 3,
    duration: "5 giờ",
    level: "Nâng cao",
    status: "active",
    students: 120,
    videos: [
      { title: "Chain-of-Thought Prompting", youtubeId: "STkK76xWzlM", duration: "16:40" },
      { title: "Few-shot & Role-play", youtubeId: "jC4vQYHZLtE", duration: "19:25" },
      { title: "Tối ưu token & chi phí", youtubeId: "LCEmiRjPEtQ", duration: "13:50" }
    ]
  }
];

/** Bài viết Blog mẫu (map blogs) */
export const blogs = [
  {
    id: 1,
    title: "5 cách dùng Claude để tăng năng suất làm việc",
    excerpt: "Khám phá những mẹo thực tế giúp bạn tiết kiệm hàng giờ mỗi ngày nhờ Claude AI.",
    content: `<p>Claude AI đang trở thành trợ lý đắc lực cho nhiều chuyên gia. Dưới đây là 5 cách thực tế:</p>
<ol>
<li><strong>Tóm tắt tài liệu dài:</strong> Dán PDF hoặc link, yêu cầu Claude tóm tắt theo bullet points.</li>
<li><strong>Viết email chuyên nghiệp:</strong> Cung cấp ý chính, Claude soạn bản nháp lịch sự và rõ ràng.</li>
<li><strong>Brainstorm ý tưởng:</strong> Dùng role-play để Claude đóng vai chuyên gia marketing, product…</li>
<li><strong>Review code:</strong> Paste đoạn code, nhờ Claude tìm bug và đề xuất cải tiến.</li>
<li><strong>Lên kế hoạch dự án:</strong> Mô tả mục tiêu, Claude giúp chia milestone và checklist.</li>
</ol>
<p>Hãy thử ngay hôm nay để cảm nhận sự khác biệt!</p>`,
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=450&fit=crop",
    author: "Bắc Admin",
    category: "Claude AI",
    tags: ["Claude", "Năng suất", "Tips"],
    createdAt: "15/07/2026",
    status: "published",
    views: 320
  },
  {
    id: 2,
    title: "Prompt Engineering: từ cơ bản đến nâng cao",
    excerpt: "Hướng dẫn chi tiết cách viết prompt để Claude trả lời đúng ý bạn ngay từ lần đầu.",
    content: `<p>Prompt tốt = kết quả tốt. Nguyên tắc vàng:</p>
<ul>
<li>Rõ ràng mục tiêu và định dạng output mong muốn.</li>
<li>Cung cấp context / ví dụ (few-shot).</li>
<li>Chia nhỏ task phức tạp thành nhiều bước (chain-of-thought).</li>
<li>Chỉ định role: "Bạn là senior developer…"</li>
</ul>
<p>Thực hành thường xuyên sẽ giúp bạn thành thạo trong vài tuần.</p>`,
    image: "https://images.unsplash.com/photo-1655720828018-edd2daec9349?w=800&h=450&fit=crop",
    author: "Đình Huy",
    category: "Prompt",
    tags: ["Prompt", "Hướng dẫn"],
    createdAt: "10/07/2026",
    status: "published",
    views: 215
  },
  {
    id: 3,
    title: "Xây dựng chatbot nội bộ với Claude API",
    excerpt: "Hướng dẫn từng bước tích hợp Claude API vào website hoặc Slack của công ty.",
    content: `<p>Bài viết này hướng dẫn:</p>
<ol>
<li>Tạo API key trên Anthropic Console.</li>
<li>Gọi Messages API từ backend Node/Java.</li>
<li>Lưu conversation history.</li>
<li>Thêm system prompt phù hợp với domain công ty.</li>
</ol>
<p>Kết quả là chatbot hiểu nghiệp vụ nội bộ và hỗ trợ nhân viên 24/7.</p>`,
    image: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&h=450&fit=crop",
    author: "Bắc Admin",
    category: "Lập trình",
    tags: ["API", "Chatbot", "Tutorial"],
    createdAt: "05/07/2026",
    status: "published",
    views: 189
  }
];

/** Bình luận mẫu (map comments) – status: pending | approved | rejected */
export const comments = [
  {
    id: 1,
    blogId: 1,
    blogTitle: "5 cách dùng Claude để tăng năng suất làm việc",
    author: "Minh Anh",
    content: "Bài viết rất thực tế, mình đã áp dụng tip tóm tắt PDF và thấy hiệu quả ngay!",
    createdAt: "16/07/2026",
    status: "approved"
  },
  {
    id: 2,
    blogId: 1,
    blogTitle: "5 cách dùng Claude để tăng năng suất làm việc",
    author: "Hoàng Long",
    content: "Cho mình xin thêm ví dụ về review code với Claude được không ạ?",
    createdAt: "17/07/2026",
    status: "pending"
  },
  {
    id: 3,
    blogId: 2,
    blogTitle: "Prompt Engineering: từ cơ bản đến nâng cao",
    author: "Thu Hà",
    content: "Phần few-shot example giúp mình hiểu rõ hơn rất nhiều. Cảm ơn tác giả!",
    createdAt: "12/07/2026",
    status: "approved"
  }
];
