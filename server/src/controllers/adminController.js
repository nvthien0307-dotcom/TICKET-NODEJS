// Đường dẫn lưu vào database
const BaseController = require("../controllers/class/BaseController");

class AdminController extends BaseController {
  constructor() {
    super();
  }

  // 1. Lấy tất cả request
  getAllRequests = async (req, res) => {
    try {
      const organizer = await this.prisma.role_requests.findMany({
        orderBy: {
          created_at: "desc",
        },
        include: {
          users_user_id: {
            select: {
              id: true,
              full_name: true,
              email: true,
              role: true,
            },
          },
        },
      });

      return res.status(200).json({ request: organizer });
    } catch (err) {
      return this.handleError(res, err);
    }
  };

  // 2. Hàm chấp thuận
  approve = async (req, res) => {
    try {
      const reqId = Number(req.params.id);

      const roleRequest = await this.prisma.role_requests.findUnique({
        where: { id: reqId },
      });

      if (!roleRequest) {
        return this.notFound(res); // Tận dụng BaseController
      }

      if (
        roleRequest.status != "pending" &&
        roleRequest.status != "suspended"
      ) {
        return res
          .status(400)
          .json({ message: "Không thể phê duyệt với trạng thái hiện tại" });
      }

      await this.prisma.$transaction(async (tx) => {
        await tx.role_requests.update({
          where: { id: reqId },
          data: {
            status: "approved",
            reviewed_by: req.user.userId,
            reviewed_at: new Date(),
          },
        });

        await tx.users.update({
          where: { id: roleRequest.user_id },
          data: { role: "organizer" },
        });
      });

      return res.status(200).json({ message: "Đã phê duyệt thành công" });
    } catch (err) {
      return this.handleError(res, err); // Tận dụng BaseController
    }
  };

  // 3. Hàm từ chối
  reject = async (req, res) => {
    try {
      const reqId = Number(req.params.id);
      const { reason } = req.body;

      const roleRequest = await this.prisma.role_requests.findUnique({
        where: { id: reqId },
      });

      if (!roleRequest) {
        return this.notFound(res); // Tận dụng BaseController
      }

      if (roleRequest.status != "pending") {
        return res
          .status(400)
          .json({ message: "Không thể từ chối với trạng thái hiện tại" });
      }

      await this.prisma.role_requests.update({
        where: { id: reqId },
        data: {
          status: "rejected",
          rejection_reason: reason || null,
          reviewed_by: req.user.userId,
          reviewed_at: new Date(),
        },
      });

      return res.status(200).json({ message: "Đã từ chối thành công" });
    } catch (err) {
      return this.handleError(res, err);
    }
  };

  // 4. Hàm tạm ngưng hoạt động
  suspend = async (req, res) => {
    try {
      const reqId = Number(req.params.id);
      const { reason } = req.body;

      const roleRequest = await this.prisma.role_requests.findFirst({
        where: { id: reqId },
      });

      if (!roleRequest) {
        return this.notFound(res); // Tận dụng BaseController
      }
      if (roleRequest.status != "approved") {
        return res
          .status(400)
          .json({ message: "Không thể tạm ngưng với trạng thái hiện tại" });
      }

      await this.prisma.role_requests.create({
        data: {
          user_id: roleRequest.user_id,
          requested_role: "organizer",
          status: "suspended",
          company_name: roleRequest.company_name,
          tax_code: roleRequest.tax_code,
          rejection_reason: reason || null,
          reviewed_by: req.user.userId,
          reviewed_at: new Date(),
        },
      });

      return res.status(200).json({ message: "Đã tạm ngưng thành công" });
    } catch (err) {
      return this.handleError(res, err);
    }
  };
}

module.exports = new AdminController();
