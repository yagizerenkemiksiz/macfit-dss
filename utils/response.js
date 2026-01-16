export const success = (res, data, message = null, statusCode = 200) => {
    const response = {
        success: true,
        message: message,
        data: data
    };

    if (!message) {
        delete response.message;
    }

    return res.status(statusCode).json(response);
};

export const created = (res, data, message = null, statusCode = 201) => {
    const response = {
        success: true,
        message: message || 'Resource created successfully',
        data: data
    };

    return res.status(statusCode).json(response);
};

export const error = (res, message, statusCode = 400, details = null) => {
    const response = {
        success: false,
        message: message
    };

    if (details) {
        response.details = details;
    }

    return res.status(statusCode).json(response);
};
