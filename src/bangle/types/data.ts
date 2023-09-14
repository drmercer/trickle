type Timeout = ReturnType<typeof setTimeout>;

export interface UrgentData {
  timeout: Timeout;
  key: string;
  urgentAt: number;
}
