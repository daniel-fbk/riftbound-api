export type Card = {
  id: number;
  riftbound_id: string;
  public_code: string;
  tcgplayer_id: string | null;
  name: string;
  collector_number: number;
  set: {
    set_id: string;
    set_name: string;
    label: string;
  };
  attributes: {
    energy: number | null;
    might: number | null;
    power: number | null;
  };
  classification: {
    type: string;
    supertype: string | null;
    rarity: string;
    domains: string[];
  };
  media: {
    image_url: string;
    artist: string;
    accessibility_text: string;
  };
  text: {
    rich: string;
    plain: string;
  };
  tags: string[];
  metadata: {
    clean_name: string;
    alternate_art: boolean;
    overnumbered: boolean;
    signature: boolean;
  };
};

export type PaginatedCards = {
  items: Card[];
  total: number;
  page: number;
  pageSize: number;
  pages: number;
};
