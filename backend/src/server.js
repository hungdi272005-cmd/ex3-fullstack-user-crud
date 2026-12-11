import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT) || 3001;

try {
  await connectDatabase();
  app.listen(port, () => {
    console.log(`API: http://localhost:${port}`);
    console.log(`Swagger UI: http://localhost:${port}/api-docs`);
  });
} catch (error) {
  console.error('Không thể khởi động server:', error.message);
  process.exit(1);
}
