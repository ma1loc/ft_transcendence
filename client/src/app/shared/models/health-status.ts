export type ServiceHealthState = "healthy" | "degraded" | "unhealthy";

export type BackupStatus = {
  lastSuccessfulAt: string | null;
  maxAgeHours: number;
  state: string;
};

export type HealthStatusResponse = {
  status: ServiceHealthState;
  checkedAt: string;
  services: Record<string, ServiceHealthState>;
  backups: BackupStatus | null;
};
