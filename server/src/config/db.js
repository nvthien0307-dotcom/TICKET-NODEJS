// Import Pool từ thư viện pg
// Pool dùng để quản lý một nhóm (pool) các kết nối
// đến PostgreSQL database.
const { Pool } = require("pg");

// Tạo một connection pool
// Thông tin kết nối được lấy từ biến môi trường
// trong file .env thông qua process.env
const pool = new Pool({
  // Địa chỉ máy chủ PostgreSQL
  host: process.env.DB_HOST,

  // Port PostgreSQL
  // Thông thường PostgreSQL sử dụng port 5432
  port: process.env.DB_PORT,

  // Tên database cần kết nối
  database: process.env.DB_NAME,

  // Username đăng nhập PostgreSQL
  user: process.env.DB_USER,

  // Password đăng nhập PostgreSQL
  password: process.env.DB_PASSWORD,
});

// Export connection pool
// để các file khác trong Backend có thể import
// và sử dụng pool để query database.
module.exports = pool;
