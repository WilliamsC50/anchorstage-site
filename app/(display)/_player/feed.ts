// What /api/screen/[slug]/feed returns to a paired screen.

export type ScreenImage = { key: string; url: string; expires_at: string | null };

export type FeedScreen = {
  slug: string;
  type: string;
  display_name: string;
  website_url: string | null;
  tip_url: string | null;
  attribution_text: string | null;
  default_notice: string | null;
  default_subnotice: string | null;
  accent_color: string | null;
  secondary_color: string | null;
  background: ScreenImage | null;
  logo: ScreenImage | null;
};

export type FeedPerformer = { id: string; name: string; song: string | null };

export type FeedSession = {
  notice: string | null;
  subnotice: string | null;
  carousel_enabled: boolean;
  now_playing: { name: string; song: string | null } | null;
  up_next: FeedPerformer[];
};

export type FeedSlide = {
  id: string;
  title: string | null;
  body: string | null;
  image: ScreenImage | null;
};

export type LiveFeed = {
  state: "OK";
  poll_seconds: number;
  screen: FeedScreen;
  session: FeedSession | null;
  slides: FeedSlide[];
};

export type Feed = LiveFeed | { state: "OFF"; poll_seconds: number };

export type Pairing = {
  secret: string;
  code: string;
  pair_url: string;
  manual_url: string;
};
