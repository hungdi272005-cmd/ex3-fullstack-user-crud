# Ex3 FullStack - Backend quản lý người dùng

Backend Node.js + Express + Mongoose lưu dữ liệu trên MongoDB Atlas. Có 4 API CRUD, tìm kiếm, phân trang, thông báo lỗi JSON, Swagger UI và collection Postman.

## Cài đặt và chạy

Trong PowerShell:

```powershell
cd 'D:\Web_LâmDB\Ex3.FullStack\backend'
npm install
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Mở `.env`, thay `MONGODB_URI` bằng chuỗi lấy từ **Atlas > Clusters > Cluster0 > Connect > Drivers**. Giữ `DB_NAME=it4409` nếu dùng cơ sở dữ liệu đúng tên trong đề. Nếu bạn muốn dùng `it4409-db` đã tạo ở bài trước, đổi `DB_NAME=it4409-db`. Không đưa `.env` lên Git hoặc vào ảnh nộp bài. Nếu mật khẩu có ký tự đặc biệt, mã hóa URL trước khi điền vào URI.

Cho phép IP hiện tại trong **Atlas > Database & Network Access > IP Access List**. Sau đó chạy:

```powershell
npm run dev
```

Khi thấy `Connected to MongoDB Atlas`, mở [giao diện quản lý người dùng](http://localhost:3001/) hoặc [Swagger UI](http://localhost:3001/api-docs). Giao diện dùng React 18 và Babel qua CDN, nên trình duyệt cần có Internet để tải thư viện trong lần mở trang. Đây là trang chạy trên máy bạn. Muốn truy cập qua Internet từ máy khác, cần triển khai backend lên máy chủ công khai.

## Các API

| Phương thức | Đường dẫn | Tác dụng |
| --- | --- | --- |
| GET | `/api/users?page=1&limit=5&search=nguyen` | Danh sách, tìm kiếm theo name/email/address, phân trang |
| POST | `/api/users` | Tạo người dùng |
| PUT | `/api/users/:id` | Cập nhật các trường được gửi |
| DELETE | `/api/users/:id` | Xóa người dùng |

Body mẫu cho POST:

```json
{
  "name": "Nguyễn Văn A",
  "age": 20,
  "email": "nguyenvana@example.com",
  "address": "Hà Nội"
}
```

`name` tối thiểu 2 ký tự, `age` là số nguyên không âm, `email` đúng định dạng và không trùng. `address` tùy chọn. API trả lỗi 400 nếu dữ liệu/ID sai, 404 nếu ID không tồn tại, 409 nếu trùng email, 500 nếu lỗi máy chủ. File OpenAPI có tại `/api-docs.json`.

## Kiểm thử Postman

Import [`postman_collection.json`](./postman_collection.json) vào Postman, rồi chạy các request theo thứ tự. Collection tự tạo một người dùng thử với email ngẫu nhiên, lưu `userId`, kiểm tra GET/POST/PUT/DELETE và xóa đúng người dùng thử đó. Nếu chạy backend ở cổng khác, đổi collection variable `baseUrl`.

Kiểm tra cú pháp và các phép kiểm thử không cần Atlas:

```powershell
npm run check
npm test
```
