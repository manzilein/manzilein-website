import crypto from 'node:crypto';
// import { prisma } from '../lib/prisma';
import prisma from '../config/sqlConnect.js';

const OTP_SECRET = process.env.OTP_SECRET || 'fallback-secret-key-change-me';
const OTP_EXPIRATION_MINUTES = 10;
const MAX_ATTEMPTS = 5;

export type OtpVerificationResult =
    | { success: true }
    | { success: false; error: string; remainingAttempts?: number };

function hashOtp(otp: string, email: string): string {
    return crypto
        .createHmac('sha256', OTP_SECRET)
        .update(`${email.toLowerCase().trim()}:${otp}`)
        .digest('hex');
}

export async function requestEmailOtp(
    email: string,
    sendEmailFn: (to: string, otp: string) => Promise<void>
): Promise<void> {
    const normalizedEmail = email.toLowerCase().trim();

    // Generate 6-digit random code
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = hashOtp(otp, normalizedEmail);
    const expiresAt = new Date(Date.now() + OTP_EXPIRATION_MINUTES * 60 * 1000);

    // Invalidate any older OTPs for this email
    await prisma.emailVerification.deleteMany({
        where: { email: normalizedEmail },
    });

    // Save new hashed record
    await prisma.emailVerification.create({
        data: {
            email: normalizedEmail,
            otp_hash: otpHash,
            attempts: 0,
            max_attempts: MAX_ATTEMPTS,
            expires_at: expiresAt,
        },
    });

    // Dispatch email
    await sendEmailFn(normalizedEmail, otp);
}

export async function verifyEmailOtp(
    email: string,
    userEnteredOtp: string
): Promise<OtpVerificationResult> {
    const normalizedEmail = email.toLowerCase().trim();
    const cleanOtp = userEnteredOtp.trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
        return { success: false, error: 'Code must be exactly 6 digits.' };
    }

    const record = await prisma.emailVerification.findFirst({
        where: { email: normalizedEmail },
        orderBy: { created_at: 'desc' },
    });

    if (!record) {
        return { success: false, error: 'No verification code found. Please request a new one.' };
    }

    if (new Date() > new Date(record.expires_at)) {
        await prisma.emailVerification.delete({ where: { id: record.id } });
        return { success: false, error: 'Code has expired. Please request a new one.' };
    }

    if (record.attempts >= record.max_attempts) {
        await prisma.emailVerification.delete({ where: { id: record.id } });
        return { success: false, error: 'Too many failed attempts. Please request a new code.' };
    }

    const calculatedHash = hashOtp(cleanOtp, normalizedEmail);
    const storedHashBuffer = Buffer.from(record.otp_hash, 'hex');
    const calculatedHashBuffer = Buffer.from(calculatedHash, 'hex');

    const isMatch =
        storedHashBuffer.length === calculatedHashBuffer.length &&
        crypto.timingSafeEqual(storedHashBuffer, calculatedHashBuffer);

    if (!isMatch) {
        const updatedAttempts = record.attempts + 1;
        await prisma.emailVerification.update({
            where: { id: record.id },
            data: { attempts: { increment: 1 } },
        });

        const remaining = record.max_attempts - updatedAttempts;
        if (remaining <= 0) {
            await prisma.emailVerification.delete({ where: { id: record.id } });
            return { success: false, error: 'Too many failed attempts. Please request a new code.', remainingAttempts: 0 };
        }

        return {
            success: false,
            error: `Incorrect code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
            remainingAttempts: remaining,
        };
    }

    // Atomically mark user verified and purge token
    await prisma.$transaction([
        prisma.user.update({
            where: { email: normalizedEmail },
            data: { is_verified: true },
        }),
        prisma.emailVerification.delete({ where: { id: record.id } }),
    ]);

    return { success: true };
}