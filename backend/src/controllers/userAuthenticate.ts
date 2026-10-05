import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/sqlConnect";

export async function register(req: Request, resp: Response): Promise<void> {

    try {
        const { email, password, firstName, lastName, role } = req.body;

        if (!email || !password) {
            resp.status(400).json({ error: "Email and password are required." });
            return;
        }


        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            resp.status(409).json({ error: "User with this email already exists." });
            return;
        }

        // Hash the password
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Save user to MySQL
        const newUser = await prisma.user.create({
            data: {
                email,
                password: hashedPassword,
                firstName: firstName || null,
                lastName: lastName || null,
                role: role || "USER",
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                role: true,
                createdAt: true,
            },
        });

        resp.status(201).json({
            message: "User registered successfully",
            user: newUser,
        });
    } catch (error) {
        console.error("Register Error:", error);
        resp.status(500).json({ error: "Internal server error during registration." });
    }

}

export async function login(req: Request, resp: Response): Promise<void> {

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            resp.status(400).json({ error: "Email and password are required." });
            return;
        }

        // Find the user
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            resp.status(401).json({ error: "Invalid email or password." });
            return;
        }

        // Compare hashed password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            resp.status(401).json({ error: "Invalid email or password." });
            return;
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error("JWT_SECRET is not defined in environment variables.");
            resp.status(500).json({ error: "Internal server error." });
            return;
        }

        // Generate JWT token
        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            jwtSecret,
            { expiresIn: "7d" }
        );

        // Set HTTP-only secure cookie
        resp.cookie("token", token, {
            httpOnly: true, // Prevents XSS script access
            secure: process.env.NODE_ENV === "production", // HTTPS only in production
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        resp.status(200).json({
            message: "Login successful",
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                role: user.role,
            },
        });
    } catch (error) {
        console.error("Login Error:", error);
        resp.status(500).json({ error: "Internal server error during login." });
    }
}