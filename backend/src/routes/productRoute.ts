import express from 'express';
import { createProduct } from '../controllers/productController.js';
const productRouter = express.Router();
productRouter.post("/addProduct", createProduct);

export default productRouter;