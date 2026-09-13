//Đường dẫn lưu vào database
const prisma = require("../config/prisma");

async function getAllRequests(req, res) {
  try {
    //Lấy thông tin của organizer từ database
    const organizer = await prisma.role_requests.findMany({
      orderBy: {
        created_at: "desc",
      },
      //include: lấy kèm dữ liệu liên quan qua khóa ngoại.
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
    console.error(err);
    res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

//Hàm chấp thuận
async function approve(req, res) {
  try {
    // Lấy id từ URL do frontend gửi xuống
    //frontend gửi id xuống là chuỗi string
    const reqId = Number(req.params.id);

    //Truy cập database trả về object chứa tất cả thông tin của organizer
    const roleRequest = await prisma.role_requests.findUnique({
      where: { id: reqId },
    });

    if (!roleRequest) {
      return res.status(404).json({ message: "Not found" });
    }

    if (roleRequest.status != "pending" && roleRequest.status != "suspended") {
      return res
        .status(400)
        .json({ message: "Không thể phê duyệt với trang thái hiện tại" });
    }

    await prisma.$transaction(async (tx) => {
      //Đổi trạng thái sang approve
      await tx.role_requests.update({
        where: {
          id: reqId,
        },
        data: {
          status: "approved",
          reviewed_by: req.user.userId,
          reviewed_at: new Date(),
        },
      });

      //Đổi role trong bange users
      await tx.users.update({
        where: {
          id: roleRequest.user_id,
        },
        data: {
          role: "organizer",
        },
      });
    });

    res.status(200).json({ message: "Đã phê duyệt thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

//Hàm từ chối
async function reject(req, res) {
  try {
    // Lấy id từ URL do frontend gửi lên - params :id đã định nghĩa ở router và chuyển thành kiểu số
    //frontend gửi id xuống là chuỗi string - params chịu trách nhiệm hứng chuỗi string
    const reqId = Number(req.params.id);
    const { reason } = req.body;

    //Truy cập database trả về object chứa tất cả thông tin của organizer
    const roleRequest = await prisma.role_requests.findUnique({
      where: { id: reqId },
    });

    if (!roleRequest) {
      return res.status(404).json({ message: "Not found" });
    }

    if (roleRequest.status != "pending") {
      return res
        .status(400)
        .json({ message: "Không thể từ chối với trang thái hiện tại" });
    }
    await prisma.role_requests.update({
      where: {
        id: reqId,
      },
      data: {
        status: "rejected",
        rejection_reason: reason || null,
        reviewed_by: req.user.userId,
        reviewed_at: new Date(),
      },
    });
    res.status(200).json({ message: "Đã từ chối thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

//Hàm tạm ngưng hoạt động
async function suspend(req, res) {
  try {
    const reqId = Number(req.params.id);
    const { reason } = req.body;

    const roleRequest = await prisma.role_requests.findFirst({
      where: { id: reqId },
    });

    if (!roleRequest) {
      return res.status(400).json({ message: "Not found" });
    }
    if (roleRequest.status != "approved") {
      return res
        .status(400)
        .json({ message: "Không thể tạm ngưng với trạng thái hiện tại" });
    }

    await prisma.role_requests.create({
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
    res.status(200).json({ message: "Đã tạm ngưng thành công" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi kết nối server" });
  }
}


//Hàm xóa- Tối ưu truy vấn dữ liệu
async function remove(req, res) {
  try {
    const reqId = Number(req.params.id);

    const rsul = await prisma.role_requests.deleteMany({
      where: {
        id: reqId,
        status: "suspended",
      },
    });

    if (rsul.count === 0) {
      return res.status(400).json({
        message: "Không tìm thấy dữ liệu hoặc trạng thái không hợp lệ để xóa",
      });
    }

    return res.status(200).json({ message: "Đã xóa thành công" });
  } catch (error) {
    console.error("Lỗi khi xóa role request:", error);
    return res.status(500).json({ message: "Lỗi hệ thống" });
  }
}

module.exports = { getAllRequests, approve, reject, suspend, remove };
