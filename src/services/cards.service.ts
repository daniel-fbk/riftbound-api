import { getCards, getCardById } from "../models/cards.model.js";
import type { Card, PaginatedCards } from "../types/card.types.js";

export async function fetchCards(
  page: number,
  pageSize: number,
  dir: string,
  rarity?: string,
  domain?: string[],
): Promise<PaginatedCards> {
  return getCards(page, pageSize, dir, rarity, domain);
}

export async function fetchCardById(id: number): Promise<Card | null> {
  return getCardById(id);
}
