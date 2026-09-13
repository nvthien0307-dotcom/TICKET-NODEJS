async function userInfor() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập lại!");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/users/me/infor", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    //Nếu response không thành công (Status != 200-299)
    if (!res.ok) {
      const errorData = await res.json();
      alert(errorData.message || "Lỗi gọi API");
      return;
    }

    //Nhận data và giải mã JSON từ backend trả về
    const data = await res.json();

    const user = data.user;
    const organizer = data.organizer;

    //Hiển thị thông tin User
    if (user) {
      document.getElementById("full-name").value =
        user.full_name || "Chưa cập nhật";
      document.getElementById("email").value = user.email || "";
      document.getElementById("balanceAmount").textContent =
        (Number(user?.balance) || 0).toLocaleString("en-US") + " USDC";
      document.getElementById("wallet-address").value =
        user.wallet_address || "0x...";
    }

    if (organizer) {
      document.getElementById("company-name").value =
        organizer.company_name || "N/A";
      document.getElementById("tax-code").value = organizer.tax_code || "N/A";
    } else {
      //Xử lý ẩn các trường theo id
      const elementIds = [
        "CREATE-EVENT",
        "company-name",
        "tax-code",
        "text-company",
        "text-tax-code",
      ];

      elementIds.forEach((id) => {
        document.getElementById(id)?.classList.add("d-none");
      });
    }
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}
//gọi hàm
document.addEventListener("DOMContentLoaded", userInfor);

//Hàm tạo ví
async function createWallet() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập lại");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/users/me/wallet", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Lỗi gọi API");
      return;
    }

    alert("Tạo ví thành công");
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}

//Hàm nạp tiền
async function deposit() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập lại!");
    return;
  }

  const amountInput = document.getElementById("depositAmount").value;
  const amount = Number(amountInput);

  if (amount <= 0 || amount > 100000000) {
    alert("Vui lòng nhập số tiền hợp lệ (lớn hơn 0 và tối đa 100,000,000)");
    return;
  }

  const body = { amount };

  try {
    const res = await fetch("http://localhost:3000/api/users/me/deposit", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    //res.ok dựa vào HTTP status code mà server trả về để cho true hoặc false.
    // 200–299 → res.ok === true
    // 400–599 → res.ok === false
    if (!res.ok) {
      alert(data.message);
      return;
    }
    //Thông báo thành công từ backend trả về
    alert(data.message);
    location.reload();
  } catch (err) {
    console.error("Lỗi kết nối deposit:", err);
    alert("Lỗi kết nối server!");
  }
}

// async function updateName() {
//   const full_name = document.getElementById("full-name").value;

//   const body = { full_name };
//   //Gửi gửi liệu xuống backend qua API

//   const token = localStorage.getItem("token");
//   if (!token) {
//     alert("Token không tồn tại");
//     return;
//   }
//   try {
//     //link API lấy tiền tố trong app.js và cấu hình trong router
//     const res = await fetch(`http://localhost:3000/api/users/me/info`, {
//       method: "PUT",
//       headers: {
//         Authorization: `Bearer ${token}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify(body),
//     });
//   } catch (err) {
//     console.error(err);
//     alert("Lỗi kết nối server");
//   }
// }
