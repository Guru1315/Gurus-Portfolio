export function initPortfolio(cfg: {
  name: string;
  firstName: string;
  email: string;
  colourPortrait: string | null;
  /** Supabase project the contact form saves enquiries to (public URL + publishable key). */
  enquiries?: { url: string; key: string };
}): Promise<void>;
