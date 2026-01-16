import { APIError } from '../utils/errors.js';
import { error } from '../utils/response.js';

export const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    if (err instanceof APIError) {
        return error(res, err.message, err.statusCode, err.details);
    }

    if (err.code === 'ER_DUP_ENTRY') {
        return error(res, 'Duplicate entry: This resource already exists', 409, err.message);
    }

    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return error(res, 'Referenced resource not found', 404, err.message);
    }

    if (err.name === 'ValidationError') {
        return error(res, 'Validation error', 400, err.message);
    }

    return error(
        res,
        process.env.NODE_ENV === 'production' 
            ? 'Internal server error' 
            : err.message,
        500,
        process.env.NODE_ENV === 'development' ? err.stack : null
    );
};

