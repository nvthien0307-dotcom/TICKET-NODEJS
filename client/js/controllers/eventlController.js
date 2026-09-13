//Cấu hình màu sắc cho các thẻ
const TEXT_COLORS = ["text-blue", "text-pink", "text-yellow"];
const CARD_COLORS = ["card-blue", "card-pink", "card-yellow"];

async function detailEvent() {
  try {
    //Lấy toàn bộ chuổi sau dấu ? từ URL của trình duyệt web
    const params = new URLSearchParams(window.location.search);
    //Lấy giá trị từ biến id với giá trị tương ứng từ chuỗi params
    const evId = params.get("id");

    if (!evId) return alert("Không tìm thấy ID sự kiện");

    const res = await fetch(`http://localhost:3000/api/events/${evId}`, {
      method: "GET",
    });

    if (!res) {
      return alert("Lỗi gọi API");
    }

    const data = await res.json();
    const currentEvent = data.event;

    if (currentEvent) {
      // Render thông tin chi tiết sự kiện
      const eventInfoEl = document.getElementById("event-info");

      if (eventInfoEl) {
        eventInfoEl.innerHTML = `
      <div class="info-event">
        <h1>${currentEvent.title}</h1>
        <p class="location-event">
          <!-- Ngày -->
          <span>
            <i class="bi bi-calendar-event me-2"></i>
            ${new Date(currentEvent.start_time).toLocaleDateString("vi-VN")}
          </span>
          <span>
            <i class="bi bi-calendar-event me-2"></i>
            ${new Date(currentEvent.end_time).toLocaleDateString("vi-VN")}
          </span>

          <!-- Địa điểm -->
          <span class="d-block d-lg-inline mt-2">
            <i class="bi bi-geo-alt me-2"></i>
            ${currentEvent.location}
          </span><br><br>
          <span class="d-block d-lg-inline mt-2">
            ${currentEvent.description || ""}
          </span>
        </p>
      </div>`;
      }

      // Render hạng vé
      const listTickets = document.getElementById("ticket-type-list");

      if (listTickets && currentEvent.ticket_types) {
        //Sắp xếp id vé theo thứ tự tăng dần
        const sortedTicketTypes = [...currentEvent.ticket_types].sort(
          (a, b) => a.id - b.id,
        );
        const ticketHTML =
          currentEvent.ticket_types &&
          sortedTicketTypes
            .map((type, index) => {
              // Lấy màu
              const colorClass = TEXT_COLORS[index % TEXT_COLORS.length];
              const cardThemeClass = CARD_COLORS[index % CARD_COLORS.length];

              const featuresHTML = (type.features || [])
                .map(
                  (f) => `
            <div class="d-flex justify-content-between align-items-center">
              <p>${f.label}</p>
              <p>${f.value}</p>
            </div>
          `,
                )
                .join("");

              return `
        <div class="col-lg-4 col-md-6 mb-4">
          <div class="nft-item">
            <div class="crystal-card ${cardThemeClass}">
              <div class="card-img-wrapper">
                <div class="img-overlay">
                <img 
                  src="${type.banner_image || type.image || currentEvent.banner_image}" 
                  alt="${type.name}" 
                />
                </div>
              </div>
              <div class="card-inner-info text-center">
                <div class="divider-line ${colorClass}">
                  <span>${type.name}</span>
                </div>
                <p class="inner-desc">
                  Choose your preferred ticket class and enjoy exclusive access, premium benefits, and unforgettable experiences.
                </p>
                <span class="inner-tag">NFT TICKET</span>
              </div>
            </div>
            <div class="nft-meta mt-5 a-white">
              ${featuresHTML}
             
              <div class="d-flex justify-content-between align-items-center">
                <p class="nft-price">Price</p>
                <p class="nft-price">$${type.price}</p>
              </div>
              <div class="d-flex justify-content-between align-items-center">
                <p>Total Quantity</p>
                <p id="total-${type.id}">${type.total_quantity}</p>
              </div>
              <div class="d-flex justify-content-between align-items-center">
                <p>Sold Quantity</p>
                <p id="sold-${type.id}">${type.sold_quantity || 0}</p>
              </div>
              
              <div class="feature-row d-flex justify-content-between align-items-center mb-5">
                <span>Quantity</span>
                <div class="quantity">
                  <button type="button" class="btn btn-sm btn-outline-light btn-qty" data-id="${type.id}" data-delta="-1">−</button>
                  <span id="qty-${type.id}" class="mx-2">0</span>
                  <button type="button" class="btn btn-sm btn-outline-light btn-qty" data-id="${type.id}" data-delta="1">+</button>
                </div>
              </div>

              <div class="text-center">
                <button class="buy-btn" data-buy="${type.id}" data-price="${type.price}" data-title="${currentEvent.title}" data-name="${type.name}">
                  BUY NOW
                </button>
              </div>
             
            </div>
          </div>
        </div>`;
            })
            .join("");
        // Gộp mảng chuỗi HTML thành 1 chuỗi duy nhất
        listTickets.innerHTML = ticketHTML;
      }
    }
  } catch (err) {
    console.error(err);
    alert("Lỗi kết nối server");
  }
}


//Gọi hàm
document.addEventListener("DOMContentLoaded", detailEvent);

/// Xử lý nút bấm số lượng
// Tạo Object rỗng để lưu trữ số lượng vé của từng loại vé theo id -> Key: ticketTypeId, Value: quantity
const quantities = {};

// Lắng nghe sự kiện khi bấm nút
document.addEventListener("click", (event) => {
  // target.closest để người dùng bấm trong khu vực nút
  const qtyBtn = event.target.closest(".btn-qty");

  if (qtyBtn) {
    // cú pháp dataset.id để lấy id loại vé trên html dùng data-id để lưu dữ liệu
    const ticketTypeId = qtyBtn.dataset.id;
    // data-delta="-1" -> bấm tăng giảm trên html
    // parseInt chuyển đổi chuỗi thành số nguyên hệ thập phân(10)
    const delta = parseInt(qtyBtn.dataset.delta, 10);

    // Gán giá trị ban đầu cho object quantities={}
    if (!quantities[ticketTypeId]) {
      quantities[ticketTypeId] = 0;
    }

    // Lấy id + quantity
    const buyQuantity = quantities[ticketTypeId] + delta;

    // Kiểm tra điều kiện số lượng và gán hoàn thiện cho object quantities={}
    if (buyQuantity >= 0) {
      quantities[ticketTypeId] = buyQuantity;
      // Hiển thị ra giao diện
      const qtySpan = document.getElementById(`qty-${ticketTypeId}`);
      if (qtySpan) {
        qtySpan.innerText = buyQuantity;
      }
    }
    return;
  }

  // Xử lý nút buynow
  const buyNow = event.target.closest(".buy-btn");

  if (buyNow) {
    const ticketTypeId = buyNow.dataset.buy;

    console.log("1. ID đọc từ nút Buy NOW là:", `'${ticketTypeId}'`);
    console.log("2. Toàn bộ Object quantities hiện tại:", quantities);
    console.log("3. Giá trị lấy ra được là:", quantities[ticketTypeId]);

    const quantity = quantities[ticketTypeId] || 0;
    const unitPrice = parseFloat(buyNow.dataset.price) || 0;

    const title = buyNow.dataset.title;
    const name = buyNow.dataset.name;

    // Kiểm tra nghiệp vụ
    if (quantity < 1 || quantity > 10) {
      alert("Số lượng vé 1-10 vé");
      return;
    }

    //Yêu cầu đăng nhập
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Vui lòng đăng nhập để mua vé");
      const modalEl = document.getElementById("authModal");
      if (modalEl && window.bootstrap) {
        new bootstrap.Modal(modalEl).show();
      } else {
        console.error("Không tìm thấy thẻ modal");
      }
      return;
    }

    const totalPrice = unitPrice * quantity;

    // Đóng gói dữ liệu
    const dataCheckout = {
      ticketTypeId: Number(ticketTypeId),
      quantity: quantity,
      unitPrice: unitPrice,
      totalPrice: totalPrice,
      title: title,
      nameTicket: name,
    };

    // Lưu vào localStorage
    localStorage.setItem("dataCheckout", JSON.stringify(dataCheckout));

    // Chuyển trang
    window.location.href = "checkout.html";
  }
});
