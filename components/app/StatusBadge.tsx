import { Badge, type BadgeVariant } from "@/components/Badge";
import { STATUS_LABEL, type ProposalStatus } from "@/lib/proposals";

const VARIANT: Record<ProposalStatus, BadgeVariant> = {
  borrador: "accent",
  enviada: "neutral",
  ganada: "success",
};

export function StatusBadge({ status }: { status: ProposalStatus }) {
  return <Badge variant={VARIANT[status]}>{STATUS_LABEL[status]}</Badge>;
}
