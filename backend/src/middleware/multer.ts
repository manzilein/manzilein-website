import multer from 'multer';
import crypto from 'crypto';

const storage = multer.diskStorage({
    destination: (
        _req: Express.Request,
        _file: Express.Multer.File,
        cb: (error: Error | null, destination: string) => void,
    ) => {
        cb(null, './public/my-uploads');
    },
    filename: (
        _req: Express.Request,
        file: Express.Multer.File,
        cb: (error: Error | null, filename: string) => void,
    ) => {
        crypto.randomBytes(16, (err, raw) => {
        if (err) return cb(err, '');
        cb(null, `${file.fieldname}-${raw.toString('hex')}`);
        });
    },
});

export const upload = multer({ storage });