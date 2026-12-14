// ===== theme.js: nút đổi giao diện Sáng / Tối =====

// "root" chính là thẻ <html> của trang
const root = document.documentElement;

// Tên ngăn nhớ trong trình duyệt để lưu lựa chọn sáng/tối
const storageKey = "website-theme";

// 1. Xem lần trước người dùng đã chọn gì (nếu có)
const savedTheme = localStorage.getItem(storageKey);

// 2. Xem máy tính đang dùng chế độ tối hay sáng
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

// 3. Chọn giao diện ban đầu: ưu tiên cái đã lưu, không có thì theo máy
const initialTheme = savedTheme === "dark" || savedTheme === "light" ? savedTheme : systemTheme;

// Hàm áp dụng giao diện: gắn data-theme lên <html> và đổi chữ trên nút
function applyTheme(theme) {
  root.setAttribute("data-theme", theme); // CSS dựa vào thuộc tính này để đổi màu

  if (!window.themeToggle) return;

  const isDark = theme === "dark";
  window.themeToggle.textContent = isDark ? "☀️ Sáng" : "🌙 Tối";
  window.themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
  window.themeToggle.setAttribute("aria-label", isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối");
  window.themeToggle.setAttribute("title", isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối");
}

// Tạo nút bấm bằng JavaScript rồi gắn vào cuối trang
const button = document.createElement("button");
button.type = "button";
button.className = "theme-toggle"; // class này có kiểu dáng trong style.css
button.setAttribute("aria-pressed", "false");
window.themeToggle = button;
document.body.appendChild(button);

// Áp dụng giao diện ban đầu khi mở trang
applyTheme(initialTheme);

// Khi bấm nút: đảo sáng <-> tối, rồi lưu lại để lần sau vẫn nhớ
button.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  localStorage.setItem(storageKey, nextTheme);
  button.setAttribute("aria-pressed", nextTheme === "dark" ? "true" : "false");
  applyTheme(nextTheme);
});
