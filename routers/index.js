import express from 'express';
import gymRoutes from './gym.js';
import { success } from '../utils/response.js';

const router = express.Router();

router.get('/', (req, res) => {
    return success(res, {
        name: 'MacFit KDS API',
        version: '1.0.0',
        description: 'MacFit Yeni Şube Lokasyon Karar Destek Sistemi API',
        endpoints: {
            gyms: '/api/gyms',
            analyze: '/api/gyms/:id/analyze'
        }
    }, 'API çalışıyor');
});

router.use('/gyms', gymRoutes);

export default router;
