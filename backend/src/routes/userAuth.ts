import express from "express"
import { register, login } from "../controllers/userAuthenticate";
const userAuthRouter = express.Router()

userAuthRouter.post("/register", register);
userAuthRouter.post("/login", login);

export default userAuthRouter;