let roleBasic = "buyer";
//Hàm chọn role để đăng ký
function selectRole(role) {
  roleBasic = role;
  //Lấy đoạn html
  const createOrganizer = document.getElementById("create-organizer");
  const btnBuyer = document.getElementById("btnBuyer");
  const btnOrganizer = document.getElementById("btnOrganizer");

  //Chống lỗi khi id sai or chưa có nút bấm thì web vẫn chạy tiếp
  if (!btnBuyer || !btnOrganizer) return;

  const isBuyer = role == "buyer";

  //Bật tắt d-none (trường ẩn thông tin đăng ký của organizer)
  if (createOrganizer) {
    createOrganizer.classList.toggle("d-none", isBuyer);
  }

  //Bật tắt active theo role. Trả về boolean
  btnBuyer.classList.toggle("active", isBuyer);
  btnOrganizer.classList.toggle("active", !isBuyer);
}

//hàm xử lý register
async function registerAccount(event) {
  //chặn reaload lại trang
  event.preventDefault();

  //lấy dữ liệu từ html qua
  const agreedTerms = document.getElementById("regTerms").checked;
  const confirmPassword = document.getElementById("regConfirmPassword").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;
  const full_name = document.getElementById("full_name").value;

  //gửi dữ liệu xuống backend
  const body = {
    email,
    password,
    confirmPassword,
    full_name,
    agreedTerms,
    wants_organizer: roleBasic === "organizer",
  };

  if (roleBasic === "organizer") {
    body.company_name = document.getElementById("company_name").value;
    body.tax_code = document.getElementById("tax_code").value;
  }

  //
  try {
    const res = await fetch("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.message);
      return;
    }
    alert(data.message);
    console.log(data);

    //Điền email sang ô đăng nhập
    //Lấy html của tab login
    const loginEmailInput = document.getElementById("loginemail");
    if (loginEmailInput) {
      //gán email bên tab đăng lý cho tab login
      loginEmailInput.value = email;
    }
    //Chuyển sang tab Sign In
    const loginTabBtn = document.getElementById("login-tab");
    if (loginTabBtn) {
      //Bootstrap Tab API
      const tab = bootstrap.Tab.getOrCreateInstance(loginTabBtn);
      tab.show();
      //Click nút tab nếu API không kích hoạt
      if (!tab) {
        loginTabBtn.click();
      }
    }
    // location.reload();
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}

//hàm xử lý login
async function loginAccount(event) {
  event.preventDefault();
  const agreedTermsLogin = document.getElementById("regTermsLg").checked;
  const email = document.getElementById("loginemail").value.trim();
  const password = document.getElementById("loginpassword").value;

  //Gửi dữ liệu xuống backend
  const body = {
    email,
    password,
    agreedTermsLogin,
  };

  try {
    //frontend -> backend
    //Tìm về địa chỉ API của backend
    const res = await fetch("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    //backend -> frontend
    //ép kiểu json về lại object javaScript
    const data = await res.json();

    //nhận kết qủa nếu có lỗi(false). in thông báo thoát hàm
    if (!res.ok) {
      alert(data.message);
      return;
    }
    
    //Lưu token vào localStorage
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    //Thông báo đăng nhập thành công
    alert(data.message);

    console.log(data);

    //Đóng auth-modal sau khi đăng nhập
    //Lấy dữ liệu auth-modal
    const auth_Modal = document.getElementById("authModal");
    if (auth_Modal) {
      //Gọi API
      const modalInstance = bootstrap.Modal.getOrCreateInstance(auth_Modal);
      modalInstance.hide();
    } else {
      console.error("Không tìm thấy modal");
    }
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}

function logout() {
  localStorage.clear();
  // localStorage.removeItem("token");
  // localStorage.removeItem("user");
  console.log("logout thành công");
  window.location.href = "home.html";
  const dropdown = document.getElementById("user-dropdown");
  if (dropdown) {
    dropdown.classList.toggle("d-none");
  }
  window.location.href = `${window.location.origin}/client/views/home.html`;
  // window.location.reload(); f5 lại trang đang dứng
}
