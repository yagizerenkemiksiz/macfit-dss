import mysql from 'mysql2';
import dotenv from 'dotenv';
import { APIError } from '../utils/errors.js';

dotenv.config();

const requiredEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASS', 'DB_NAME'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
    const error = new APIError(
        `Missing required environment variables: ${missingVars.join(', ')}`,
        500,
        {
            missing: missingVars,
            message: 'Please check your .env file and ensure all DB connection variables are set.'
        }
    );
    console.error('❌ Configuration Error:', error.message);
    throw error;
}

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export const testConnection = async () => {
    try {
        const connection = await pool.promise().getConnection();
        console.log('✅ Database connected successfully');
        connection.release();
        return true;
    } catch (err) {
        console.error('❌ Database connection failed:', err.message);
        console.error('Error code:', err.code);
        throw new APIError(
            'Database connection failed. Please check your database configuration.',
            500,
            {
                error: err.message,
                code: err.code,
                message: 'Verify that MySQL is running and .env file has correct credentials.'
            }
        );
    }
};

export default pool.promise();
