import { Router } from "express";
import AuthController from "../controllers/auth.js";
import { requireAuth } from "../middlewares/auth.js";

const authRouter = Router();

authRouter.post("/login", AuthController.login);
authRouter.get("/me", requireAuth, AuthController.me);

export default authRouter;
