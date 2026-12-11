require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");

const { connectRedis } = require("./config/redis");

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectRedis();

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
}

// Start server only when running server.js directly
if (require.main === module) {
    startServer();
}

module.exports = app;