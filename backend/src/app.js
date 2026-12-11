import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { fileURLToPath } from 'node:url';
import usersRouter from './routes/users.js';
import { openapi } from './openapi.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/api-docs.json', (req, res) => res.json(openapi));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi));
app.use('/api/users', usersRouter);
app.use(express.static(fileURLToPath(new URL('../../frontend/public/', import.meta.url))));
app.use((req, res) => res.status(404).json({ error: 'Không tìm thấy endpoint' }));
app.use(errorHandler);

export default app;
