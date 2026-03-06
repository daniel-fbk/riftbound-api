import { Router } from "express";
import { getCards, getCardById } from "../controllers/cards.controller.js";

const router = Router();

router.get("/", getCards);
router.get("/:id", getCardById);

export default router;
