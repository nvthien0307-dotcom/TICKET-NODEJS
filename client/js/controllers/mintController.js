// ================================
// MINT — mint.js (giả lập)
// ================================

// ----- 1. Dữ liệu sự kiện (TẠM: copy y hệt mockEvents) -----
const loggedInUser = JSON.parse(localStorage.getItem("loggedInUser"));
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
const walletAddress = params.get("wallet");

const currentEvent = mockEvents.find((e) => e.id === eventId);
const ticketType = currentEvent?.ticketTypes.find((t) => t.id === ticketTypeId);

if (!currentEvent || !ticketType) {
  window.location.href = "/pages/home/index.html";
}

// ----- 3. Giả lập progress bar chạy dần -----
const progressBar = document.getElementById("mint-progress");
let progress = 15;

const progressInterval = setInterval(() => {
  progress += Math.random() * 20; // tăng ngẫu nhiên cho tự nhiên
  if (progress >= 100) {
    progress = 100;
    clearInterval(progressInterval);
  }
  progressBar.style.width = `${progress}%`;
}, 400);

// ----- 4. Sau 3 giây, chuyển sang màn "Thành công" -----
setTimeout(() => {
  // Điền thông tin vé vào màn thành công
  document.getElementById("ticket-type").textContent = ticketType.name;
  document.getElementById("ticket-qty").textContent = qty;
  document.getElementById("event-name").textContent = currentEvent.title;

  // Ẩn bước loading, hiện bước thành công
  document.getElementById("step-loading").classList.remove("active");
  document.getElementById("step-success").classList.add("active");

  // ----- 5. Lưu vé vào "Vé của tôi" (localStorage riêng, khác mockEvents) -----
  const myTickets = JSON.parse(localStorage.getItem("myTickets")) || [];

  for (let i = 0; i < qty; i++) {
    myTickets.push({
      ticketId: Date.now() + i, // tạo id tạm duy nhất
      eventId: currentEvent.id,
      eventTitle: currentEvent.title,
      ticketTypeName: ticketType.name,
      price: ticketType.price,
      tokenId: "0x" + Math.random().toString(16).slice(2, 10), // giả lập
      status: "minted",
      ownerId: loggedInUser.id,
      mintedAt: new Date().toISOString(),
      currentWalletAddress: walletAddress,
    });
  }

  localStorage.setItem("myTickets", JSON.stringify(myTickets));
  addSoldCount(ticketTypeId, qty);
}, 3000);
