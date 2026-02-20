const processedRequestIds = new Set();

const checkIdempotency = (req, res, next) => {
    const requestId = req.headers['x-request-id'];
    if (requestId && processedRequestIds.has(requestId)) {
        return res.status(422).json({ error: 'Duplicate request' });
    }
    next();
};

const markProcessed = (requestId) => {
    if (requestId) {
        processedRequestIds.add(requestId);
    }
};

module.exports = { checkIdempotency, markProcessed };
