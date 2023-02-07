type Timeout = ReturnType<typeof setTimeout>;

export interface UrgentData {
  timeout: Timeout
  tid: string
  urgentAt: number
}
