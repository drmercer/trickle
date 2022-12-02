import { isUrgent, Task } from "../../types/task";

const UrgentLookAhead = 10 * 60 * 1000; // 10 mins

export const isUrgentNow = (currentTime: number) => (t: Task) => {
  return isUrgent(t) && t.urgentAt <= currentTime;
}

export const isUrgentSoon = (currentTime: number) => (t: Task) => {
  return isUrgent(t) && !isUrgentNow(currentTime)(t) && t.urgentAt <= currentTime + UrgentLookAhead;
}

