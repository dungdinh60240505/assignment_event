const eventBtn = document.getElementById('event-btn');
const assignmentBtn = document.getElementById('assignment-btn');
const departmentBtn = document.getElementById('department-btn');
const employeeBtn = document.getElementById('employee-btn');
const reportBtn = document.getElementById('report-btn');
const settingBtn = document.getElementById('setting-btn');
const profileBtn = document.getElementById('profile-btn');
const LogOutBtn = document.getElementById('sign-out-btn');


const sidebar = document.querySelector('.sidebar');
const content = document.querySelector('.content');
const navbar = document.querySelector('.navbar');
const sidebarToggle = document.getElementById('sidebarToggle');

sidebarToggle.addEventListener('click', () => {
    console.log("Vừa bấm nút sidebar toggle ");
    const isCollapsed = sidebar.classList.toggle('collapsed');
    content.classList.toggle('full', isCollapsed);
    navbar.classList.toggle('full', isCollapsed);
});

const LOGOUT_URL = "/logout";           // Đổi theo backend của bạn
const CSRF_TOKEN = "";                  // Điền nếu có CSRF
const USE_POST_LOGOUT = true;           // Nếu backend nhận POST, giữ true

// Xác nhận và gửi yêu cầu đăng xuất
document.getElementById('btnConfirmLogOut').addEventListener('click', async () => {
  const all = document.getElementById('LogOutAllDevices').checked;

  try {
    if (USE_POST_LOGOUT) {
      const res = await fetch(LOGOUT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json", // gửi dữ liệu dạng json
          ...(CSRF_TOKEN ? {"X-CSRF-Token": CSRF_TOKEN} : {})
        },
        body: JSON.stringify({ all_devices: all })
      });
      // Nếu backend trả 401 hoặc 204 vẫn coi như xong
      if (!res.ok && res.status !== 401 && res.status !== 204) throw new Error("Logout failed");
    } else {
      // Dự phòng chuyển trang
      const url = new URL(LOGOUT_URL, location.origin);
      if (all) url.searchParams.set("all_devices", "1");
      location.href = url.toString();
      return;
    }
    // Chuyển về trang đăng nhập sau khi hiển thị toast
    setTimeout(()=> location.href = "/login", 1200);
  } catch (e) {
    alert("Có lỗi khi đăng xuất. Vui lòng thử lại.");
    console.error(e);
  }
});