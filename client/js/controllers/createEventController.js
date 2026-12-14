//Tạo vé
document.addEventListener("DOMContentLoaded", () => {
  const addTicketBtn = document.getElementById("addTicketBtn");
  const container = document.getElementById("ticketTypesContainer");

  if (addTicketBtn && container) {
    addTicketBtn.addEventListener("click", () => {
      // Tìm thẻ vé mẫu đầu tiên
      const firstCard = container.querySelector(".ticket-card-item");
      if (!firstCard) return;

      // Nhân bản (clone) thẻ vé
      const newCard = firstCard.cloneNode(true);

      // Xoá trắng giá trị các ô input trong bản sao
      newCard.querySelectorAll("input").forEach((input) => {
        input.value = "";
      });

      // Hiện nút xoá cho vé đã nhập
      const removeBtn = newCard.querySelector(".btn-remove-ticket");
      if (removeBtn) {
        removeBtn.classList.remove("d-none");
        removeBtn.addEventListener("click", () => {
          newCard.remove();
        });
      }
      // Chèn bản sao vào container
      container.appendChild(newCard);
    });
  }
});

//Hàm tạo event
async function createdEvent(event) {
  //Chặn reload trang
  event.preventDefault();

  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập lại UI");
    return;
  }
  //Lấy dữ liệu nhập vào từ ô input theo id
  //Dùng conlections Set để gom các phần lại. Set không cho phép trùng lặp. set không phải Array thuần
  const elementIds = new Set([
    "title",
    "description",
    "location",
    "banner_image",
    "start_time",
    "end_time",
  ]);
  //Lấy nhiều id cùng lúc
  //Hàm reduce. Để gom các phần tử của mảng thành 1 giá trị default
  //mà ta khai báo của tham số đứng trước. fromData là 1 object
  const fromData = [...elementIds].reduce((elm, id) => {
    const elId = document.getElementById(id);
    if (elId) {
      elm[id] = elId.value.trim();
    }
    return elm;
  }, {});

  //Hàm lấy dữ liệu theo tên class. Lấy tất cả các phần tử nằm trong class(div cha gần nhất) đó
  const tickCards = document.querySelectorAll(".ticket-card-item");

  //Hàm querySelectorAll trả về một NodeList html có chỉ số như mảng nhưng không thể ->
  //gọi được các hàm xử lý mảng. Array.from chuyển đổi NodeList
  //thành mảng chuẩn để gọi các hàm xử lý mảng như  map(), reduce(), filler()..
  const ticket_types = Array.from(tickCards).map((card) => {
    //Toán tử Optional Chaining (?) -> phòng khi dữ liệu null dừng không đọc value để khỏi sập web
    const name = card.querySelector(".ticket-name")?.value.trim() || "";
    const price = Number(card.querySelector(".ticket-price")?.value || 0);
    const total_quantity = Number(
      card.querySelector(".ticket-remaining")?.value || 0,
    );

    //Lấy các trường dữ liệu trong feature
    const featureRows = card.querySelectorAll(".mt-3 .row.g-2");
    const features = Array.from(featureRows)
      .map((fea) => {
        //Hàm lấy tất cả các ô input của 1 fea(fea là một div cha chứ 2 ô input có calss = "row g2" )
        const inputAll = fea.querySelectorAll("input");
        //Biến nhập của key. [0]
        const label = inputAll[0]?.value.trim() || "";
        const value = inputAll[1]?.value.trim() || "";

        if (!label && !value) return null;
        //trả về ô input
        return { label, value };
      })
      //loại bỏ các phần tử null
      .filter(Boolean);
    return { name, price, total_quantity, features };
  });

  //validate dữ liệu trước khi gửi đi
  if (ticket_types.length === 0) {
    alert("Vui lòng thêm ít nhất một loại vé!");
    return;
  }

  //Hàm some tồn tại 1 cái thỏa điều kiện trả về true
  const invalidTicket = ticket_types.some(
    (t) => !t.name || isNaN(t.price) || t.price < 0 || t.total_quantity <= 0,
  );

  if (invalidTicket) {
    alert("Vui lòng điền đầy đủ Tên vé, Giá vé > 0 và Số lượng > 0");
    return;
  }

  //Dùng toán tử Spread Operator (...) để phân rã phần tử đã gom từ reduce() ở trên
  const body = {
    ...fromData,
    ticket_types,
  };

  try {
    const res = await fetch("http://localhost:3000/api/events", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    // Nhận data và chuyển đổi JSON  thành objet js từ backend trả về
    const data = await res.json();

    // Nếu response không thành công status (400, 401, 403, 500...)
    if (!res.ok) {
      alert(data.message || "Tạo event thất bại!");
      return;
    }

    alert(data.message || "Tạo event thành công!");
    location.reload();
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}
