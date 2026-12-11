import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên là bắt buộc'],
      trim: true,
      minlength: [2, 'Tên phải có ít nhất 2 ký tự']
    },
    age: {
      type: Number,
      required: [true, 'Tuổi là bắt buộc'],
      min: [0, 'Tuổi phải lớn hơn hoặc bằng 0'],
      validate: {
        validator: Number.isInteger,
        message: 'Tuổi phải là số nguyên'
      }
    },
    email: {
      type: String,
      required: [true, 'Email là bắt buộc'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ']
    },
    address: { type: String, trim: true }
  },
  { versionKey: false }
);

export default mongoose.model('User', userSchema);
