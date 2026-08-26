// // Đọc file .env và đưa các biến môi trường trong đó
// // vào process.env
// // Ví dụ file .env:
// // PORT=5000
// // Sau khi config:
// // process.env.PORT === "5000"
// require("dotenv").config();

// // Import Express App đã được cấu hình trong ./src/app
// // app.js thường chứa:
// // - express()
// // - cors()
// // - express.json()
// // - các routes
// const app = require("./src/app");

// // Lấy PORT từ biến môi trường trong file .env
// // Nếu .env không có PORT thì sử dụng port mặc định là 3000
// // Ví dụ:
// // .env có PORT=5000 → PORT = 5000
// // Không có PORT       → PORT = 3000
// const PORT = process.env.PORT || 3000;

// // Khởi động HTTP Server
// // Server sẽ lắng nghe các request tại PORT đã xác định
// app.listen(PORT, () => {
//   // Thông báo cho biết Server đã khởi động thành công
//   console.log(`Server đang chạy tại http://localhost:${PORT}`);
// });

// //server lấy app.js đã cấu hình chọn PORT để khởi dộng server

require("dotenv").config();
const app = require("./src/app");
const prisma = require("./src/config/prisma");

const PORT = process.env.PORT || 3000;

async function testPrisma() {
  try {
    const users = await prisma.user.findMany();
    console.log("Kết nối Prisma thành công. Số user hiện có:", users.length);
  } catch (err) {
    console.error("Kết nối Prisma thất bại:", err.message);
  }
}

testPrisma();

app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
