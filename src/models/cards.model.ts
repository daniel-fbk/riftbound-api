import pool from "../database/database.js";
import type { Card, PaginatedCards } from "../types/card.types.js";

function mapCard(row: any): Card {
  return {
    id: row.id,
    riftbound_id: row.riftbound_id,
    public_code: row.public_code,
    tcgplayer_id: row.tcgplayer_id,
    name: row.name,
    collector_number: row.collector_number,
    set: {
      set_id: row.set_id,
      set_name: row.set_name,
      label: row.label,
    },
    attributes: {
      energy: row.energy,
      might: row.might,
      power: row.power,
    },
    classification: {
      type: row.type,
      supertype: row.supertype,
      rarity: row.rarity,
      domains: row.domains,
    },
    text: {
      rich: row.rich,
      plain: row.plain,
    },
    media: {
      image_url: row.image_url,
      artist: row.artist,
      accessibility_text: row.accessibility_text,
    },
    tags: row.tags,
    metadata: {
      clean_name: row.clean_name,
      alternate_art: row.alternate_art,
      overnumbered: row.overnumbered,
      signature: row.signature,
    },
  };
}

export async function getCards(
  page: number,
  pageSize: number,
  dir: string,
  rarity?: string,
  domain?: string[],
): Promise<PaginatedCards> {
  const offset = (page - 1) * pageSize;
  const params: unknown[] = [pageSize, offset];

  let whereQuery = "WHERE 1=1";

  if (rarity) {
    params.push(rarity);
    whereQuery += ` AND cl.rarity = $${params.length}`;
  }

  if (domain && domain.length > 0) {
    params.push(domain);
    whereQuery += ` AND cd.domain = ANY($${params.length}::domain_type[])`;
  }

  const [cardsResult, countResult] = await Promise.all([
    pool.query(
      `SELECT 
      c.id,
      c.riftbound_id,
      c.public_code,
      c.tcgplayer_id,
      c.name,
      c.collector_number,
      s.name AS set_name,
      s.set_id,
      s.label,
      a.energy,
      a.might,
      a.power,
      cl.type,
      cl.supertype,
      cl.rarity,
      m.image_url,
      m.artist,
      m.accessibility_text,
      ct.rich,
      ct.plain,
      mt.clean_name,
      mt.alternate_art,
      mt.overnumbered,
      mt.signature,
      ARRAY_AGG(DISTINCT cd.domain::text) AS domains,
      ARRAY_REMOVE(ARRAY_AGG(DISTINCT t.tag), NULL) AS tags
    FROM cards c
    JOIN sets s ON c.set_id = s.id
    JOIN attributes a ON c.id = a.card_id
    JOIN classification cl ON c.id = cl.card_id
    JOIN media m ON c.id = m.card_id
    JOIN card_texts ct ON c.id = ct.card_id
    JOIN metadata mt ON c.id = mt.card_id
    LEFT JOIN card_domains cd ON c.id = cd.card_id
    LEFT JOIN card_tags t ON c.id = t.card_id
    ${whereQuery}
    GROUP BY c.id, s.name, s.set_id, s.label, cl.supertype, mt.alternate_art, mt.overnumbered, mt.signature,
         a.energy, a.might, a.power, cl.type, cl.rarity, m.image_url, m.artist,
         m.accessibility_text, ct.rich, ct.plain, mt.clean_name, c.riftbound_id,
         c.public_code, c.tcgplayer_id, c.name, c.collector_number
    ORDER BY c.id ${dir}
    LIMIT $1 OFFSET $2`,
      params,
    ),
    pool.query(`SELECT COUNT(*) FROM cards`),
  ]);

  return {
    items: cardsResult.rows.map(mapCard),
    total: parseInt(countResult.rows[0].count),
    page,
    pageSize,
    pages: Math.ceil(parseInt(countResult.rows[0].count) / pageSize),
  };
}

export async function getCardById(id: number): Promise<Card | null> {
  const result = await pool.query(
    `SELECT 
    c.id,
    c.riftbound_id,
    c.public_code,
    c.tcgplayer_id,
    c.name,
    c.collector_number,
    s.name AS set_name,
    s.set_id,
    s.label,
    a.energy,
    a.might,
    a.power,
    cl.type,
    cl.supertype,
    cl.rarity,
    m.image_url,
    m.artist,
    m.accessibility_text,
    ct.rich,
    ct.plain,
    mt.clean_name,
    mt.alternate_art,
    mt.overnumbered,
    mt.signature,
    ARRAY_AGG(DISTINCT cd.domain::text) AS domains,
    ARRAY_REMOVE(ARRAY_AGG(DISTINCT t.tag), NULL) AS tags
  FROM cards c
  JOIN sets s ON c.set_id = s.id
  JOIN attributes a ON c.id = a.card_id
  JOIN classification cl ON c.id = cl.card_id
  JOIN media m ON c.id = m.card_id
  JOIN card_texts ct ON c.id = ct.card_id
  JOIN metadata mt ON c.id = mt.card_id
  LEFT JOIN card_domains cd ON c.id = cd.card_id
  LEFT JOIN card_tags t ON c.id = t.card_id
  WHERE c.id = $1
  GROUP BY c.id, s.name, s.set_id, s.label, cl.supertype, mt.alternate_art, mt.overnumbered, mt.signature,
         a.energy, a.might, a.power, cl.type, cl.rarity, m.image_url, m.artist,
         m.accessibility_text, ct.rich, ct.plain, mt.clean_name, c.riftbound_id,
         c.public_code, c.tcgplayer_id, c.name, c.collector_number`,
    [id],
  );
  return result.rows.length === 0 ? null : mapCard(result.rows[0]);
}
