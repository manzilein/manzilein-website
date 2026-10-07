import express from "express"
import { register, login, verifyEmail, resendVerificationOtp } from "../controllers/userAuthenticate";
const userAuthRouter = express.Router()

userAuthRouter.post("/register", register);
userAuthRouter.post("/login", login);
userAuthRouter.post("/verify-otp", verifyEmail);
userAuthRouter.post("/resend-otp", resendVerificationOtp);

export default userAuthRouter;