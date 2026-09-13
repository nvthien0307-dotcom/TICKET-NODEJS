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

// //Hàm sửa Full_name
// async function updateInffor(req, res) {
//   try {
//     const idUser = Number(req.params.id);
//     if (!idUser) {
//       return res.status(404).json({ message: "ID not found" });
//     }
//     const { full_name } = req.body;

//     //Toán tử typeof kiểm tra tất cả các kiểu dữ liệu
//     if (!full_name || typeof full_name != "string") {
//       return res.status(400).json({ message: "Vui lòng nhập tên hợp lệ" });
//     }
//     const clearName = full_name.trim();

//     if (clearName.length < 2 || clearName.length > 50) {
//       return res.status(400).json({ message: "Tên phải từ 2 đến 50 ký tự" });
//     }

//     await prisma.users.update({
//       where: {
//         id: idUser,
//       },
//       //data dùng để ghi dữ liệu vào DB
//       data: {
//         full_name: clearName,
//       },
//     });

//     res.status(200).json({ message: "Đổi tên Thành công" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Lỗi kết nối server" });
//   }
// }

// //Hàm thay đổi password
// async function changePassword(req, res) {
//   try {
//     const idUser = Number(req.params.id);
//     if (!idUser) {
//       return res.status(404).json({ message: "ID not found" });
//     }

//     const { password, newPassword, confirmPassword } = req.body;

//     //Kiểm tra xem người dùng có truyền đầy đủ các trường dữ liệu không
//     if (!password || !newPassword || !confirmPassword) {
//       return res
//         .status(400)
//         .json({ message: "Vui lòng nhập đầy đủ thông tin" });
//     }

//     const uppercase = /[A-Z]/;
//     const special = /[!@#$%^&*(),.?":{}|<>_]/;

//     if (newPassword.length < 6) {
//       return res
//         .status(400)
//         .json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });
//     }
//     //test() kiểm tra dữ liệu có giống mẫu đã cấu hình hay không
//     if (!uppercase.test(newPassword) || !special.test(newPassword)) {
//       return res.status(400).json({
//         message: "Mật khẩu Phải có ít nhất 1 chữ in hoa và 1 ký tự đặc biệt",
//       });
//     }
//     if (newPassword !== confirmPassword) {
//       return res.status(400).json({ message: "Mật khẩu xác nhận không khớp" });
//     }

//     const user = await prisma.users.findUnique({
//       where: { id: idUser },
//       select: {
//         password_hash: true,
//       },
//     });
//     if (!user) {
//       return res.status(404).json({ message: "Người dùng không tồn tại" });
//     }
//     //So sánh mật khẩu
//     const passwordValid = await bcrypt.compare(password, user.password_hash);
//     if (!passwordValid) {
//       return res.status(401).json({ message: "Mật khẩu hiện tại không đúng" });
//     }

//     //Kiểm tra mật khẩu mới không được trùng với mật khẩu cũ
//     const isSameAsOld = await bcrypt.compare(newPassword, user.password_hash);
//     if (isSameAsOld) {
//       return res.status(400).json({
//         message: "Mật khẩu mới không được trùng với mật khẩu hiện tại",
//       });
//     }

//     //Hash password mới ghi vào DB
//     const passwordHash = await bcrypt.hash(newPassword, 10);
//     await prisma.users.update({
//       where: {
//         id: idUser,
//       },
//       data: {
//         password_hash: passwordHash,
//       },
//     });

//     res.status(200).json({ message: "Đổi mật khẩu thành công" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Lỗi kết nối server" });
//   }
// }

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
