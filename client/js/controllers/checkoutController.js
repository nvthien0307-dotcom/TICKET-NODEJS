// Tự động kết nối lại nếu trang này đã được cấp quyền từ trước
window.addEventListener("load", async function () {
  if (typeof window.ethereum === "undefined") return;

  const accounts = await window.ethereum.request({ method: "eth_accounts" });

  if (accounts.length > 0) {
    const walletAddress = accounts[0];

    addressSpan.dataset.fullAddress = walletAddress;
    const shortAddress =
      walletAddress.slice(0, 6) + "..." + walletAddress.slice(-4);
    addressSpan.textContent = shortAddress;

    connectBtn.textContent = "ĐÃ KẾT NỐI";
    connectBtn.disabled = true;
  }
});
const connectBtn = document.getElementById("connect-metamask-btn");
const addressSpan = document.getElementById("metamask-address");

connectBtn.addEventListener("click", async function () {
  if (typeof window.ethereum === "undefined") {
    alert("Vui lòng cài đặt MetaMask trước.");
    return;
  }

  try {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    const walletAddress = accounts[0];

    // THÊM MỚI: lưu địa chỉ ĐẦY ĐỦ vào 1 thuộc tính riêng, không đụng tới textContent
    addressSpan.dataset.fullAddress = walletAddress;

    const shortAddress =
      walletAddress.slice(0, 6) + "..." + walletAddress.slice(-4);
    addressSpan.textContent = shortAddress;

    connectBtn.textContent = "ĐÃ KẾT NỐI";
    connectBtn.disabled = true;
  } catch (error) {
    console.error(error);
    alert("Kết nối thất bại hoặc bạn đã từ chối.");
  }
});
const mockEvents = [
  {
    id: 1,
    title: "Coldplay Live Music 2026",
    startTime: "20-9-2026",
    location: "Sân Vận Đông Quân Khu 7, TP.hcm",
    description: "=========== Với sự tham gia....",
    img: "../../assets/images/1.png",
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
    location: "Nhà thi đấu Phụ Thọ, TP.hcm",
    description: "=========== Với sự tham gia....",
    img: "../../assets/images/2.png",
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
    title: "EDM Night Festival",
    startTime: "26-9-2026",
    location: "Phố đi bộ Nguyễn Huệ, Tp.hcm",
    description: "=========== Với sự tham gia....",
    img: "../../assets/images/3.png",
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
// ----- 2. Đọc query string -----
const params = new URLSearchParams(window.location.search);
const eventId = Number(params.get("eventId"));
const ticketTypeId = Number(params.get("ticketTypeId"));
const qty = Number(params.get("qty"));

// ----- 3. Tìm đúng event và ticketType -----
const currentEvent = mockEvents.find((e) => e.id === eventId);

if (!currentEvent) {
  alert("Không tìm thấy thông tin đơn hàng.");
  window.location.href = "/pages/home/index.html";
}

const ticketType = currentEvent.ticketTypes.find((t) => t.id === ticketTypeId);

if (!ticketType) {
  alert("Không tìm thấy hạng vé.");
  window.location.href = "/pages/home/index.html";
}

// ----- 4. Tính tổng tiền, hiện lên giao diện -----
const totalPrice = ticketType.price * qty;

document.getElementById("orderEventTitle").textContent = currentEvent.title;
document.getElementById("orderTicketType").textContent =
  `${ticketType.name} x${qty}`;
document.getElementById("orderQty").textContent = `${ticketType.price}$ / vé`;
document.getElementById("totalAmount").textContent = `${totalPrice} đô la Mỹ`;
document.getElementById("noteText").textContent =
  `Bạn đang xác nhận giao dịch mua hàng trị giá ${totalPrice} đô la Mỹ từ NFTicket. Tất cả các giao dịch đều là giao dịch cuối cùng.`;

// ----- 5. Xử lý nút Purchase Now -----
document
  .getElementById("purchaseNowBtn")
  .addEventListener("click", function () {
    const currentUser = JSON.parse(localStorage.getItem("loggedInUser"));

    if (!currentUser) {
      alert("Bạn đã đăng xuất. Vui lòng đăng nhập lại để thanh toán.");

      // Bật Modal Auth ngay tại trang, không rời đi
      const modalEl = document.getElementById("authModal");
      if (modalEl) {
        const modal =
          bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
        modal.show();
      }
      return;
    }

    const addressSpan = document.getElementById("metamask-address");
    const walletAddress = addressSpan.dataset.fullAddress; // THAY ĐỔI: lấy bản đầy đủ

    if (!walletAddress) {
      alert("Vui lòng kết nối ví trước khi thanh toán.");
      return;
    }

    alert(`Thanh toán thành công! Đang chuyển sang bước mint NFT...`);
    window.location.href = `../mint/mint.html?eventId=${eventId}&ticketTypeId=${ticketTypeId}&qty=${qty}&wallet=${walletAddress}`;
  });
// Lắng nghe khi người dùng đổi/ngắt tài khoản trực tiếp trong MetaMask
if (typeof window.ethereum !== "undefined") {
  window.ethereum.on("accountsChanged", function (accounts) {
    if (accounts.length === 0) {
      // Người dùng đã ngắt kết nối (khóa ví hoặc revoke quyền truy cập)
      addressSpan.dataset.fullAddress = "";
      addressSpan.textContent = "Metamask Wallet";
      connectBtn.textContent = "KẾT NỐI";
      connectBtn.disabled = false;
    } else {
      // Người dùng đổi sang tài khoản khác trong MetaMask
      const walletAddress = accounts[0];
      addressSpan.dataset.fullAddress = walletAddress;
      const shortAddress =
        walletAddress.slice(0, 6) + "..." + walletAddress.slice(-4);
      addressSpan.textContent = shortAddress;
    }
  });
}

//nạp trang login
fetch("../../components/auth-modal.html")
  .then((response) => response.text())
  .then((html) => {
    document.getElementById("auth-modal-placeholder").innerHTML = html;
  });
/// Nạp Navbar dùng chung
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
