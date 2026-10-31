import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/speaking_ai');
    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}/${conn.connection.name}`);
  } catch (error) {
    console.error(`[MongoDB] Connection error: ${error.message}`);
    // Không crash server khi dev chưa bật MongoDB, hiển thị cảnh báo
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

