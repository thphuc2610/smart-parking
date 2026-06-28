const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function cleanup() {
  console.log('🚀 Đang bắt đầu dọn dẹp hệ thống...');
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-parking');
    console.log('✅ Đã kết nối MongoDB.');

    // 1. Xóa dữ liệu các bảng
    const collections = ['parkingsessions', 'hikvisionevents', 'notifications'];
    for (const colName of collections) {
        try {
            await mongoose.connection.collection(colName).deleteMany({});
            console.log(`✅ Đã xóa sạch ${colName}.`);
        } catch (e) {
            console.log(`⚠️ Không tìm thấy bảng ${colName} hoặc lỗi: ${e.message}`);
        }
    }

    // 2. Reset trạng thái ô đỗ xe
    try {
        await mongoose.connection.collection('parkingslots').updateMany({}, { $set: { status: 'available', currentVehicle: null, occupiedSince: null } });
        console.log('✅ Đã reset trạng thái các ô đỗ xe.');
    } catch (e) {}

    // 3. Xóa ảnh trong snapshots
    const snapshotsDir = path.join(__dirname, 'public/uploads/snapshots');
    if (fs.existsSync(snapshotsDir)) {
      const files = fs.readdirSync(snapshotsDir);
      files.forEach(file => {
        if (file.endsWith('.jpg')) {
          fs.unlinkSync(path.join(snapshotsDir, file));
        }
      });
      console.log(`✅ Đã xóa sạch ${files.length} ảnh trong thư mục snapshots.`);
    }

    console.log('✨ HỆ THỐNG ĐÃ ĐƯỢC LÀM SẠCH! Sẵn sàng để test lại.');
  } catch (error) {
    console.error('❌ Lỗi dọn dẹp:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

cleanup();
