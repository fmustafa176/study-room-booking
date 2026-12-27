export type Role = "student" | "staff";

/** A: study room */
export interface Resource {
  id: string;
  name: string;
  building: string;
  capacity: number;
  available: boolean;
  description?: string;
}

/** B: booking of a study room */
export interface Booking {
  id: string;
  resourceId: string;
  resourceName?: string;
  startTime: string;
  endTime: string;
  status: string;
}

export interface NewBooking {
  resourceId: string;
  resourceName: string;
  startTime: string;
  endTime: string;
}

export interface Page<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export const BOOKING_STATUSES = ["pending", "confirmed", "completed"] as const;
