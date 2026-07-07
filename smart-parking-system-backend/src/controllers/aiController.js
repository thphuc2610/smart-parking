const fs = require('fs');
const path = require('path');
const { persistEvent } = require('../services/hikvision/hikvisionService');
const logger = require('../utils/logger');
const Device = require('../models/Device');

/**
 * Tiếp nhận dữ liệu nhận diện biển số từ AI Service (YOLOv8)
 */
exports.ingestDetection = async (req, res) => {
  try {
    const { deviceId, plate, vehicleType, fullImageBase64, plateImageBase64, direction, confidence, laneNo, plateNumber, snapshotUrl, ocrText, detectionStatus } = req.body;
    const finalPlate = plate || plateNumber;

    const plateKey = String(finalPlate || '').replace(/[^A-Za-z0-9]/g, '');
    const overlayPlate = /^(CAMERA|CAM|CM|CME|CMR|CM\d|ACM|KCM)/i.test(plateKey)
      || /^0?1011970/i.test(plateKey)
      || /1970/i.test(plateKey)
      || /THU/i.test(plateKey);
    if (!finalPlate || /^UNKNOWN/i.test(finalPlate) || plateKey.length < 5 || overlayPlate) {
      logger.warn(`AI Detection ignored: invalid plate for device ${deviceId}`);
      return res.status(202).json({ success: true, ignored: true, reason: 'invalid_plate' });
    }

    let savedSnapshotUrl = snapshotUrl || '';
    let savedPlateCropUrl = '';

    const timestamp = Date.now();
    const uploadDir = path.join(__dirname, '../public/uploads/snapshots');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // 0. Lấy thông tin Parking ID từ Device ID
    const device = await Device.findById(deviceId);
    const parkingId = device ? device.parkingId : null;

    // 1. Lưu ảnh tổng thể (Full Frame)
    if (fullImageBase64) {
      try {
        const base64Data = fullImageBase64.replace(/^data:image\/\w+;base64,/, '');
        const fileName = `full_${finalPlate || 'unknown'}_${timestamp}.jpg`;
        const filePath = path.join(uploadDir, fileName);
        fs.writeFileSync(filePath, base64Data, 'base64');
        savedSnapshotUrl = `http://localhost:5000/public/uploads/snapshots/${fileName}`;
      } catch (e) { console.error('Lỗi lưu ảnh tổng thể:', e); }
    }

    // 2. Lưu ảnh cắt biển số (Plate Crop)
    if (plateImageBase64) {
      try {
        const base64Data = plateImageBase64.replace(/^data:image\/\w+;base64,/, '');
        const fileName = `plate_${finalPlate || 'unknown'}_${timestamp}.jpg`;
        const filePath = path.join(uploadDir, fileName);
        fs.writeFileSync(filePath, base64Data, 'base64');
        savedPlateCropUrl = `http://localhost:5000/public/uploads/snapshots/${fileName}`;
      } catch (e) { console.error('Lỗi lưu ảnh biển số:', e); }
    }

    // 4. Chuẩn hóa và lưu vào database
    try {
        const simulatedPayload = {
            deviceId,
            vehicleType: vehicleType || 'unknown',
            ANPR: {
                licensePlate: finalPlate,
                confidenceLevel: confidence || 100,
                direction: direction || 'in',
                line: laneNo || 1,
                snapshotUrl: savedSnapshotUrl,
                plateCropUrl: savedPlateCropUrl || savedSnapshotUrl
            },
            eventType: 'ANPR',
            source: 'yolov8_ai',
            detectionStatus: detectionStatus || (finalPlate ? 'recognized' : 'manual_review'),
            ocrText: ocrText || ''
        };

        const result = await persistEvent(simulatedPayload);
        
        logger.info(`AI Detection processed: ${finalPlate} for device ${deviceId}`);
        return res.status(200).json({ success: true, data: result });
    } catch (error) {
        console.error('AI Ingest Error:', error);
        return res.status(500).json({ success: false, message: error.message });
    }
  } catch (error) {
    console.error('AI Ingest Error (Outer):', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Lấy cấu hình thiết bị (RTSP, username, password) cho AI Service
 */
exports.getDeviceConfig = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const Device = require('../models/Device');

    const device = await Device.findById(deviceId);

    if (!device) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }

    const hikConfig = device.config?.hikvision || {};
    const ip = device.ipAddress;
    const user = hikConfig.username || 'admin';
    const pass = hikConfig.password || '';
    const channel = hikConfig.channelId || '101';

    // Mã hóa mật khẩu để đưa vào URL nếu có ký tự đặc biệt như @
    const encodedPass = encodeURIComponent(pass);
    const rtspUrl = `rtsp://${user}:${encodedPass}@${ip}:554/Streaming/Channels/${channel}`;

    return res.status(200).json({
      success: true,
      data: {
        deviceId: device._id,
        name: device.name,
        ipAddress: ip,
        rtspUrl: rtspUrl,
        config: device.config
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

