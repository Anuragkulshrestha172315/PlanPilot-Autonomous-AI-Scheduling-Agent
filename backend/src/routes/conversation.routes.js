import { Router } from "express";

const router = Router();


router.post("/", requireAuth, sendMessageValidator, validate);

export default router;
