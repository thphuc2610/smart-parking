const express = require('express');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables first!
dotenv.config();

const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const logger = require('./utils/logger');
const { connectMQTT } = require('./services/mqttService');
const startBookingCron = require('./services/bookingCron');
const { startHealthMonitor } = require('./services/devices/healthMonitorService');
const aiManager = require('./services/ai/aiManagerService');

// Initialize express app
const app = express();

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use(requestLogger);

// ===== ROUTES =====
const authRoutes = require('./routes/authRoutes');
const parkingRoutes = require('./routes/parkingRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const staffRoutes = require('./routes/staffRoutes');
const adminRoutes = require('./routes/adminRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const deviceRoutes = require('./routes/deviceRoutes');
const hikvisionRoutes = require('./routes/hikvisionRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Vehicle Parking Backend API',
    version: '1.0.0',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/feedbacks', feedbackRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/devices', deviceRoutes);
app.use('/api/hikvision', hikvisionRoutes);
app.use('/api/ai', aiRoutes);

// ===== ERROR HANDLING =====
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  console.error('Error:', err);
  logger.error('Request error', {
    message: err.message,
    statusCode: err.statusCode,
    method: req.method,
    url: req.originalUrl,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  res.status(err.statusCode).json({
    success: false,
    status: err.status,
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// 404 handler
app.use((req, res) => {
  logger.warn('Route not found', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip,
  });

  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// ===== START SERVER =====
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Internal MQTT Broker first
    const { startInternalBroker } = require('./services/mqttBroker');
    await startInternalBroker();

    // Connect to MQTT Broker (Now it connects to our internal one)
    connectMQTT();

    // Start Cron Jobs
    startBookingCron();
    startHealthMonitor();

    // Start Server
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`
✅ Smart Vehicle Parking Backend Running
🚀 Port: ${PORT}
🌍 Mode: ${process.env.NODE_ENV || 'development'}
📊 MongoDB Connected
      `);
      
      // Start AI Workers after server is ready
      aiManager.startAll();
    });
  } catch (err) {
    console.error('Failed to initialize services:', err);
    process.exit(1);
  }
};

startServer();
