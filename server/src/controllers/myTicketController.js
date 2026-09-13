const prisma = require("../config/prisma");
const QRCode = require("qrcode");

async function getInforTicket(req, res) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Vui lòng đăng nhập lại" });
    }

    const userTickets = await prisma.user_tickets.findMany({
      where: {
        user_id: Number(userId),
      },
      select: {
        id: true,
        quantity: true,
        total_price: true,
        tx_hash: true,
        status: true,
        created_at: true,
        events: {
          select: {
            title: true,
            start_time: true,
            location: true,
          },
        },
        ticket_types: {
          select: {
            name: true,
          },
        },
      },
    });

    // Nếu user chưa có vé nào thì trả về mảng rỗng
    if (!userTickets || userTickets.length === 0) {
      return res.status(200).json({ tickets: [] });
    }

    // Tạo QR cho từng vé bằng Promise.all thực hiện đồng thời nhiều tác vụ
    //fail toàn bộ nếu một cái bị từ chối thì dừng luôn
    //Dùng Promise.allSettled() chạy all trả về kết quả cho từng cái
    const ticketsWithQR = await Promise.all(
      userTickets.map(async (ticket) => {
        const qrCode = await QRCode.toDataURL(String(ticket.tx_hash), {
          errorCorrectionLevel: "H",
          width: 250,
          margin: 2,
        });

        return {
          ...ticket, // Trả về toàn bộ thông tin bao gồm events và ticket_types
          qrCode, // Thêm ảnh QR
        };
      }),
    );

    return res.status(200).json({ tickets: ticketsWithQR });
  } catch (err) {
    console.error("Lỗi lấy thông tin vé:", err);
    return res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

// async function transfer(req, res) {
//   try {
//     const userId = req.user?.userId;

//     if (!userId) {
//       return res.status(401).json({ message: "Vui lòng đăng nhập lại" });
//     }

//     const { ticketId, transferAddress, recipientAddress } = req.body;

//     // Kiểm tra đầu vào
//     if (!ticketId || !transferAddress || !recipientAddress) {
//       return res.status(400).json({ message: "Thiếu thông tin chuyển nhượng" });
//     }

//     if (transferAddress.toLowerCase() === recipientAddress.toLowerCase()) {
//       return res.status(400).json({ message: "Ví nhận phải khác ví chuyển" });
//     }

//     // Kiểm tra ví người nhận trong
//     const recipientUser = await prisma.users.findFirst({
//       where: {
//         wallet_address: {
//           equals: recipientAddress,
//           mode: "insensitive", // Tìm kiếm không phân biệt chữ hoa/thường
//         },
//       },
//     });

//     if (!recipientUser) {
//       return res
//         .status(400)
//         .json({ message: "Địa chỉ ví người nhận chưa đăng ký trong hệ thống" });
//     }

//     //Thực hiện chuyển nhượng
//     const transferTicket = await prisma.$transaction(async (tx) => {
//       //Tìm vé của user đang gửi
//       const ticket = await tx.user_tickets.findFirst({
//         where: {
//           id: Number(ticketId),
//           user_id: Number(userId),
//           wallet_address: {
//             equals: transferAddress,
//             mode: "insensitive",
//           },
//         },
//       });

//       if (!ticket) {
//         throw new Error("Vé không tồn tại hoặc bạn không phải chủ sở hữu");
//       }

//       //Cập nhật wallet_address và user_id sang người nhận
//       const updatedTicket = await tx.user_tickets.update({
//         where: {
//           id: Number(ticketId),
//         },
//         data: {
//           wallet_address: recipientUser.wallet_address,
//           user_id: recipientUser.id,
//         },
//       });

//       return updatedTicket;
//     });

//     return res.status(200).json({
//       result: transferTicket,
//       message: "Chuyển nhượng vé thành công",
//     });
//   } catch (err) {
//     console.error("Lỗi transfer:", err.message);
//     return res.status(500).json({
//       message: err.message.includes("không phải chủ sở hữu")
//         ? err.message
//         : "Lỗi hệ thống khi chuyển vé",
//     });
//   }
// }

module.exports = { getInforTicket };
