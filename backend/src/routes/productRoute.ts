import express from "express";
import { upload } from "../middleware/multer.js";
import { adminMiddleware } from "../middleware/adminMiddleware.js";
import { createProduct, getAllProducts, getProductById, setQuickGetaway, getQuickGetaways } from "../controllers/productController.js";

const productRouter = express.Router();

// Admin only. The guards run BEFORE multer, so non-admins can't upload files.
productRouter.post(
    "/addProduct",
    adminMiddleware,
    upload.fields([
        { name: "heroImage", maxCount: 1 },
        { name: "dayImages", maxCount: 10 },
        { name: "galleryImages", maxCount: 4 },
    ]),
    createProduct
);

// Public: the homepage needs this
productRouter.get("/fetchProducts", getAllProducts);
productRouter.get('/fetchQuickGetaways', getQuickGetaways);   // public
productRouter.get("/getProductById/:id", getProductById);
productRouter.patch('/quickGetaway/:id', adminMiddleware, setQuickGetaway);  // admin only

export default productRouter;