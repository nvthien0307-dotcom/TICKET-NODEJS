const rawData = localStorage.getItem("dataCheckout");
//Chuyển đổi dữ liệu JSON thành object thuần javaScript
const checkOutData = JSON.parse(rawData);

// document.getElementById("orderQty").textContent = `${ticketType.price}$ / vé`;

document.getElementById("event-Title").textContent = `${checkOutData.title}`;
document.getElementById("ticket-Type").textContent =
  `${checkOutData.nameTicket} x ${checkOutData.quantity}`;
document.getElementById("unit-Price").textContent =
  `${checkOutData.unitPrice}$/vé`;
document.getElementById("total-Price").textContent = `$${
  checkOutData.totalPrice
} USD`;
document.getElementById("noteText").textContent =
  `Bạn đang xác nhận giao dịch mua hàng trị giá ${checkOutData.totalPrice} 
  đô la Mỹ từ NFTicket. Tất cả các giao dịch đều là giao dịch cuối cùng.`;

//Thanh toán
async function checkOut() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập lại");
    return;
  }

  if (!checkOutData) {
    alert("Không tìm thấy dữ liệu thanh toán");
    return;
  }

  const ticketId = checkOutData.ticketTypeId;
  const quantity = checkOutData.quantity;
  const tPrice = checkOutData.totalPrice;

  const body = {
    ticketId,
    quantity,
    tPrice,
  };

  try {
    const res = await fetch("http://localhost:3000/api/checkout", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },

      body: JSON.stringify(body),
    });

    //Nhận dữ liệu từ backend trả về
    const data = await res.json();

    console.log(data);

    if (!res.ok) {
      alert(data.message);
      return;
    }

    alert(data.message);

    window.location.href = "myTicket.html";
  } catch (err) {
    alert("Lỗi kết nối server");
  }
}
