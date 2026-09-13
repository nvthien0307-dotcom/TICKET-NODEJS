// Đường dẫn truy cập vào database
const prisma = require("../config/prisma");

//Hàm tạo event
async function createEvent(req, res) {
  try {
    // Lấy role của organizer
    const organizerRole = req.user?.role;
    if (organizerRole !== "organizer") {
      return res
        .status(403)
        .json({ message: "Chỉ Organizer mới tạo được event" });
    }

    // Dữ liệu frontend gửi xuống
    const {
      title,
      description,
      location,
      banner_image,
      start_time,
      end_time,
      ticket_types,
    } = req.body;

    const clearTitle = title?.trim();
    const clearDescription = description?.trim();
    const clearLocation = location?.trim();
    const clearBannerImage = banner_image?.trim();
    const newDateStartTime = new Date(start_time);
    const newDateEndTime = new Date(end_time);

    // Validate thông tin chung
    if (
      //isNaN kiêm tra xem có phải là số hay không, nếu không phải là số thì trả về true
      !clearTitle ||
      !clearDescription ||
      !clearLocation ||
      !clearBannerImage ||
      isNaN(newDateStartTime.getTime()) ||
      isNaN(newDateEndTime.getTime())
    ) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin" });
    }

    if (newDateEndTime <= newDateStartTime) {
      return res.status(400).json({ message: "Thời gian không hợp lệ" });
    }

    // Kiểm tra mảng loại vé
    if (!Array.isArray(ticket_types) || ticket_types.length === 0) {
      return res.status(400).json({ message: "Vui lòng nhập loại vé" });
    }

    // Check vé có bị lỗi không
    //Hàm some kiểm tra phần tử trong mảng nếu có 1 thỏa điều điệu trả về true
    //isNaN bắt buộc nhập số
    const invalidTicket = ticket_types.some(
      (ticket) =>
        !ticket.name?.trim() ||
        isNaN(Number(ticket.price)) ||
        Number(ticket.price) < 0 ||
        isNaN(Number(ticket.total_quantity)) ||
        Number(ticket.total_quantity) <= 0,
    );

    if (invalidTicket) {
      return res
        .status(400)
        .json({ message: "Thông tin loại vé không hợp lệ" });
    }

    // Check trùng thời gian và địa điểm từ database
    const existingEvent = await prisma.events.findFirst({
      where: {
        location: {
          equals: clearLocation, // Dùng biến sạch đã trim
          mode: "insensitive",
        },
        start_time: newDateStartTime,
      },
    });

    if (existingEvent) {
      return res
        .status(400)
        .json({ message: "Sự kiện bị trùng thời gian và địa điểm" });
    }

    // Lấy id người dùng đã xác thực
    //Để tạo event biết event này của ai, vì event có thuộc tính organizer_id là khóa ngoại liên kết với bảng users
    //req.user.userId -> userId phải trungd tên với key đã tạo JWT bên hàm login
    const organizerId = req.user.userId;
    if (!organizerId) {
      return res.status(401).json({
        message:
          "Token không chứa ID người dùng hợp lệ. Vui lòng đăng nhập lại!",
      });
    }

    // Thực thi transaction
    const newEvent = await prisma.$transaction(async (tx) => {
      const createdEvent = await tx.events.create({
        data: {
          organizer_id: organizerId,
          title: clearTitle,
          description: clearDescription,
          location: clearLocation,
          banner_image: clearBannerImage,
          start_time: newDateStartTime,
          end_time: newDateEndTime,
          is_published: true,
        },
      });

      //createMany sẽ tạo nhiều bản ghi cùng lúc, giảm số lần gọi database
      await tx.ticket_types.createMany({
        data: ticket_types.map((ticket) => ({
          event_id: createdEvent.id,
          name: ticket.name.trim(),
          price: Number(ticket.price),
          total_quantity: Number(ticket.total_quantity),
          features: ticket.features || null,
        })),
      });

      return createdEvent;
    });

    //Trả data về cho frontend
    return res.status(201).json({
      message: "Tạo event thành công",
      data: newEvent,
    });
  } catch (err) {
    console.error("Lỗi tạo event:", err);
    return res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

//Hàm lấy id event cho trang detailEvent
async function getEventById(req, res) {
  try {
    const eventId = Number(req.params.id);

    const eventRequest = await prisma.events.findUnique({
      where: { id: eventId },
      include: {
        ticket_types: true,
      },
    });
    const remaining =
      eventRequest.ticket_types.total_quantity -
      eventRequest.ticket_types.sold_quantity;

    if (!eventRequest) {
      return res.status(404).json({ message: "not found" });
    }

    res.status(200).json({ event: eventRequest, remaining: remaining });
  } catch (err) {
    console.error("Lỗi tạo event:", err);
    return res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

//Hàm lấy event để hiện lên trang chủ
async function getAllEvent(req, res) {
  try {
    const event = await prisma.events.findMany({
      orderBy: {
        created_at: "desc",
      },
      where: {
        is_published: true,
      },
      include: {
        ticket_types: true,
      },
    });

    //Lấy giá thấp nhất
    const eventMinPrice = event.map((ev) => {
      const price = ev.ticket_types.map((p) => Number(p.price));
      const minPrice = Math.min(...price);

      return {
        ...ev,
        minPrice: minPrice,
      };
    });
    // Lấy giá thấp nhất cách 2
    // const eventMinPrice = events.map((ev) => ({
    //   ...ev,
    //   min_price: ev.ticket_types.length
    //     ? Math.min(...ev.ticket_types.map((t) => Number(t.price)))
    //     : 0,
    // }));

    res.status(200).json({ event: eventMinPrice });
  } catch (err) {
    return res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

module.exports = { createEvent, getEventById, getAllEvent };
