import "dotenv/config";
import express from "express";
import cors from "cors";
import prisma from "./config/sqlConnect.js";
import userAuthRouter from "./routes/userAuth.js";
import cookieParser from "cookie-parser";
import productRouter from "./routes/productRoute.js";
import { redisClient } from "./config/redis.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

app.use("/user", userAuthRouter);
app.use("/product", productRouter);

// Without an "error" listener, a Redis connection error would crash the process
redisClient.on("error", (error) => {
    console.error("Redis error:", error);
});

async function start() {
    try {
        await prisma.$connect();
        console.log("Database connected successfully via Prisma");
    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }

    try {
        await redisClient.connect();
        console.log("Redis connected successfully");
    } catch (error) {
        console.error("Redis connection failed:", error);
        process.exit(1);
    }

    app.listen(PORT, () => {
        console.log(`Server started on port ${PORT}`);
    });
}

start();