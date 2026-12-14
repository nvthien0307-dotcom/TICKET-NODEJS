const prisma = require("../config/prisma");
//Import thư viện bcrypt hash password
const bcrypt = require("bcrypt");
//Import thư viện jsonewbtoken tạo token xác thực
const jwt = require("jsonwebtoken");
//Import crypto
const crypto = require("crypto");

//Hàm lấy dữ liệu từ DB
async function getInfor(req, res) {
  try {
    const userId = req.user.userId;

    const idInfor = await prisma.users.findUnique({
      where: {
        id: userId,
      },
      //Select dùng để truy vấn lấy ra
      select: {
        full_name: true,
        email: true,
        role: true,
        balance: true,
        wallet_address: true,
      },
    });

    if (!idInfor) {
      //Lỗi tìm không thấy 404
      return res.status(404).json({ message: "Id not found" });
    }
    let organizerInfor = null;
    if (idInfor.role === "organizer") {
      organizerInfor = await prisma.role_requests.findFirst({
        where: {
          user_id: userId,
        },
        orderBy: {
          created_at: "desc",
        },
        //cú pháp select phải có true là lấy false bỏ qua
        select: {
          company_name: true,
          tax_code: true,
        },
      });

      if (!organizerInfor) {
        //Tìm không thấy 404
        return res.status(404).json({ message: "Infor not found" });
      }
    }

    return res.status(200).json({
      user: idInfor,
      organizer: organizerInfor,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

//Hàm tạo ví
async function createWallet(req, res) {
  try {
    const userId = req.user?.userId || req.user?.id;

    // 1. Truy vấn database lấy wallet_address
    const user = await prisma.users.findUnique({
      where: { id: Number(userId) },
      select: { wallet_address: true },
    });

    //Báo lỗi khi wallet_address KHÁC null / có giá trị
    if (user?.wallet_address) {
      return res.status(400).json({ message: "Tài khoản đã có ví" });
    }

    // 2. Tạo wallet address 160-bit hex
    const userWallet = "0x" + crypto.randomBytes(20).toString("hex");

    // 3. Cập nhật vào DB
    const record = await prisma.users.update({
      where: { id: Number(userId) },
      data: { wallet_address: userWallet },
      select: { wallet_address: true },
    });

    return res.status(200).json({
      message: "Tạo ví thành công",
      walletAddress: record.wallet_address,
    });
  } catch (error) {
    console.error("Lỗi createWallet:", error);
    return res.status(500).json({ message: "Lỗi server khi tạo ví" });
  }
}

//Hàm deposit
async function deposit(req, res) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ message: "Vui lòng đăng nhập lại" });
    }
    const { amount } = req.body;

    const amountNumber = Number(amount);

    if (!amountNumber || amountNumber <= 0 || amountNumber > 100000000) {
      return res.status(400).json({ message: "Số tiền nạp không hợp lệ" });
    }

    const user = await prisma.users.findUnique({
      where: { id: Number(userId) },
      select: { wallet_address: true },
    });

    if (!user?.wallet_address) {
      return res
        .status(400)
        .json({ message: "Vui lòng tạo ví trước khi nạp tiền" });
    }

    const userBalance = await prisma.users.update({
      where: { id: Number(userId) },
      data: {
        balance: {
          increment: amountNumber,
        },
      },
      select: {
        id: true,
        balance: true,
        wallet_address: true,
      },
    });

    res.status(200).json({
      message: `Nạp thành công ${amountNumber} USDC `,
      balance: userBalance,
    });
  } catch (error) {
    return res.status(500).json({ message: "Lỗi server khi nạp tiền" });
  }
}

module.exports = { getInfor, createWallet, deposit };
