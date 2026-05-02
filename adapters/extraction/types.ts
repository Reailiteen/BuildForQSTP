export interface ExtractionAdapter {
  extract(url: string): Promise<{ text: string | null; hash: string; fetchedAt: Date }>;
}
