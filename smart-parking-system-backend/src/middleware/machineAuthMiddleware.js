/**
 * Middleware để xác thực các yêu cầu từ máy/script AI (Machine-to-Machine)
 * Sử dụng API Key đơn giản để bảo mật
 */
const machineAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  // Bạn có thể lưu API_KEY trong file .env để bảo mật hơn
  const VALID_API_KEY = process.env.AI_API_KEY || 'smart-parking-ai-secret-key';

  if (!apiKey || apiKey !== VALID_API_KEY) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or missing AI API Key'
    });
  }

  // Gán thông tin user giả lập cho AI để persistEvent không bị lỗi
  req.user = {
    userId: null,
    role: 'ai_worker',
    name: 'YOLOv5 Service'
  };

  next();
};

module.exports = machineAuth;
