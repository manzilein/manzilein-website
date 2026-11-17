import "dotenv/config";
import express from "express";
import cors from "cors";
import prisma from "./config/sqlConnect.js";
import userAuthRouter from "./routes/userAuth.js";
import cookieParser from "cookie-parser";
import productRouter from "./routes/productRoute.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({
    origin : 'http://localhost:3000',
    credentials : true
}))

app.use(express.json());
app.use(cookieParser());

app.use('/user', userAuthRouter);
app.use('/product', productRouter);

// Start server and test connection
app.listen(PORT, async () => {
    try {
        await prisma.$connect();
        console.log("Database connected successfully via Prisma");
        console.log(`Server started on port ${PORT}`);
    } catch (error) {
        console.error("Database connection failed:", error);
    }
});