const { redisClient } = require("../config/redis");

const rateLimitMiddleware = async (req, res, next) => {
    try {
        if (!redisClient.isReady) {
            return next();
        }

        const key = `login-attempts:${req.ip}`;

        const attempts = await redisClient.incr(key);

        if (attempts === 1) {
            await redisClient.expire(key, 60);
        }

        if (attempts > 5) {
            return res.status(429).json({
                message: "Too many requests. Try again after one minute."
            });
        }

        next();

    } catch (error) {
        console.error("Rate limit error:", error.message);
        next();
    }
};

module.exports = rateLimitMiddleware;