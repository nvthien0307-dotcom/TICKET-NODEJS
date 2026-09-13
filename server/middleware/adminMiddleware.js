function adminMiddleware(req, res, next) {
  const adminRole = req.user.role;
  if (adminRole !== "admin") {
    return res.status(403).json({ message: "Chỉ admin mới có quyền truy cập" });
  }
  next();
}
module.exports = adminMiddleware;
