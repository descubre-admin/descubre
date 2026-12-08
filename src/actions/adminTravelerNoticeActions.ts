"use server";

import { redirect } from "next/navigation";

import { notifyMatchingOwners } from "@/lib/travelerRequestNotices";
import { requireLocalityAdmin } from "@/services/adminLocalityService";

export async function retryTravelerNoticesAction() {
  const admin = await requireLocalityAdmin();
  const { data, error } = await admin.from("traveler_notice_jobs").select("request_id")
    .lte("available_at", new Date().toISOString()).order("available_at").limit(5);
  if (error) redirect("/dashboard/admin/localidades?avisos=error");

  const results = await Promise.allSettled((data ?? []).map(({ request_id }) => notifyMatchingOwners(request_id)));
  if (results.some(({ status }) => status === "rejected")) redirect("/dashboard/admin/localidades?avisos=error");
  redirect("/dashboard/admin/localidades?avisos=revisados");
}
