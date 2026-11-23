import express from 'express';
import { upload } from "../middleware/multer.js";
import { createProduct, getAllProducts } from '../controllers/productController.js';
const productRouter = express.Router();
productRouter.post("/addProduct",upload.fields([
        { name: "heroImage", maxCount: 1 },
        { name: "dayImages", maxCount: 10 }
    ]), createProduct);

productRouter.get("/fetchProducts", getAllProducts);

export default productRouter;