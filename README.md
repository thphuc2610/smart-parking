# Hướng Dẫn Cài Đặt và Sử Dụng Hệ Thống Bãi Đỗ Xe Thông Minh (Smart Parking System)

Tài liệu này hướng dẫn chi tiết cách thiết lập, khởi chạy và sử dụng phần mềm.

## 1. Yêu cầu hệ thống (System Requirements)
Trước khi cài đặt, hãy đảm bảo máy tính của bạn đã cài đặt các phần mềm sau:
- **Node.js**: Phiên bản 16.x trở lên.
- **MongoDB**: Đã cài đặt MongoDB server chạy ở local (port mặc định `27017`) hoặc có một chuỗi kết nối (URI) tới MongoDB Atlas (Cloud).
- **Git** (Tuỳ chọn để tải code).

---

## 2. Hướng dẫn cài đặt (Installation)

Dự án này gồm 2 phần độc lập: **Backend** (Máy chủ API) và **Frontend** (Giao diện người dùng).

### Bước 2.1: Cài đặt Backend
1. Mở terminal/command prompt và di chuyển vào thư mục backend:
   ```bash
   cd smart-parking-system-backend
   ```
2. Cài đặt các thư viện phụ thuộc:
   ```bash
   npm install
   ```
3. Tạo file `.env` trong thư mục `smart-parking-system-backend` dựa trên mẫu sau:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/parking_system
   JWT_SECRET=mat_khau_bi_mat_jwt_cua_ban_12345
   EMAIL_USER=email_cua_ban@gmail.com
   EMAIL_PASS=mat_khau_ung_dung_gmail_cua_ban
   CORS_ORIGIN=http://localhost:3000
   ```
4. (Tuỳ chọn) Tạo dữ liệu mẫu ban đầu:
   ```bash
   npm run seed
   # Nếu muốn tạo tài khoản nhân viên dùng thử:
   npm run seed:staff-demo
   ```

### Bước 2.2: Cài đặt Frontend
1. Mở terminal/command prompt mới và di chuyển vào thư mục frontend:
   ```bash
   cd smart-parking-system-frontend
   ```
2. Cài đặt các thư viện phụ thuộc:
   ```bash
   npm install
   ```

---

## 3. Khởi chạy phần mềm (Running the Application)

Để phần mềm hoạt động, bạn cần **chạy song song** cả Backend và Frontend.

### Chạy Backend
Trong terminal ở thư mục `smart-parking-system-backend`:
```bash
npm start
# Hoặc chạy chế độ dev (tự động khởi động lại khi có thay đổi):
npm run dev
```
*(Backend sẽ chạy tại địa chỉ: `http://localhost:5000`)*

### Chạy Frontend
Trong terminal ở thư mục `smart-parking-system-frontend`, bạn có 2 lựa chọn:

**Lựa chọn 1: Chạy trên Trình duyệt Web (Web App)**
```bash
npm start
```
*(Ứng dụng web sẽ tự động mở tại địa chỉ: `http://localhost:3000`)*

**Lựa chọn 2: Chạy dưới dạng Ứng dụng Desktop (Electron App)**
```bash
npm run electron:dev
```
*(Một cửa sổ ứng dụng độc lập sẽ được mở ra)*

