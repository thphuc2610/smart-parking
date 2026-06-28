const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const importFile = path.resolve(__dirname, '../../import-accounts.json');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/parking_system');
  console.log('MongoDB Connected');
};

const importAccounts = async () => {
  try {
    await connectDB();

    if (!fs.existsSync(importFile)) {
      throw new Error(`Import file not found: ${importFile}`);
    }

    const raw = fs.readFileSync(importFile, 'utf8');
    const accounts = JSON.parse(raw);

    for (const account of accounts) {
      const existingUser = await User.findOne({
        $or: [{ email: account.email }, { phone: account.phone }],
      });

      if (existingUser) {
        existingUser.name = account.name;
        existingUser.email = account.email;
        existingUser.phone = account.phone;
        existingUser.password = account.password;
        existingUser.role = account.role;
        existingUser.isVerified = account.isVerified ?? true;
        await existingUser.save();
        console.log(`Updated: ${account.email}`);
      } else {
        await User.create({
          name: account.name,
          email: account.email,
          phone: account.phone,
          password: account.password,
          role: account.role,
          isVerified: account.isVerified ?? true,
        });
        console.log(`Created: ${account.email}`);
      }
    }

    console.log('Import accounts completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Import accounts failed:', error.message);
    process.exit(1);
  }
};

importAccounts();
