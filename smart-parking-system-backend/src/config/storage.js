const Minio = require('minio');
const logger = require('../utils/logger');

let minioClient;

if (process.env.STORAGE_MODE === 's3') {
  minioClient = new Minio.Client({
    endPoint: process.env.S3_ENDPOINT,
    port: parseInt(process.env.S3_PORT),
    useSSL: process.env.S3_USE_SSL === 'true',
    accessKey: process.env.S3_ACCESS_KEY,
    secretKey: process.env.S3_SECRET_KEY,
  });
  logger.info('Storage Service initialized with MinIO/S3.');
} else {
  logger.info('Storage Service running in local mode.');
}

module.exports = minioClient;
