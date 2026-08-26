
// lấy class PrismaClient từ package vừa cài. 
// Đây chính là "client tự động sinh ra" 
// sau khi bạn chạy npx prisma generate — nó đã biết sẵn cấu trúc bảng users 
// (và mọi bảng khác trong schema.prisma) 
// để cung cấp các hàm query tương ứng.
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
module.exports = prisma;
