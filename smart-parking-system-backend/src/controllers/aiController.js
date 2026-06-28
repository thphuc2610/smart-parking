const fs = require('fs');
const path = require('path');
const { persistEvent } = require('../services/hikvision/hikvisionService');
const logger = require('../utils/logger');
const Device = require('../models/Device');

/**
 * Tiáº¿p nháº­n dá»¯ liá»‡u nháº­n diá»‡n biá»ƒn sá»‘ tá»« AI Service (YOLOv5)
 */
exports.ingestDetection = async (req, res) => {
  try {
    const { deviceId, plate, vehicleType, fullImageBase64, plateImageBase64, direction, confidence, laneNo, plateNumber, snapshotUrl, ocrText, detectionStatus } = req.body;
    const finalPlate = plate || plateNumber;

    let savedSnapshotUrl = snapshotUrl || '';
    let savedPlateCropUrl = '';

    const timestamp = Date.now();
    const uploadDir = path.join(__dirname, '../public/uploads/snapshots');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // 0. Láº¥y thÃ´ng tin Parking ID tá»« Device ID
    const device = await Device.findById(deviceId);
    const parkingId = device ? device.parkingId : null;

    // 1. LÆ°u áº£nh tá»•ng thá»ƒ (Full Frame)
    if (fullImageBase64) {
      try {
        const base64Data = fullImageBase64.replace(/^data:image\/\w+;base64,/, '');
        const fileName = `full_${finalPlate || 'unknown'}_${timestamp}.jpg`;
        const filePath = path.join(uploadDir, fileName);
        fs.writeFileSync(filePath, base64Data, 'base64');
        savedSnapshotUrl = `http://localhost:5000/public/uploads/snapshots/${fileName}`;
      } catch (e) { console.error('Lá»—i lÆ°u áº£nh tá»•ng thá»ƒ:', e); }
    }

    // 2. LÆ°u áº£nh cáº¯t biá»ƒn sá»‘ (Plate Crop)
    if (plateImageBase64) {
      try {
        const base64Data = plateImageBase64.replace(/^data:image\/\w+;base64,/, '');
        const fileName = `plate_${finalPlate || 'unknown'}_${timestamp}.jpg`;
        const filePath = path.join(uploadDir, fileName);
        fs.writeFileSync(filePath, base64Data, 'base64');
        savedPlateCropUrl = `http://localhost:5000/public/uploads/snapshots/${fileName}`;
      } catch (e) { console.error('Lá»—i lÆ°u áº£nh biá»ƒn sá»‘:', e); }
    }

    // 4. CHUáº¨N HÃ“A VÃ€ LÆ¯U VÃ€O DATABASE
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
 * Láº¥y cáº¥u hÃ¬nh thiáº¿t bá»‹ (RTSP, Username, Password) cho AI Service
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

    // MÃ£ hÃ³a máº­t kháº©u Ä‘á»ƒ Ä‘Æ°a vÃ o URL náº¿u cÃ³ kÃ½ tá»± Ä‘áº·c biá»‡t nhÆ° @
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

