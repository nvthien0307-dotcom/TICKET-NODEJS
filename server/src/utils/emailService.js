const { Resend } = require("resend");

// Khởi tạo Resend với API Key từ file .env
const resend = new Resend(process.env.RESEND_API_KEY);

const sendOtpEmail = async (toEmail, otpCode) => {
  try {
    const data = await resend.emails.send({
      // Khi chưa xác minh tên miền, bắt buộc dùng email mặc định này của Resend
      from: "Acme <onboarding@resend.dev>",
      to: [toEmail],
      subject: "Mã xác nhận đăng ký tài khoản",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Chào mừng bạn đến với Mạng xã hội Mini!</h2>
          <p>Mã xác thực (OTP) để hoàn tất đăng ký tài khoản của bạn là:</p>
          <h1 style="color: #4CAF50; letter-spacing: 5px;">${otpCode}</h1>
          <p>Mã này có hiệu lực trong vòng 5 phút. Vui lòng không chia sẻ mã này cho bất kỳ ai.</p>
        </div>
      `,
    });

    console.log("Đã gửi email thành công:", data.id);
    return data;
  } catch (error) {
    console.error("Lỗi khi gửi email:", error);
    throw error;
  }
};

module.exports = { sendOtpEmail };
