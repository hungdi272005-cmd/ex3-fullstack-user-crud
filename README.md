# Ex3 FullStack - Quản lý người dùng

Ứng dụng gồm backend Node.js/Express/Mongoose và frontend React 18 qua CDN, dùng MongoDB Atlas để lưu người dùng. Frontend được backend phục vụ cùng cổng 3001, nên chỉ cần chạy **một** server.

## Chạy ứng dụng

```powershell
cd 'D:\Web_LâmDB\Ex3.FullStack\backend'
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Điền `MONGODB_URI` của Atlas vào `backend/.env`, đặt `DB_NAME=it4409`, và thêm IP hiện tại vào Atlas IP Access List. Nếu đã có `.env` hợp lệ thì bỏ qua bước sao chép. Không đưa `.env` lên Git.

```powershell
npm run dev
```

- Giao diện: [http://localhost:3001/](http://localhost:3001/)
- Swagger UI: [http://localhost:3001/api-docs](http://localhost:3001/api-docs)
- OpenAPI JSON: [http://localhost:3001/api-docs.json](http://localhost:3001/api-docs.json)

Trình duyệt cần Internet để tải React và Babel từ CDN. Sau khi trang mở, dùng **Thêm người dùng** để nhập dữ liệu, **Sửa/Xóa** ở từng dòng, ô tìm kiếm để lọc theo tên/email/địa chỉ và bộ chọn 3/5/10 dòng để thử phân trang.

## Kiểm thử

```powershell
cd 'D:\Web_LâmDB\Ex3.FullStack\backend'
npm run check
npm test
```

Các bài kiểm thử chạy không cần Atlas. Collection Postman nằm ở [`backend/postman_collection.json`](./backend/postman_collection.json). Xem thêm [README backend](./backend/README.md) để biết cấu trúc API và các mã lỗi.

## Triển khai BE lên Render và FE lên Firebase

Project này có backend trong `backend/` và frontend tĩnh trong `frontend/public/`. Khi tạo Render Web Service, để **Root Directory** trống (repo root), đặt Build Command là `cd backend && npm install` và Start Command là `cd backend && npm start`. Trong Environment Variables, đặt `MONGODB_URI` bằng URI MongoDB Atlas và `DB_NAME=it4409`. Render tự cấp `PORT`. Mã nguồn đang đọc biến `MONGODB_URI` (không phải `MONGO_URI` trong một số bản hướng dẫn).

Sau khi Render cấp URL backend, sửa `API_BASE_URL` trong `frontend/public/config.js` thành URL đó, không thêm dấu `/` ở cuối. Từ thư mục `frontend`, đăng nhập Firebase CLI, liên kết Firebase project bằng `firebase use --add`, rồi chạy `firebase deploy --only hosting`. Mã Firebase project cần chọn khi chạy lệnh; không lưu thông tin bí mật trong file frontend.

Không commit `backend/.env`. Chỉ đặt URI MongoDB trong Environment Variables của Render.
