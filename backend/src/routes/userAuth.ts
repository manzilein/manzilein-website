import express from "express"
import { register, login, verifyEmail, resendVerificationOtp, checkAuth } from "../controllers/userAuthenticate.js";
const userAuthRouter = express.Router()

userAuthRouter.post("/register", register);
userAuthRouter.post("/login", login);
userAuthRouter.post("/verify-otp", verifyEmail);
userAuthRouter.post("/resend-otp", resendVerificationOtp);
userAuthRouter.get("/check-auth", checkAuth);

export default userAuthRouter;