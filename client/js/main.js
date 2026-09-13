//navbar, footer dùng chung
async function loadComponents(filePath, placeholderId) {
  try {
    // Gửi yêu cầu tải file tại đường dẫn filePath
    const response = await fetch(filePath);

    // Nếu tải thất bại, chủ động "throw" (ném) 1 lỗi ra
    // lập tức nhảy xuống khối catch bên dưới, bỏ qua các dòng còn lại trong try
    if (!response.ok) {
      throw new Error("Không thể tải components");
    }

    //chuyển file html thành dạng chữ
    const html = await response.text();

    const placeholder = document.getElementById(placeholderId);

    if (!placeholder) {
      return;
    }

    // Tìm trên trang thẻ HTML nào có id trùng với giá trị placeholderId
    // Nếu không tìm thấy, trả về null
    placeholder.innerHTML = html;
  } catch (error) {
    //Có lỗi trên try thì chạy catch in ra thông báo
    console.error("Lỗi nạp component", error);
  }
}

//Hàm duy trì đăng nhập
async function checkAuth() {
  //Lấy token trong localStorage
  const token = localStorage.getItem("token");

  if (!token) {
    return null;
  }

  try {
    //Gửi xuống backend để kiểm tra token còn hợp lệ hay không
    //Gọi API dưới backend và gửi dữ liệu xuống
    const response = await fetch("http://localhost:3000/api/auth/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }

    const data = await response.json();
    const user = data.user;

    // Hiện khôi dropdow lên
    document.getElementById("user-dropdown").classList.remove("d-none");
    //Ẩn sign in khi đã đăng nhập
    document.getElementById("auth-buttons").classList.add("d-none");
    //Hiện tên user
    document.getElementById("user-fullname").textContent = user.full_name;

    //Hiện chức năng theo role
    if (user.role === "admin") {
      document.getElementById("admin-item").classList.remove("d-none");
    }

    return user;
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function events() {
  try {
    const res = await fetch("http://localhost:3000/api/events/", {
      method: "GET",
    });

    if (!res) {
      return alert("Lỗi gọi API");
    }

    const data = await res.json();
    const eventList = data.event;

    const html = eventList
      .map((item) => {
        return `
            <li><a class="dropdown-item text-light bg-transparent" href="/client/views/event.html?id=${item.id}">${item.title}</a></li>
          `;
      })
      .join("");

    document.getElementById("menu-2").innerHTML = html;
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}

//Gọi hàm
document.addEventListener("DOMContentLoaded", async () => {
  //Gọi hàm truyền đường dẫn cho tham số
  loadComponents("../components/navbar-modal.html", "navbar-placeholder");
  loadComponents("../components/footer-modal.html", "footer-placeholder");
  loadComponents("../components/auth-modal.html", "auth-placeholder");
  await events();
  const user = await checkAuth();
  console.log("USER:", user);
});
