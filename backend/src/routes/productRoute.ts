import express from "express";
import { upload } from "../middleware/multer.js";
import { adminMiddleware, requireAdmin } from "../middleware/adminMiddleware.js";
import { createProduct, getAllProducts } from "../controllers/productController.js";

const productRouter = express.Router();

// Admin only. The guards run BEFORE multer, so non-admins can't upload files.
productRouter.post(
    "/addProduct",
    adminMiddleware,
    requireAdmin,
    upload.fields([
        { name: "heroImage", maxCount: 1 },
        { name: "dayImages", maxCount: 10 },
        { name: "galleryImages", maxCount: 4 },
    ]),
    createProduct
);

// Public: the homepage needs this
productRouter.get("/fetchProducts", getAllProducts);

export default productRouter;