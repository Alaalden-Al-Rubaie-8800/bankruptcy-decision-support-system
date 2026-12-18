import Link from "next/link";
import { redirect } from "next/navigation";

import AppShell from "@/components/AppShell";
import { backendFetch } from "@/lib/backend";

type ReEvaluationDetails = {
  id: number;
  previous_prediction_id: number;
  current_prediction_id: number;
  previous_risk_level: string;
  current_risk_level: string;
  previous_probability: number;
  current_probability: number;
  probability_change: number;
  risk_change: string;
  decision: string;
  created_at: string;
};

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function changeClasses(change: string) {
  switch (change.toLowerCase()) {
    case "improved":
      return "bg-emerald-100 text-emerald-700";

    case "worsened":
      return "bg-red-100 text-red-700";

    case "stable":
      return "bg-slate-100 text-slate-700";

    default:
      return "bg-slate-100 text-slate-700";
  }
}

function riskClasses(risk: string) {
  switch (risk.toLowerCase()) {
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

function formatProbabilityChange(value: number) {
  const percentage = value * 100;

  if (Math.abs(percentage) < 0.005) {
    return "0.00%";
  }

  return `${percentage.toFixed(2)}%`;
}

export default async function ReEvaluationDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;

  const userResponse = await backendFetch("/users/me");

  if (!userResponse.ok) {
    redirect("/login");
  }

  const response = await backendFetch(
    `/re-evaluations/${id}`
  );

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    return (
      <AppShell>
        <div className="mx-auto max-w-5xl space-y-6">
          <Link
            href="/re-evaluations"
            className="inline-flex text-sm font-semibold text-sky-700 hover:underline"
          >
            ← Back to Re-Evaluations
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-slate-600">
              Unable to load this re-evaluation.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  const item =
    (await response.json()) as ReEvaluationDetails;

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sky-700">
              Re-Evaluation #{item.id}
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-950">
              Prediction #{item.previous_prediction_id}
              {" → "}
              Prediction #{item.current_prediction_id}
            </h1>
          </div>

          <Link
            href="/re-evaluations"
            className="inline-flex w-fit items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ← Back
          </Link>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${changeClasses(
                item.risk_change
              )}`}
            >
              {item.risk_change}
            </span>

            <span className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-700">
              {item.decision}
            </span>

            <span className="text-sm text-slate-500">
              {formatDate(item.created_at)}
            </span>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Previous Prediction
            </p>

            <p className="mt-2 text-xl font-bold text-slate-950">
              #{item.previous_prediction_id}
            </p>

            <div className="mt-5 flex items-center justify-between gap-4">
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${riskClasses(
                  item.previous_risk_level
                )}`}
              >
                {item.previous_risk_level} Risk
              </span>

              <span className="font-bold text-slate-950">
                {(item.previous_probability * 100).toFixed(2)}%
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">
              Current Prediction
            </p>

            <p className="mt-2 text-xl font-bold text-slate-950">
              #{item.current_prediction_id}
            </p>

            <div className="mt-5 flex items-center justify-between gap-4">
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${riskClasses(
                  item.current_risk_level
                )}`}
              >
                {item.current_risk_level} Risk
              </span>

              <span className="font-bold text-slate-950">
                {(item.current_probability * 100).toFixed(2)}%
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">
            Probability Change
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-950">
            {formatProbabilityChange(
              item.probability_change
            )}
          </p>
        </section>
      </div>
    </AppShell>
  );
}