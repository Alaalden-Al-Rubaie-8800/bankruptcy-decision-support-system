import Link from "next/link";
import { redirect } from "next/navigation";

import AppShell from "@/components/AppShell";
import { backendFetch } from "@/lib/backend";

type MonitoringData = {
  prediction_id?: number;
  bankruptcy_probability?: number;
  risk_level?: string | null;
  monitoring_status?: string | null;
  requires_follow_up?: boolean;
  open_actions_count?: number;
  scheduled_actions_count?: number;
  escalated_actions_count?: number;
  next_review?: string | null;
};

function formatDate(value?: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatProbability(value?: number) {
  if (typeof value !== "number") {
    return "—";
  }

  return `${(value * 100).toFixed(2)}%`;
}

function riskClasses(risk?: string | null) {
  switch ((risk ?? "").toLowerCase()) {
    case "critical":
      return "bg-red-100 text-red-700";

    case "high":
      return "bg-orange-100 text-orange-700";

    case "medium":
      return "bg-amber-100 text-amber-700";

    case "low":
      return "bg-emerald-100 text-emerald-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

function statusClasses(status?: string | null) {
  switch ((status ?? "").toLowerCase()) {
    case "completed":
      return "bg-emerald-100 text-emerald-700";

    case "active":
      return "bg-sky-100 text-sky-700";

    case "pending":
      return "bg-amber-100 text-amber-700";

    case "scheduled":
      return "bg-violet-100 text-violet-700";

    case "waiting_for_new_data":
      return "bg-purple-100 text-purple-700";

    case "escalated":
      return "bg-red-100 text-red-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

function displayStatus(status?: string | null) {
  if (!status) {
    return "Not Available";
  }

  return status.replaceAll("_", " ");
}

export default async function MonitoringPage() {
  const userResponse = await backendFetch("/users/me");

  if (!userResponse.ok) {
    redirect("/login");
  }

  const response = await backendFetch(
    "/agent-actions/monitoring"
  );

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    return (
      <AppShell>
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-slate-600">
            No monitoring data is currently available.
          </p>
        </div>
      </AppShell>
    );
  }

  const data =
    (await response.json()) as MonitoringData;

  const riskLevel =
    data.risk_level ?? "Unknown";

  const monitoringStatus =
    data.monitoring_status ?? "Not Available";

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-3xl font-bold text-slate-950">
            Monitoring Center
          </h1>

          <Link
            href="/monitoring/case"
            className="inline-flex w-fit items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            View Case
          </Link>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">
                Current Prediction
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-950">
                {data.prediction_id
                  ? `#${data.prediction_id}`
                  : "—"}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${riskClasses(
                  data.risk_level
                )}`}
              >
                {riskLevel === "Unknown"
                  ? "Risk Not Available"
                  : `${riskLevel} Risk`}
              </span>

              <span
                className={`rounded-full px-4 py-2 text-sm font-semibold ${statusClasses(
                  data.monitoring_status
                )}`}
              >
                {displayStatus(
                  monitoringStatus
                )}
              </span>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Bankruptcy Probability
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-950">
              {formatProbability(
                data.bankruptcy_probability
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Open Actions
            </p>

            <p className="mt-2 text-2xl font-bold text-slate-950">
              {data.open_actions_count ?? 0}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Next Review
            </p>

            <p className="mt-2 font-semibold text-slate-950">
              {formatDate(
                data.next_review
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Follow-Up
            </p>

            <p className="mt-2 text-lg font-bold text-slate-950">
              {data.requires_follow_up
                ? "Required"
                : "Not Required"}
            </p>
          </div>
        </section>
      </div>
    </AppShell>
  );
}