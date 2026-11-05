import "dotenv/config";
import express from "express";
import cors from "cors";
import prisma from "./config/sqlConnect";
import userAuthRouter from "./routes/userAuth";
import cookieParser from "cookie-parser";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
    origin : 'http://localhost:3001',
    credentials : true
}))

app.use(express.json());
app.use(cookieParser());

app.use('/user', userAuthRouter);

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