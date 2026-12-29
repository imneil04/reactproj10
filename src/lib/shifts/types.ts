export type ShiftRow = {
  id: string;
  starts_at: string; // ISO timestamp
  ends_at: string;
  unit: string | null;
};

export type RequestType = "swap" | "post";
export type RequestStatus =
  | "open"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "cancelled";

export type ShiftRequest = {
  id: string;
  type: RequestType;
  status: RequestStatus;
  note: string | null;
  decision_note: string | null;
  created_at: string;
  requester_id: string;
  counterpart_id: string | null;
  /** The requester's shift */
  shift: ShiftRow | null;
  /** For swaps: the coworker's shift the requester wants */
  target_shift: ShiftRow | null;
};

/** A coworker's upcoming shift that can be offered in a swap */
export type SwapOption = ShiftRow & {
  user_id: string;
  owner_name: string;
};

export const isActive = (status: RequestStatus) =>
  status === "open" || status === "pending_approval";

/** A request as the admin sees it, including who decided it and when */
export type AdminRequest = ShiftRequest & {
  decided_by: string | null;
  decided_at: string | null;
};

/** A shift on the admin schedule */
export type ScheduleShift = ShiftRow & {
  user_id: string;
  /** True while a swap or pickup request is open or pending on this shift */
  hasActiveRequest: boolean;
};

export type StaffMember = { id: string; full_name: string };
