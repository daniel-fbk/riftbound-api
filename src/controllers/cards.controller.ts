import type { NextFunction, Request, Response } from "express";
import { fetchCards, fetchCardById } from "../services/cards.service.js";

const allowedRarity = ["Common", "Uncommon", "Rare", "Epic", "Showcase"];
const allowedDomain = ["Body", "Calm", "Chaos", "Fury", "Mind", "Order", "Colorless"];
// const sortFields = ["name"];

export async function getCards(req: Request, res: Response, next: NextFunction) {
  try {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 30;
    const dir = (req.query.dir as string) === "desc" || req.query.dir === "-1" ? "DESC" : "ASC";

    const rarity = req.query.rarity as string | undefined;

    if (rarity && !allowedRarity.includes(rarity)) {
      res.status(400).json({
        message: `Please use correct values for rarity: ${allowedRarity.join(", ")}`,
      });
      return;
    }

    const domain = req.query.domain
      ? ((Array.isArray(req.query.domain) ? req.query.domain : [req.query.domain]) as string[])
      : undefined;

    if (domain && !domain.every((d) => allowedDomain.includes(d))) {
      res.status(400).json({
        message: `Please use correct values for domain: ${allowedDomain.join(", ")}`,
      });
      return;
    }

    const cards = await fetchCards(page, pageSize, dir, rarity, domain);
    res.json(cards);
  } catch (err) {
    next(err);
  }
}

export async function getCardById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const card = await fetchCardById(id);

    if (!card) {
      res.status(404).json({ message: "Card not found" });
      return;
    }

    res.json(card);
  } catch (err) {
    next(err);
  }
}
