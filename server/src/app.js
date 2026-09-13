// Import Express để tạo Backend/API Server
const express = require("express");

// Import CORS để cho phép Frontend gọi API từ domain/port khác
const cors = require("cors");

// Tạo một Express Application
const app = express();

// Cho phép CORS
// Ví dụ: Frontend chạy localhost:5500
// Backend chạy localhost:3000
// → Frontend vẫn có thể gọi API Backend
app.use(cors());

// Cho phép Express đọc dữ liệu JSON từ request body
// Ví dụ:
// POST /api/events
app.use(express.json());

//Nhúng router vào
//Gắn tiền tố cho đường dẫn
const authRouter = require("./router/auth.router");
app.use("/api/auth", authRouter);

const adminRouter = require("./router/admin.router");
app.use("/api/admin", adminRouter);

const eventRouter = require("./router/event.router");
app.use("/api/events", eventRouter);

const userRouter = require("./router/user.router");
app.use("/api/users", userRouter);

const checkoutRouter = require("./router/checkOut.router");
app.use("/api/checkout", checkoutRouter);

const myTicketRouter = require("./router/myTicket.router");
app.use("/api/myticket", myTicketRouter);

// Route GET "/" để kiểm tra Backend có đang chạy hay không
// Khi truy cập: http://localhost:3000/
app.get("/", (req, res) => {
  // Backend trả về một chuỗi thông báo
  res.send("NFT Ticket API đang chạy");
});

// Export app để file server.js: có thể import và khởi động Server
// const app = require('./app');
//module đại diện cho app.js.exports ra để server thực thi. Xuất đối tượng app đã định nghĩa bên trên
module.exports = app;
