import type { Status } from "@/lib/ration-desk";

const LOOK: Record<Status, { label: string; background: string; color: string }> = {
  eligible: { label: "Eligible", background: "#dff3e4", color: "#1b6b33" },
  review: { label: "Review", background: "#fff3cd", color: "#7a5a00" },
  not_eligible: { label: "Not eligible", background: "#fbe0e0", color: "#9b1c1c" },
};

export function statusLabel(status: Status): string {
  return LOOK[status].label;
}

export default function StatusBadge({ status }: { status: Status }) {
  const { label, background, color } = LOOK[status];
  return (
    <span style={{ padding: "2px 8px", borderRadius: 12, fontSize: 13, background, color }}>
      {label}
    </span>
  );
}
