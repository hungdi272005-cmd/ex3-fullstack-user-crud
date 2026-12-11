import mongoose from 'mongoose';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function validateId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new HttpError(400, 'ID người dùng không hợp lệ');
  }
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parseListQuery(query) {
  const parseNumber = (value, fallback, label, max) => {
    if (value === undefined) return fallback;
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
      throw new HttpError(400, `${label} phải là số nguyên dương`);
    }
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed > max) {
      throw new HttpError(400, `${label} phải từ 1 đến ${max}`);
    }
    return parsed;
  };

  const page = parseNumber(query.page, 1, 'page', 1000000);
  const limit = parseNumber(query.limit, 5, 'limit', 100);
  const rawSearch = query.search ?? '';
  if (typeof rawSearch !== 'string' || rawSearch.length > 100) {
    throw new HttpError(400, 'search phải là chuỗi tối đa 100 ký tự');
  }

  return { page, limit, search: rawSearch.trim() };
}

export function pickUserInput(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Body phải là một đối tượng JSON');
  }

  const allowed = ['name', 'age', 'email', 'address'];
  const keys = Object.keys(body);
  if (keys.length === 0 || (partial && !keys.some((key) => allowed.includes(key)))) {
    throw new HttpError(400, 'Cần cung cấp ít nhất một trường người dùng');
  }
  const unknown = keys.filter((key) => !allowed.includes(key));
  if (unknown.length > 0) {
    throw new HttpError(400, `Trường không hỗ trợ: ${unknown.join(', ')}`);
  }

  const input = {};
  for (const key of keys) {
    const value = body[key];
    if (key === 'age') {
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
        throw new HttpError(400, 'Tuổi phải là số nguyên lớn hơn hoặc bằng 0');
      }
      input.age = value;
    } else if (key === 'address' && value === null) {
      input.address = null;
    } else if (typeof value === 'string') {
      input[key] = value.trim();
    } else {
      throw new HttpError(400, `${key} phải là chuỗi`);
    }
  }

  return input;
}
