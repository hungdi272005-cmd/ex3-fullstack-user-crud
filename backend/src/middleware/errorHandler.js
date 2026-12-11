import mongoose from 'mongoose';

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error instanceof mongoose.Error.ValidationError) {
    const message = Object.values(error.errors).map((item) => item.message).join('; ');
    return res.status(400).json({ error: message });
  }
  if (error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: 'Dữ liệu không hợp lệ' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ error: 'Email đã tồn tại' });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON không hợp lệ' });
  }

  console.error('Lỗi server:', error);
  return res.status(500).json({ error: 'Lỗi máy chủ' });
}
