export type ExtractionResult = {
  text: string | null;
  hash: string;
  fetchedAt: Date;
  unsupported?: boolean;
  note?: string;
};

export interface ExtractionAdapter {
  extract(url: string): Promise<ExtractionResult>;
}
