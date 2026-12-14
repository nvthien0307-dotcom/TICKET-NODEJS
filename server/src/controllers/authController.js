//Import thư viện bcrypt hash password
const bcrypt = require("bcrypt");
//Import thư viện jsonewbtoken tạo token xác thực
const jwt = require("jsonwebtoken");
//Đường dẫn lưu vào database
const prisma = require("../config/prisma");

//hàm register
async function register(req, res) {
  try {
    //Kỹ thuật Object Destrucring(phân rã đối tượng của ES6)
    //req.body là đối tượng chứa all thông tin từ frontend gửi lên
    const {
      email,
      password,
      confirmPassword,
      full_name,
      agreedTerms,
      wants_organizer,
      company_name,
      tax_code,
    } = req.body;

    //clear dữ liệu
    const clearEmail = email?.trim();
    const clearFullname = full_name?.trim();
    const clearCompanyName = company_name?.trim();
    const clearTaxCode = tax_code?.trim();

    //Ký tự đặc biệt
    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const uppercase = /[A-Z]/;
    const special = /[!@#$%^&*(),.?":{}|<>_]/;
    const taxCodeFormat = /^\d{10}(-\d{3})?$/;

    //Truy cập databse bằng ORM. Hàm findUnique chỉ chọn những có thuộc tính Unique hoặc Primary Key
    //Lấy dữ liệu trong data base theo email, trả về 1 object đầy đủ thuộc tính của email đó
    const existingEmail = await prisma.users.findUnique({ where: { email } });

    //Kiểm tra điều kiện
    if (!email || !password || !full_name) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin" });
    }
    if (clearFullname.length < 2 || clearFullname.length > 50) {
      return res.status(400).json({ message: "Tên phải từ 2 đến 50 ký tự" });
    }
    if (!emailFormat.test(clearEmail)) {
      return res.status(400).json({ message: "Email không đúng định dạng" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Mật khẩu phải có ít nhất 6 ký tự" });
    }

    //test() kiểm tra dữ liệu có giống mẫu đã cấu hình hay không
    if (!uppercase.test(password) || !special.test(password)) {
      return res.status(400).json({
        message: "Mật khẩu Phải có ít nhất 1 chữ in hoa và 1 ký tự đặc biệt",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Mật khẩu xác nhận không khớp" });
    }

    //Check email trùng
    if (existingEmail) {
      return res.status(400).json({ message: "Email đã tồn tại" });
    }

    //Truy cập database
    const existingTax_code = await prisma.role_requests.findFirst({
      where: {
        tax_code: tax_code,
      },
      select: { id: true },
    });

    if (wants_organizer === true) {
      if (!clearCompanyName || !clearTaxCode) {
        return res
          .status(400)
          .json({ message: "Nhập tên công ty hoặc mã số thuế" });
      }

      if (!taxCodeFormat.test(clearTaxCode)) {
        return res.status(400).json({ message: "Mã số thuế không hợp lệ" });
      }
      if (existingTax_code) {
        return res.status(400).json({ message: "Mã số thuế đã tồn tại" });
      }
    }

    if (!agreedTerms) {
      return res
        .status(400)
        .json({ message: "Đồng ý điều khoản trước khi đăng ký" });
    }

    //Hash  password. (password, 10) là thuật toán chạy lặp lại 2^10 lần
    // để cho ra hash ngẫu nhiên. 10 là chuẩn hiện nay
    const password_hash = await bcrypt.hash(password, 10);

    //Tạo User mới
    //Transaction (Giao dịch) là một cơ chế  =>
    // gom nhiều câu lệnh Database lại thành một khối. 1 là tất cả phải đúng 2 không có gì đúng
    const newUser = await prisma.$transaction(async (tx) => {
      //Tạo 3 trường dữ liệu vào database
      const buyer = await tx.users.create({
        data: { email, password_hash, full_name },
      });
      let organizerUser = null;
      if (wants_organizer == true) {
        organizerUser = await tx.role_requests.create({
          data: {
            user_id: buyer.id,
            requested_role: "organizer",
            company_name,
            tax_code,
          },
        });
      }
      return { buyer, organizerUser };
    });

    res.status(201).json({
      message: wants_organizer
        ? "Đăng ký thành công, yêu cầu làm Organizer đang chờ duyệt"
        : "Đăng ký thành công",
      user: {
        id: newUser.buyer.id,
        email: newUser.buyer.email,
        full_name: newUser.buyer.full_name,
      },
      role_request: newUser.organizerUser
        ? {
            status: newUser.organizerUser.status,
            company_name: newUser.organizerUser.company_name,
            tax_code: newUser.organizerUser.tax_code,
          }
        : null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
}

//Hàm login
async function login(req, res) {
  try {
    const { email, password, agreedTermsLogin } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin" });
    }
    //Truy cập databse bằng ORM. Hàm findUnique chỉ chọn những có thuộc tính Unique hoặc Primary Key
    //Lấy dữ liệu trong database theo email, trả về 1 object đầy đủ thuộc tính của email đó
    const emailUser = await prisma.users.findUnique({ where: { email } });

    if (!emailUser) {
      return res.status(401).json({ message: "Tài khoản không tồn tại" });
    }

    const passwordValid = await bcrypt.compare(
      password,
      emailUser.password_hash,
    );

    if (!passwordValid) {
      return res.status(401).json({ message: "Sai email hoặc mật khẩu" });
    }

    //Truy vấn databse gán kết quả trả về cho statusOrganizer
    //Hàm findFirst({..}) Tìm và lấy ra đúng 1 dòng (bản ghi) đầu tiên trong Database thỏa mãn điều kiện.
    //Hàm findMany lấy nhiều
    const statusOrganizer = await prisma.role_requests.findFirst({
      //Lấy thông tin user theo id
      where: {
        user_id: emailUser.id,
      },
      //sắp xếp thời gian tạo giảm dần để lấy request mới nhất
      orderBy: { created_at: "desc" },
    });

    if (statusOrganizer) {
      if (statusOrganizer.status === "pending") {
        return res.status(403).json({
          message: "Tài khoản chưa được phê duyệt. Đăng nhập lại sau",
        });
      }
      if (statusOrganizer.status === "rejected") {
        return res.status(403).json({
          message: "Tài khoản đã bị từ chối. Liên hệ hotline đề được hỗ trợ",
        });
      }
      if (statusOrganizer.status === "suspended") {
        return res.status(403).json({
          message: "Tài khoản bị tạm ngưng. Liên hệ hotline đề được hỗ trợ",
        });
      }
    }

    if (!agreedTermsLogin) {
      return res
        .status(400)
        .json({ message: "Đồng ý điều khoản trước khi đăng ký" });
    }

    //Hàm jwt.sign()nhúng dữ liệu vào tạo token khi đăng nhập
    const token = jwt.sign(
      { userId: emailUser.id, role: emailUser.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    //Trả dữ liệu về frontend
    res.status(200).json({
      message: "Đăng nhập thành công",
      token,
      user: {
        id: emailUser.id,
        email: emailUser.email,
        full_name: emailUser.full_name,
        role: emailUser.role,
        wallet: emailUser.wallet_address,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

async function getMe(req, res) {
  try {
    //Lấy id user từ middleware chạy trước
    //biến userId bên phải là tên field tạo bởi jwt khi đăng nhập
    const userId = req.user.userId;

    //truy cập dattabase tìm lại user theo id
    const user = await prisma.users.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy user" });
    }

    res.status(200).json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi kết nối server" });
  }
}

module.exports = { register, login, getMe };
