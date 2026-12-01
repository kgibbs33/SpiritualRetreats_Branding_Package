import { createAdminClient } from "@/lib/supabase/admin";
import type { AdminIdentity } from "@/lib/admin/auth";

export async function logAdminAction(
  who: AdminIdentity,
  entry: {
    action: string;
    entityType: string;
    entityId?: string;
    fromStatus?: string | null;
    toStatus?: string | null;
    note?: string | null;
  }
): Promise<void> {
  const { error } = await createAdminClient().from("admin_audit_log").insert({
    admin_user_id: who.id,
    admin_name: who.name,
    action: entry.action,
    entity_type: entry.entityType,
    entity_id: entry.entityId ?? null,
    from_status: entry.fromStatus ?? null,
    to_status: entry.toStatus ?? null,
    note: entry.note ?? null,
  });
  if (error) throw new Error("Could not write the audit log");
}
