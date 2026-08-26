const jwt = require("jsonwebtoken");

function authMiddleware(req, res, next) {
  //Đọc http header có thuộc tính authorization
  //req.headers: Là một object chứa tất cả các HTTP Headers
  const authHeader = req.headers["authorization"];

  //Kiểm tra token có tồn tại hoặc có lỗi không
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Lỗi Token" });
  }
  //Hàm split cắt chuỗi tại vị trí khoảng trắng
  //trả về mảng chứa 2 phần tử [1] lấy phần tử tại index-1 => chuỗi vd
  //"Bearer eyJhbGciOiJIUzI1Ni..."
  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Lỗi token rỗng" });
  }

  try {
    //Hàm jwt.verify() giải mã + xác thực token, lấy lại dữ liệu đã nhúng
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    //Gắn thông tin đã được giải mã vào biến user
    //Để controllers sử dụng
    req.user = decoded;
    next();
  } catch (err) {
    // jwt.verify sẽ throw lỗi nếu token sai chữ ký hoặc đã hết hạn
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token đã hết hạn" });
    }
    return res.status(401).json({ message: "Token không hợp lệ" });
  }
}

module.exports = authMiddleware;
