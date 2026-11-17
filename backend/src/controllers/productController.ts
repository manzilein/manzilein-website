
// src/controllers/productController.ts
import type { Request, Response } from 'express';
import prisma from '../config/sqlConnect.js';
import crypto from 'crypto';

import {
    uploadFileToCloudinary,
    deleteFromCloudinary,
} from '../services/cloudinary.js';

export const createProduct = async (req: Request, res: Response) => {
    const uploadedPublicIds: string[] = [];

    try {
        const files = req.files as {
            [fieldname: string]: Express.Multer.File[];
        };

        const {
            title,
            subtitle,
            description,
            durationDays,
            dayDescriptions
        } = req.body;

        // --- Hero image ---
        const heroFile = files?.heroImage?.[0];

        if (!heroFile) {
            return res.status(400).json({
                error: 'Hero image is required.'
            });
        }

        const heroPublicId = `${heroFile.fieldname}-${crypto.randomBytes(16).toString('hex')}`;

        const heroResult = await uploadFileToCloudinary(
            heroFile.path,
            'products/hero',
            heroPublicId,
        );

        uploadedPublicIds.push(heroResult.public_id);

        // --- Day images ---
        const descriptions: string[] = Array.isArray(dayDescriptions)
            ? dayDescriptions
            : JSON.parse(dayDescriptions || '[]');

        const dayImageFiles = files?.dayImages ?? [];

        const itineraryData = [];

        for (const [i, file] of dayImageFiles.entries()) {
            const dayDesc = descriptions[i] ?? '';

            const publicId = `${file.fieldname}-${crypto.randomBytes(16).toString('hex')}`;

            const result = await uploadFileToCloudinary(
                file.path,
                'products/itinerary',
                publicId,
            );

            uploadedPublicIds.push(result.public_id);

            itineraryData.push({
                dayNumber: i + 1,
                image: result.secure_url,
                description: dayDesc,
            });
        }

        // --- DB write ---
        const newProduct = await prisma.product.create({
            data: {
                title,
                subtitle,
                description,
                heroImage: heroResult.secure_url,
                durationDays: parseInt(durationDays, 10),
                itineraryDays: {
                    create: itineraryData
                },
            },
            include: {
                itineraryDays: true
            },
        });

        return res.status(201).json(newProduct);

    } catch (error) {
        console.error('Product creation failed:', error);

        // Rollback Cloudinary uploads if database operation fails
        await Promise.allSettled(
            uploadedPublicIds.map((id) => deleteFromCloudinary(id)),
        );

        return res.status(500).json({
            error: 'Internal server error'
        });
    }
};
