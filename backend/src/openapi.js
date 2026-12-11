const errorResponse = (description) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Error' }
    }
  }
});

const userResponse = (description) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/UserResult' }
    }
  }
});

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Ex3 FullStack - User API',
    version: '1.0.0',
    description: 'Quản lý người dùng với MongoDB Atlas. Chọn một API và bấm Try it out để gửi yêu cầu.'
  },
  servers: [{ url: '/', description: 'Máy chủ hiện tại' }],
  tags: [{ name: 'Users', description: 'CRUD người dùng' }],
  paths: {
    '/api/users': {
      get: {
        tags: ['Users'],
        summary: 'Danh sách, tìm kiếm và phân trang',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 5 } },
          { name: 'search', in: 'query', description: 'Tìm trong name, email, address; không phân biệt hoa thường', schema: { type: 'string', maxLength: 100 } }
        ],
        responses: {
          200: {
            description: 'Danh sách người dùng',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/UserList' } } }
          },
          400: errorResponse('Tham số truy vấn không hợp lệ'),
          500: errorResponse('Lỗi máy chủ')
        }
      },
      post: {
        tags: ['Users'],
        summary: 'Tạo người dùng',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/NewUser' }, example: { name: 'Nguyễn Văn A', age: 20, email: 'nguyenvana@example.com', address: 'Hà Nội' } } }
        },
        responses: {
          201: userResponse('Tạo thành công'),
          400: errorResponse('Dữ liệu không hợp lệ'),
          409: errorResponse('Email đã tồn tại'),
          500: errorResponse('Lỗi máy chủ')
        }
      }
    },
    '/api/users/{id}': {
      parameters: [{ name: 'id', in: 'path', required: true, description: 'MongoDB ObjectId', schema: { type: 'string', pattern: '^[0-9a-fA-F]{24}$' } }],
      put: {
        tags: ['Users'],
        summary: 'Cập nhật người dùng',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/UpdateUser' }, example: { name: 'Nguyễn Văn B', age: 21 } } }
        },
        responses: {
          200: userResponse('Cập nhật thành công'),
          400: errorResponse('ID hoặc dữ liệu không hợp lệ'),
          404: errorResponse('Không tìm thấy người dùng'),
          409: errorResponse('Email đã tồn tại'),
          500: errorResponse('Lỗi máy chủ')
        }
      },
      delete: {
        tags: ['Users'],
        summary: 'Xóa người dùng',
        responses: {
          200: {
            description: 'Xóa thành công',
            content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } }
          },
          400: errorResponse('ID không hợp lệ'),
          404: errorResponse('Không tìm thấy người dùng'),
          500: errorResponse('Lỗi máy chủ')
        }
      }
    }
  },
  components: {
    schemas: {
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string', example: '507f1f77bcf86cd799439011' },
          name: { type: 'string', minLength: 2, example: 'Nguyễn Văn A' },
          age: { type: 'integer', minimum: 0, example: 20 },
          email: { type: 'string', format: 'email', example: 'nguyenvana@example.com' },
          address: { type: 'string', nullable: true, example: 'Hà Nội' }
        }
      },
      NewUser: {
        type: 'object',
        required: ['name', 'age', 'email'],
        additionalProperties: false,
        properties: {
          name: { type: 'string', minLength: 2 },
          age: { type: 'integer', minimum: 0 },
          email: { type: 'string', format: 'email' },
          address: { type: 'string', nullable: true }
        }
      },
      UpdateUser: {
        type: 'object',
        minProperties: 1,
        additionalProperties: false,
        properties: {
          name: { type: 'string', minLength: 2 },
          age: { type: 'integer', minimum: 0 },
          email: { type: 'string', format: 'email' },
          address: { type: 'string', nullable: true }
        }
      },
      UserResult: {
        type: 'object',
        properties: {
          message: { type: 'string' },
          data: { $ref: '#/components/schemas/User' }
        }
      },
      UserList: {
        type: 'object',
        properties: {
          page: { type: 'integer' },
          limit: { type: 'integer' },
          total: { type: 'integer' },
          totalPages: { type: 'integer' },
          data: { type: 'array', items: { $ref: '#/components/schemas/User' } }
        }
      },
      Error: {
        type: 'object',
        properties: { error: { type: 'string' } }
      }
    }
  }
};
