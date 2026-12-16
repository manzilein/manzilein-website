import express from "express"
import { register, googleLogin, login, verifyEmail, resendVerificationOtp, checkAuth, logout } from "../controllers/userAuthenticate.js";
import {authenticate} from "../middleware/userMiddleware.js"
const userAuthRouter = express.Router()

userAuthRouter.post("/register", register);
userAuthRouter.post("/login", login);
userAuthRouter.post("/logout", authenticate, logout);
userAuthRouter.post("/verify-otp", verifyEmail);
userAuthRouter.post("/resend-otp", resendVerificationOtp);
userAuthRouter.get("/check-auth", checkAuth);
userAuthRouter.post("/googleLogin", googleLogin);


export default userAuthRouter;