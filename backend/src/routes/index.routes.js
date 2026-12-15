import { Router } from "express";
import authRoutes from "./auth.routes.js";
import conversationsRoutes from "./conversation.routes.js";

const router = Router();
router.use(
  "/auth",
  (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  },
  authRoutes,
);

router.use("/conversations", conversationsRoutes);
export default router;
