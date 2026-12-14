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

    //Tạo QRcode theo từng từng vé
    // const ticketsWithQR = await Promise.all(
    //   userTickets.map(async (ticket) => {
    //     const qrCode = await QRCode.toDataURL(String(ticket.tx_hash), {
    //       errorCorrectionLevel: "H",
    //       width: 250,
    //       margin: 2,
    //     });

    //     return {
    //       ...ticket,
    //       qrCode,
    //     };
    //   }),
    // );
    const qrCode = await QRCode.toDataURL(String(userTickets[0].tx_hash), {
      errorCorrectionLevel: "H",
      width: 250,
      margin: 2,
    });

    return res.status(200).json({ userTickets, qrCode });
  } catch (err) {
    console.error("Lỗi lấy thông tin vé:", err);
    return res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

module.exports = { getInforTicket };
