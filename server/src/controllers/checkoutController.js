//Đường dẫn truy cập database
const prisma = require("../config/prisma");
const crypto = require("crypto");

//Hàm tính tổng lượng vé mua
async function checkOut(req, res) {
  try {
    //Dùng ? đẻ trả về null hoặc undefined không ngưng chương trình
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Vui long đăng nhập lại" });
    }

    //Dũ liệu frontend gửi xuống
    const { ticketId, quantity } = req.body;

    // Kiểm tra dữ liệu đầu vào
    if (!ticketId || !quantity || Number(quantity) <= 0) {
      return res.status(400).json({ message: "Vé mua không hợp lệ" });
    }

    if (Number(quantity) > 10) {
      return res
        .status(400)
        .json({ message: "Số lượng vé mua không được quá 10 vé" });
    }

    //Truy vấn databse lấy thông tin
    const [user, ticketType] = await Promise.all([
      prisma.users.findUnique({
        where: { id: userId },
        select: {
          balance: true,
        },
      }),
      prisma.ticket_types.findUnique({
        where: { id: ticketId },
      }),
    ]);

    //Check tồn tại user
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }
    if (!ticketType) {
      return res.status(404).json({ message: "Không tìm thấy loại vé" });
    }

    //Kiểm tra số lượng vé
    const remaining_ticket =
      ticketType.total_quantity - ticketType.sold_quantity;

    if (remaining_ticket < Number(quantity)) {
      return res.status(400).json({ message: "Số lượng vé còn lại không đủ" });
    }

    //tính tổng tiền
    const totalPrice = ticketType.price * Number(quantity);

    //Kiểm tra số dư
    if (user.balance < totalPrice) {
      return res.status(400).json({ message: "Số dư không đủ" });
    }

    //Tạo hash vé
    const tx_hash = "0x" + crypto.randomBytes(6).toString("hex");

    //Tạo vé
    const rsl = await prisma.$transaction(async (tx) => {
      const createdTicket = await tx.user_tickets.create({
        data: {
          user_id: Number(userId),
          event_id: ticketType.event_id,
          ticket_type_id: ticketType.id,
          quantity: Number(quantity),
          total_price: totalPrice,
          tx_hash: tx_hash,
          status: "valid",
          created_at: new Date(),
        },
      });

      //Update số lượng vé
      await tx.ticket_types.update({
        where: { id: Number(ticketId) },
        data: {
          sold_quantity: {
            increment: Number(quantity), //increment là tăng giá trị theo value(quantity)
          },
        },
      });

      //Trừ tiền tài khoản người mua
      const updateBalance = await tx.users.update({
        where: {
          id: Number(userId),
        },
        data: {
          balance: {
            decrement: totalPrice, //decrement là giảm giá trị theo value(totalPrice)
          },
        },
      });
      return { ticket: createdTicket, newbalance: updateBalance };
    });

    //Trả kết quả về frontend
    res.status(200).json({
      ticket: rsl.ticket,
      newbalance: rsl.newbalance,
      message: "Mua vé thành công",
    });
  } catch (error) {
    //log ra terminal
    console.error(error);
    return res.status(500).json({ message: "Lỗi server khi mua vé BE" });
  }
}
module.exports = { checkOut };
