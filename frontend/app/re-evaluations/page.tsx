import Link from "next/link";
import { redirect } from "next/navigation";

import AppShell from "@/components/AppShell";
import { backendFetch } from "@/lib/backend";

type ReEvaluation = {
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

export default async function ReEvaluationsPage() {
  const userResponse = await backendFetch("/users/me");

  if (!userResponse.ok) {
    redirect("/login");
  }

  const response = await backendFetch("/re-evaluations/");

  if (response.status === 401) {
    redirect("/login");
  }

  const items: ReEvaluation[] = response.ok
    ? await response.json()
    : [];

  const improved = items.filter(
    (item) => item.risk_change === "improved"
  ).length;

  const stable = items.filter(
    (item) => item.risk_change === "stable"
  ).length;

  const worsened = items.filter(
    (item) => item.risk_change === "worsened"
  ).length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">
            Re-Evaluations
          </h1>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-950">
              {items.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Improved
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {improved}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Stable
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-700">
              {stable}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Worsened
            </p>

            <p className="mt-2 text-3xl font-bold text-red-700">
              {worsened}
            </p>
          </div>
        </section>

        <section className="space-y-4">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm">
              No re-evaluations available.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-sm text-slate-500">
                      Re-Evaluation #{item.id}
                    </p>

                    <h2 className="mt-1 text-xl font-bold text-slate-950">
                      Prediction #{item.previous_prediction_id}
                      {" → "}
                      Prediction #{item.current_prediction_id}
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                      {formatDate(item.created_at)}
                    </p>
                  </div>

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

                    <Link
                      href={`/re-evaluations/${item.id}`}
                      className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      View Details
                    </Link>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">
                      Previous Risk
                    </p>

                    <p className="mt-1 font-bold text-slate-950">
                      {item.previous_risk_level}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">
                      Current Risk
                    </p>

                    <p className="mt-1 font-bold text-slate-950">
                      {item.current_risk_level}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">
                      Previous Probability
                    </p>

                    <p className="mt-1 font-bold text-slate-950">
                      {(item.previous_probability * 100).toFixed(2)}%
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">
                      Current Probability
                    </p>

                    <p className="mt-1 font-bold text-slate-950">
                      {(item.current_probability * 100).toFixed(2)}%
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      </div>
    </AppShell>
  );
}