export type SocialPublishResult = {
  status: "published" | "mock_published" | "failed";
  url?: string;
  error?: string;
};

export interface SocialPublisherAdapter {
  publish(input: {
    channel: "linkedin" | "instagram";
    body: string;
    mediaUrls?: string[];
  }): Promise<SocialPublishResult>;
}
