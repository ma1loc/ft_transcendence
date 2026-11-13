export type ApiKey = {
  id: number;
  name: string;
  keyPrefix: string;
  keySuffix: string;
  isActive: boolean;
  createdAt: string;
  lastUsedAt: string | null;
};

// > full API key show only once on the creation.
export type createdApiKey = {
  id: number;
  name: string;
  apiKey: string;
  createdAt: string;
};
