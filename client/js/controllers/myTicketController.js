//Render vé
async function getInforTicket() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Vui lòng đăng nhập lại UI");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/myticket", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    //Lấy data từ backend trả về
    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Không thể lấy danh sách vé");
      return;
    }
    const ticketInfor = await data.userTickets;
    const qrCode = await data.qrCode;

    // Nếu không có vé nào
    if (!ticketInfor || ticketInfor.length === 0) {
      document.getElementById("ticket-list").innerHTML = `
    <div class="col-12 text-center text-white py-5">
      <p>Bạn chưa sở hữu vé nào.</p>
    </div>
  `;
      return;
    }

    const html = ticketInfor
      .map((tk) => {
        //Rã thông tin từ backend trả về
        const status = tk.status;
        const ticketTypeName = tk.ticket_types.name;
        const eventTitle = tk.events.title;
        const startTime = tk.events.start_time;
        const location = tk.events.location;
        const txHash = tk.tx_hash;
        const quantity = tk.quantity;

        //render thông tin vé
        return `
          <div class="col-lg-4">
            <div class="nft-item">
              <!-- Khung hình vé Crystal Card -->
              <div class="crystal-card">
                <div class="card-img-wrapper">
                  <img src="../assets/images/hd.png" alt="NFT Ticket" />
                </div>
                <div class="card-inner-info text-center">
                  <div class="divider-line">
                    <span>${ticketTypeName}</span>
                  </div>
                 <span class="fw-bold badge bg-success"><i class="fa-solid fa-circle-check me-1"></i>${status}</span>
                </div>
              </div>

              <!-- Thông tin chi tiết vé bên dưới -->
              <div class="nft-meta mt-3 text-white">
                <h5 class="fw-bold text-truncate mb-2">${eventTitle}</h5>

                <div class="text-secondary small mb-3">
                  <i class="fa-regular fa-calendar-check me-2 text-primary"></i>${startTime}
                </div>
                <div class="text-secondary small mb-3">
                  <i class="fa-solid fa-location-dot me-2 text-danger"></i>${location}
                </div>

                <div class="d-flex justify-content-between align-items-center mb-2">
                  <p style="font-size: 0.75rem; color: rgba(239, 167, 13, 0.879)">
                    TxHash: <span class="fw-bold">${txHash}</span>
                  </p>
                  <p style="font-size: 0.75rem; color: rgba(239, 167, 13, 0.879);">
                    Quantity: ${quantity} </p>
                </div>

                  <div class="d-flex justify-content-between align-items-center mb-bnt">
                  <p>
                    <button
                      class="collection-btn"
                      data-bs-toggle="modal"
                      data-bs-target="#qrModal"
                      onclick="showQR('${eventTitle}', '${qrCode}', '${ticketTypeName}', '${txHash}')"
                    >
                      <i class="fa-solid fa-qrcode me-1"></i> Use
                    </button>
                  </p>

                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    document.getElementById("ticket-list").innerHTML = html;
  } catch (err) {
    console.error("Lỗi khi gọi API lấy danh sách vé:", err);
    alert("Lỗi kết nối server");
  }
}

//Hàm show QR được gọi khi bấm vào nút Use trên vé
function showQR(title, qrBase64, typeName, txHash) {
  //Tìm các phần tử trên Modal
  const modalEventTitle = document.getElementById("modalEventTitle");
  const modalTicketBadge = document.getElementById("modalTicketBadge");
  const modalQrImage = document.getElementById("modalQrImage");
  const modalTicketId = document.getElementById("modalTicketId");

  if (modalEventTitle) modalEventTitle.textContent = title;
  if (modalTicketBadge) modalTicketBadge.textContent = typeName;
  if (modalQrImage) modalQrImage.src = qrBase64;
  if (modalTicketId) modalTicketId.textContent = txHash;
}

document.addEventListener("DOMContentLoaded", () => {
  getInforTicket();
});
