import dns from 'node:dns';
import mongoose from 'mongoose';
import User from '../models/User.js';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('USERNAME:PASSWORD@CLUSTER')) {
    throw new Error('Thiếu MONGODB_URI hợp lệ. Hãy tạo backend/.env từ .env.example.');
  }

  const dbName = process.env.DB_NAME || 'it4409';
  const options = { dbName, serverSelectionTimeoutMS: 10000 };

  try {
    await mongoose.connect(uri, options);
  } catch (error) {
    const dnsSrvError =
      uri.startsWith('mongodb+srv://') &&
      error.syscall === 'querySrv' &&
      ['ECONNREFUSED', 'ETIMEOUT'].includes(error.code);

    if (!dnsSrvError) throw error;

    // Some local DNS resolvers reject Atlas SRV records.
    dns.setServers(['8.8.8.8', '8.8.4.4']);
    console.log('DNS SRV cục bộ không phản hồi; đang thử lại qua DNS công cộng...');
    await mongoose.connect(uri, options);
  }

  // Ensure the unique email index exists before accepting requests.
  await User.init();
  console.log(`Connected to MongoDB Atlas (database: ${dbName})`);
}
