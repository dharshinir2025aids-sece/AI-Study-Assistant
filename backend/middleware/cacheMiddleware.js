const { redisClient } = require("../config/redis");

const cacheMiddleware = async (req, res, next) => {
    try {
        const cacheKey = `notes:${req.user.userId}`;

        const cachedData = await redisClient.get(cacheKey);

        if (cachedData) {
            return res.status(200).json(JSON.parse(cachedData));
        }

        const originalJson = res.json.bind(res);

        res.json = (data) => {
            redisClient.setEx(
                cacheKey,
                60,
                JSON.stringify(data)
            ).catch((error) => {
                console.error("Cache save error:", error.message);
            });

            return originalJson(data);
        };

        next();

    } catch (error) {
        console.error("Cache error:", error.message);
        next();
    }
};

module.exports = cacheMiddleware;