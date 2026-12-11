import { Router } from 'express';
import User from '../models/User.js';
import { escapeRegex, parseListQuery, pickUserInput, validateId } from '../utils/validation.js';

const router = Router();
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, search } = parseListQuery(req.query);
  const filter = search
    ? { $or: ['name', 'email', 'address'].map((field) => ({ [field]: { $regex: escapeRegex(search), $options: 'i' } })) }
    : {};

  const [data, total] = await Promise.all([
    User.find(filter).sort({ _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter)
  ]);

  res.json({ page, limit, total, totalPages: Math.ceil(total / limit), data });
}));

router.post('/', asyncHandler(async (req, res) => {
  const input = pickUserInput(req.body);
  const user = await User.create(input);
  res.status(201).json({ message: 'Tạo người dùng thành công', data: user });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const input = pickUserInput(req.body, { partial: true });
  const user = await User.findByIdAndUpdate(req.params.id, { $set: input }, {
    new: true,
    runValidators: true
  });
  if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
  return res.json({ message: 'Cập nhật người dùng thành công', data: user });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
  return res.json({ message: 'Xóa người dùng thành công' });
}));

export default router;
