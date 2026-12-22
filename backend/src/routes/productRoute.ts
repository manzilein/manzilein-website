import express from "express";
import { upload } from "../middleware/multer.js";
import { adminMiddleware } from "../middleware/adminMiddleware.js";
import { createProduct, 
    getAllProducts, 
    getProductById, 
    setQuickGetaway, 
    getQuickGetaways, 
    updateProduct,
    deleteProduct,
 } from "../controllers/productController.js";
 import { searchProducts } from "../controllers/productSearchController.js";

const productRouter = express.Router();

const productUploads = upload.fields([
    { name: 'heroImage', maxCount: 1 },
    { name: 'galleryImages', maxCount: 4 },
    { name: 'dayImages' },
]);

// Admin only. The guards run BEFORE multer, so non-admins can't upload files.
productRouter.post("/addProduct", adminMiddleware, productUploads, createProduct);

// Public: the homepage needs this
productRouter.get("/fetchProducts", getAllProducts);
productRouter.get('/fetchQuickGetaways', getQuickGetaways);   // public
productRouter.get("/getProductById/:id", getProductById);
productRouter.patch('/quickGetaway/:id', adminMiddleware, setQuickGetaway);  // admin only
productRouter.patch('/updateProduct/:id', adminMiddleware, productUploads, updateProduct);
productRouter.delete('/deleteProduct/:id', adminMiddleware, deleteProduct);   
productRouter.get("/search", searchProducts);

export default productRouter;