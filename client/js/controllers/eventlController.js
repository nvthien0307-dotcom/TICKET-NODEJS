const mockEvents = [
  {
    id: 1,
    title: "Coldplay Live Music 2026",
    startTime: "20-9-2026",
    location: "Sân Vận Đông Quân Khu 7, TP.HCM",
    img: "../../assets/images/1.jpg",
    ticketTypes: [
      {
        id: 101,
        name: "STANDARD PASS",
        price: 50,
        remaining: 1500,
        features: [
          { label: "General Admission", value: "GA Zone" },
          { label: "Souvenir NFT Ticket", value: "Included" },
          { label: "Priority Fast-Track", value: "No" },
        ],
      },
      {
        id: 102,
        name: "PREMIUM PASS",
        price: 90,
        remaining: 1000,
        features: [
          { label: "Front standing Zone A", value: "Zone A" },
          { label: "Souvenir NFT Ticket", value: "Included" },
          { label: "Priority Fast-Track", value: "yes" },
        ],
      },
      {
        id: 103,
        name: "VIP PASS",
        price: 120,
        remaining: 500,
        features: [
          { label: "Center stage", value: "Vip" },
          { label: "Food", value: "Unlimited" },
          { label: "Priority Fast-Track", value: "yes" },
        ],
      },
    ],
  },
  {
    id: 2,
    title: "World Championship 2026",
    startTime: "22-9-2026",
    location: "Nhà thi đấu Phụ Thọ, TP.HCM",
    img: "../../assets/images/2.jpg",
    ticketTypes: [
      {
        id: 201,
        name: "STANDARD PASS",
        price: 50,
        remaining: 1500,
        features: [
          { label: "General Admission", value: "GA Zone" },
          { label: "Souvenir NFT Ticket", value: "Included" },
          { label: "Priority Fast-Track", value: "No" },
        ],
      },
      {
        id: 202,
        name: "PREMIUM PASS",
        price: 90,
        remaining: 1000,
        features: [
          { label: "Front standing Zone A", value: "Zone A" },
          { label: "Souvenir NFT Ticket", value: "Included" },
          { label: "Priority Fast-Track", value: "yes" },
        ],
      },
      {
        id: 203,
        name: "VIP PASS",
        price: 120,
        remaining: 500,
        features: [
          { label: "Center stage", value: "Vip" },
          { label: "Food", value: "Unlimited" },
          { label: "Priority Fast-Track", value: "yes" },
        ],
      },
    ],
  },
  {
    id: 3,
    title: "EDM Night Festival 2026",
    startTime: "26-9-2026",
    location: "Phố đi bộ Nguyễn Huệ, TP.HCM",
    img: "../../assets/images/3.jpg",
    ticketTypes: [
      {
        id: 301,
        name: "STANDARD PASS",
        price: 50,
        remaining: 1500,
        features: [
          { label: "General Admission", value: "GA Zone" },
          { label: "Souvenir NFT Ticket", value: "Included" },
          { label: "Priority Fast-Track", value: "No" },
        ],
      },
      {
        id: 302,
        name: "PREMIUM PASS",
        price: 90,
        remaining: 1000,
        features: [
          { label: "Front standing Zone A", value: "Zone A" },
          { label: "Souvenir NFT Ticket", value: "Included" },
          { label: "Priority Fast-Track", value: "yes" },
        ],
      },
      {
        id: 303,
        name: "VIP PASS",
        price: 120,
        remaining: 500,
        features: [
          { label: "Center stage", value: "Vip" },
          { label: "Food", value: "Unlimited" },
          { label: "Priority Fast-Track", value: "yes" },
        ],
      },
    ],
  },
];

// Map cấu hình theme neon và màu chữ theo tên vé
const cardThemeMap = {
  "STANDARD PASS": "card-blue",
  "PREMIUM PASS": "card-pink",
  "VIP PASS": "card-yellow",
};

const colorMap = {
  "STANDARD PASS": "text-blue",
  "PREMIUM PASS": "text-pink",
  "VIP PASS": "text-yellow",
};

// Lấy thông số từ URL
const params = new URLSearchParams(window.location.search);
const eventId = Number(params.get("id")) || 1; // Mặc định về event 1 nếu URL không truyền id

const currentEvent = mockEvents.find((event) => event.id === eventId);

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
      ${currentEvent.startTime}
    </span>

    <!-- Địa điểm -->
    <span class="d-block d-lg-inline mt-2">
      <i class="bi bi-geo-alt me-2"></i>
      ${currentEvent.location}
    </span>

  </p>
</div>             
    `;
  }

  // Render danh sách các hạng vé
  const listContainer = document.getElementById("ticket-type-list");

  if (listContainer) {
    listContainer.innerHTML = "";

    currentEvent.ticketTypes.forEach((type) => {
      const colorClass = colorMap[type.name] || "text-light";
      const cardThemeClass = cardThemeMap[type.name] || "card-blue";

      const featuresHTML = type.features
        .map(
          (f) => `
        <div class="d-flex justify-content-between align-items-center">
          <p>${f.label}</p>
          <p>${f.value}</p>
        </div>
      `,
        )
        .join("");

      listContainer.innerHTML += `
        <div class="col-lg-4 col-md-6">
          <div class="nft-item">
            <div class="crystal-card ${cardThemeClass}">
              <div class="card-img-wrapper">
                <img  class="img-fluid" src="${currentEvent.img}" alt="${type.name}" />
              </div>
              <div class="card-inner-info text-center">
                <div class="divider-line ${colorClass}">
                  <span>${type.name}</span>
                </div>
                <p class="inner-desc">
                  Choose your preferred ticket class and enjoy exclusive access, premium benefits, and unforgettable experiences.
                </p>
                <span class="inner-tag ${colorClass}"">NFT TICKET</span>
              </div>
            </div>
            <div class="nft-meta mt-3 a-white">
              ${featuresHTML}
             
               <div class="d-flex justify-content-between align-items-center">
               <p class="nft-price">Price</p>
               <p class="nft-price">$${type.price}</p>
               </div>
                <div class="d-flex justify-content-between align-items-center">
                <p id="remaining-${type.id}">Remaining</p>
                <p id="remaining-${type.id}">${type.remaining}</p>
               </div>
              <div class="feature-row d-flex justify-content-between align-items-center mb-3">
                <span>Quantity</span>
                <div class="quantity">
                  <button type="button" class="btn btn-sm" data-id="${type.id}" data-delta="-1">−</button>
                  <span id="qty-${type.id}">0</span>
                  <button type="button" class="btn btn-sm"data-id="${type.id}" data-delta="1">+</button>
                </div>
              </div>

              <div class="text-center"> <button class="buy-btn" data-buy="${type.id}">
                BUY NOW
              </button></div>
             
            </div>
          </div>
        </div>
      `;
    });

    // Xử lý sự kiện tăng/giảm số lượng
    listContainer.addEventListener("click", function (event) {
      if (event.target.dataset.delta) {
        const id = event.target.dataset.id;
        const delta = Number(event.target.dataset.delta);
        const qtySpan = document.getElementById(`qty-${id}`);

        if (qtySpan) {
          let currentQty = Number(qtySpan.textContent);
          currentQty = currentQty + delta;

          if (currentQty < 0) currentQty = 0;
          if (currentQty > 10) {
            currentQty = 10;
            alert("Mỗi hạng vé chỉ được mua tối đa 10 vé.");
          }

          qtySpan.textContent = currentQty;
        }
      }
    });

    // Xử lý sự kiện Buy Now
    listContainer.addEventListener("click", function (event) {
      if (event.target.dataset.buy) {
        const id = event.target.dataset.buy;
        const qtySpan = document.getElementById(`qty-${id}`);
        const qty = qtySpan ? Number(qtySpan.textContent) : 0;

        if (qty === 0) {
          alert("Vui lòng chọn số lượng trước khi mua.");
          return;
        }

        const currentUser = JSON.parse(localStorage.getItem("loggedInUser"));
        if (!currentUser) {
          alert("Vui lòng đăng nhập để mua vé.");
          const modalEl = document.getElementById("authModal");
          if (modalEl && window.bootstrap) {
            new bootstrap.Modal(modalEl).show();
          }
          return;
        }

        window.location.href = `../checkout/checkout.html?eventId=${currentEvent.id}&ticketTypeId=${id}&qty=${qty}`;
      }
    });
  }
}

// Nạp Modal Auth & Navbar
fetch("../../components/auth-modal.html")
  .then((response) => response.text())
  .then((html) => {
    const placeholder = document.getElementById("auth-modal-placeholder");
    if (placeholder) placeholder.innerHTML = html;
  })
  .catch((err) => console.error("Lỗi nạp auth-modal:", err));

fetch("../../components/navbar-modal.html")
  .then((response) => response.text())
  .then((html) => {
    const navbarPlaceholder = document.getElementById("navbar-modal");
    if (navbarPlaceholder) {
      navbarPlaceholder.innerHTML = html;
      if (typeof renderNavbar === "function") renderNavbar();
      if (typeof attachWalletButtonListener === "function")
        attachWalletButtonListener();
    }
  })
  .catch((error) => console.error("Lỗi tải Navbar:", error));
