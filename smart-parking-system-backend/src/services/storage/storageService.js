const path = require('path');

const STORAGE_ROOT = path.resolve(__dirname, '../../../storage');

const getStorageTarget = (category, filename) => {
  return path.join(STORAGE_ROOT, category, filename);
};

const buildPublicStorageUrl = (category, filename) => {
  return `/storage/${category}/${filename}`;
};

const describeStoragePlan = () => {
  return {
    mode: 'local-abstraction',
    root: STORAGE_ROOT,
    categories: ['vehicle-images', 'qr-codes', 'uploads'],
    futureProvider: 'S3-or-MinIO',
  };
};

module.exports = {
  STORAGE_ROOT,
  getStorageTarget,
  buildPublicStorageUrl,
  describeStoragePlan,
};
