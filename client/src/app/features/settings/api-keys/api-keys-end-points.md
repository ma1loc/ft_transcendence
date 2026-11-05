GET    /api/api-keys        → { apiKeys: ApiKey[], totalAPIKeys: number }

-------------------------------------------------------------------------

POST   /api/api-keys        body: { name: string }
                            → ApiKey + key: string   (full key, returned ONLY this once)

-------------------------------------------------------------------------

DELETE /api/api-keys/:id    → 204 No Content

-------------------------------------------------------------------------

ApiKey = {
  id: number,
  name: string,
  prefix: string,            // "sq_live_"
  last4: string,             // "7f3a"
  createdAt: string,         // ISO 8601
  lastUsedAt: string | null  // ISO 8601, null = never used
}
