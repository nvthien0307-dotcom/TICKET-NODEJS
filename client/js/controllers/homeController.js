const mockEvents = [
  {
    id: 1,
    title: "Coldplay Live 2026",
    location: "Sân vận động Quân Khu 7, TP.HCM",
    price: 100,
    img: "../../assets/images/1.jpg",
  },
  {
    id: 2,
    title: "World Championship 2026",
    location: "Nhà thi đấu Phú Thọ, TP.HCM",
    price: 50,
    img: "../../assets/images/2.jpg",
  },
  {
    id: 3,
    title: "EDM Night Festival 2026",
    location: "Phố đi bộ Nguyễn Huệ, TP.HCM",
    price: 80,
    img: "../../assets/images/3.jpg",
  },
];

const container = document.getElementById("event-list");

mockEvents.forEach((event) => {
  container.innerHTML += `<div class="col-md-4"> <a href="../event/detail.html?id=${event.id}" style=" text-decoration: none; color: white;">
            <div class="collection-card">
              <span class="collection-index">${event.id}</span>
              <img src="${event.img}" class="collection-avatar" alt="NFT" />
              <div class="flex-fill">
                <h5 class="collection-name">${event.title}</h5>
                <div class="d-flex justify-content-between collection-meta mt-1">
                  <span>Location:
                    <strong>${event.location}</strong></span>
                </div>
                <div class="d-flex justify-content-between collection-meta mt-1">
                  <span style="color: rgb(231, 137, 23);">Price: <strong>$${event.price}</strong></span>
                  <span class="collection-join-now">JOIN NOW</span>
                </div>
              </div>
            </div>
          </a></div>`;
});

//nạp register/login
fetch("../../components/auth-modal.html")
  .then((response) => response.text())
  .then((html) => {
    document.getElementById("auth-modal-placeholder").innerHTML = html;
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

//Nạp Footer dùng chung
fetch("../../components/footer-modal.html")
  .then((response) => response.text())
  .then((html) => {
    const footerPlaceholder = document.getElementById("footer-modal");
    if (footerPlaceholder) {
      footerPlaceholder.innerHTML = html;
      if (typeof renderFooter === "function") {
        renderFooter();
      }
    }
  });
