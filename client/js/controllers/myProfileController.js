
// PROFILE PAGE — profile.js
// Xử lý cả 2 role: buyer và organizer
// ----- 0. ROUTE GUARD: chặn truy cập nếu chưa đăng nhập -----
const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));

if (!loggedInUser) {
  alert("Vui lòng đăng nhập để xem trang này.");
  window.location.href = "/frontend/pages/home/index.html";
}

// ----- 1. Đổ dữ liệu hiện có của user vào form -----
function loadProfileData() {
  document.getElementById("profileDisplayName").textContent =
    loggedInUser.fullName || loggedInUser.email;

  document.getElementById("profileFullName").value =
    loggedInUser.fullName || "";
  document.getElementById("profileEmail").value = loggedInUser.email || "";
  document.getElementById("profilePhone").value = loggedInUser.phone || "";
  document.getElementById("profileDob").value = loggedInUser.dob || "";
  document.getElementById("profileGender").value =
    loggedInUser.gender || "male";

  // ----- Xử lý riêng theo role -----
  if (loggedInUser.role === "organizer") {
    // Hiện field Organizer
    document.getElementById("companyNameField").classList.remove("d-none");
    document.getElementById("taxIdField").classList.remove("d-none");
    document.getElementById("profileCompanyName").value =
      loggedInUser.companyName || "";
    document.getElementById("profileTaxId").value = loggedInUser.taxId || "";

    // Hiện badge trạng thái duyệt
    const badge = document.getElementById("organizerStatusBadge");
    badge.classList.remove("d-none");

    if (loggedInUser.status === "pending") {
      badge.textContent = "Đang chờ phê duyệt";
      badge.classList.add("bg-warning", "text-dark");
    } else if (loggedInUser.status === "active") {
      badge.textContent = "Đã được phê duyệt";
      badge.classList.add("bg-success");
    } else if (loggedInUser.status === "rejected") {
      badge.textContent = "Đã bị từ chối";
      badge.classList.add("bg-danger");
    }

    // Đổi label thống kê cho Organizer (mock cứng, chưa có dữ liệu Event thật)
    document.getElementById("stat1Value").textContent = "0";
    document.getElementById("stat1Label").textContent = "Sự kiện đã tạo";
    document.getElementById("stat2Value").textContent = "0";
    document.getElementById("stat2Label").textContent = "Tổng vé đã bán";
  }
  // Nếu role = buyer, giữ nguyên label mặc định có sẵn trong HTML
  // ("Vé đã mua" / "Sự kiện sắp tới"), không cần xử lý gì thêm ở đây.
}

loadProfileData();

// ----- 2. Lưu thay đổi thông tin cá nhân -----
document.getElementById("infoForm").addEventListener("submit", function (e) {
  e.preventDefault();

  const updatedFullName = document
    .getElementById("profileFullName")
    .value.trim();
  const updatedPhone = document.getElementById("profilePhone").value.trim();
  const updatedDob = document.getElementById("profileDob").value;
  const updatedGender = document.getElementById("profileGender").value;

  if (!updatedFullName) {
    alert("Họ và tên không được để trống!");
    return;
  }

  const users = JSON.parse(localStorage.getItem("users")) || [];
  const userIndex = users.findIndex((u) => u.id === loggedInUser.id);

  if (userIndex === -1) {
    alert("Không tìm thấy tài khoản, vui lòng đăng nhập lại.");
    return;
  }

  users[userIndex].fullName = updatedFullName;
  users[userIndex].phone = updatedPhone;
  users[userIndex].dob = updatedDob;
  users[userIndex].gender = updatedGender;

  // Lưu thêm field Organizer nếu có
  if (loggedInUser.role === "organizer") {
    users[userIndex].companyName = document
      .getElementById("profileCompanyName")
      .value.trim();
    users[userIndex].taxId = document
      .getElementById("profileTaxId")
      .value.trim();
  }

  localStorage.setItem("users", JSON.stringify(users));

  // Cập nhật lại loggedInUser (không có password)
  const { password: _, ...userInfo } = users[userIndex];
  localStorage.setItem("loggedInUser", JSON.stringify(userInfo));

  alert("Cập nhật thông tin thành công!");
  window.location.reload();
});

// ----- 3. Đổi mật khẩu -----
document
  .getElementById("securityForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmNewPassword =
      document.getElementById("confirmNewPassword").value;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    const users = JSON.parse(localStorage.getItem("users")) || [];
    const userIndex = users.findIndex((u) => u.id === loggedInUser.id);

    if (userIndex === -1) {
      alert("Không tìm thấy tài khoản, vui lòng đăng nhập lại.");
      return;
    }

    if (users[userIndex].password !== currentPassword) {
      alert("Mật khẩu hiện tại không đúng!");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      alert("Mật khẩu mới xác nhận không khớp!");
      return;
    }

    if (newPassword === currentPassword) {
      alert("Mật khẩu mới phải khác mật khẩu hiện tại!");
      return;
    }

    users[userIndex].password = newPassword;
    localStorage.setItem("users", JSON.stringify(users));

    alert("Đổi mật khẩu thành công! Vui lòng đăng nhập lại.");

    localStorage.removeItem("loggedInUser");
    window.location.href = "/frontend/pages/home/index.html";
  });

// Nạp Navbar dùng chung
fetch("../../components/navbar-modal.html")
  .then((response) => response.text())
  .then((html) => {
    const navbarPlaceholder = document.getElementById("navbar-modal");
    if (navbarPlaceholder) {
      navbarPlaceholder.innerHTML = html;

      if (typeof renderNavbar === "function") {
        renderNavbar();
      }

      // THÊM MỚI: gắn sự kiện nút Connect Wallet sau khi Navbar đã nạp xong
      if (typeof attachWalletButtonListener === "function") {
        attachWalletButtonListener();
      }
    }
  })
  .catch((error) => console.error("Lỗi tải Navbar:", error));
