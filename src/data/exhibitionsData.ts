export interface TradeShowEvent {
  id: string;
  title: string;
  year: string;
  location: string;
  category: string;
  description: string;
  imageUrl: string;
  standNumber?: string;
  featured?: boolean;
  order?: number;
}

// Hidden on customer-facing pages until real exhibition photography is uploaded via Admin.
export const INITIAL_EXHIBITIONS: TradeShowEvent[] = [];
