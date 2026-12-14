const prisma = require("../../config/prisma");

class BaseController {
  constructor() {
    this.prisma = prisma;
  }

  handleError(res, error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }

  notFound(res) {
    return res.status(404).json({ message: "Không tìm thấy dữ liệu" });
  }

  badRequest(res) {
    return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
  }
}

module.exports = BaseController;
