import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import routes from './routers/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { APIError } from './utils/errors.js';
import { testConnection } from './db/mysql_connect.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

app.use('/api', routes);

app.use((req, res, next) => {
    return next(new APIError('Route bulunamadı', 404));
});

app.use(errorHandler);

testConnection()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`MacFit KDS API sunucusu port ${PORT} üzerinde çalışıyor...`);
            console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`API Base URL: http://localhost:${PORT}/api`);
            console.log(`Demo UI: http://localhost:${PORT}/`);
        });
    })
    .catch((err) => {
        console.error('❌ Server startup failed:', err.message);
        if (err.details) {
            console.error('Details:', err.details);
        }
        process.exit(1);
    });

export default app;
