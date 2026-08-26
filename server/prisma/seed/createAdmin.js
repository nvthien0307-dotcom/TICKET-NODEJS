//nạp biến môi trường từ file .env
require("dotenv").config();
const bcrypt = require("bcrypt");
const prisma = require("../../src/config/prisma");

async function createAdmin() {
  const email = "nvthien.0307@gmail.com";
  const password = "111111";
  const password_hash = await bcrypt.hash(password, 10);

  //Dùng prisma chèn insert vào bảng users trong databse
  const admin = await prisma.users.create({
    data: {
      email,
      password_hash,
      full_name: "MrThien",
      role: "admin",
    },
  });

  console.log("Tạo admin thành công: ", admin.email);
}
createAdmin()
  .catch((err) => console.error("Lỗi", err))
  .finally(() => process.exit());

//Xét duyệt organizer
//   await prisma.$transaction(async (tx) => {
//   await tx.role_requests.update({
//     where: { id: requestId },
//     data: { status: 'approved', reviewed_by: adminId, reviewed_at: new Date() },
//   });

//   await tx.users.update({
//     where: { id: userId },
//     data: { role: 'organizer' },   // ← ĐÂY, lúc này role mới thực sự đổi
//   });
// });
