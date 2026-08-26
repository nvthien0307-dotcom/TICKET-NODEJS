//dùng chung
async function loadComponents(filePath, placeholderId) {
  try {
    // Gửi yêu cầu tải file tại đường dẫn filePath
    const response = await fetch(filePath);

    // Nếu tải thất bại, chủ động "throw" (ném) 1 lỗi ra
    // lập tức nhảy xuống khối catch bên dưới, bỏ qua các dòng còn lại trong try
    if (!response.ok) {
      throw new Error("Không thể tải components");
    }

    //chuyển file html thành dạng chữ
    const html = await response.text();

    const placeholder = document.getElementById(placeholderId);

    if (!placeholder) {
      return;
    }

    // Tìm trên trang thẻ HTML nào có id trùng với giá trị placeholderId
    // Nếu không tìm thấy, trả về null
    placeholder.innerHTML = html;
  } catch (error) {
    //Có lỗi trên try thì chạy catch in ra thông báo
    console.error("Lỗi nạp component", error);
  }
}
//Gọi hàm truyền đường dẫn cho tham số
loadComponents("../components/navbar-modal.html", "navbar-placeholder");
loadComponents("../components/footer-modal.html", "footer-placeholder");
loadComponents("../components/auth-modal.html", "auth-placeholder");
