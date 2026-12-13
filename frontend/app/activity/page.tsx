import Link from "next/link";
import { redirect } from "next/navigation";

import AppShell from "@/components/AppShell";
import { backendFetch } from "@/lib/backend";

type AgentAction = {
  id: number;
  prediction_id: number;
  action_type: string;
  title: string;
  priority: string;
  status: string;
  executed_at: string | null;
  created_at: string;
};

function formatDate(value: string | null) {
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

function statusClasses(status: string) {
  switch (status.toLowerCase()) {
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

function priorityClasses(priority: string) {
  switch (priority.toLowerCase()) {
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

export default async function ActivityPage() {
  const userResponse = await backendFetch("/users/me");

  if (!userResponse.ok) {
    redirect("/login");
  }

  const response = await backendFetch("/agent-actions/");

  if (response.status === 401) {
    redirect("/login");
  }

  const actions: AgentAction[] = response.ok
    ? await response.json()
    : [];

  const latestActions = actions.slice(0, 10);

  const notifications = actions.filter(
    (action) => action.action_type === "SEND_NOTIFICATION"
  );

  const escalations = actions.filter(
    (action) => action.action_type === "ESCALATE_CASE"
  );

  const completed = actions.filter(
    (action) => action.status === "completed"
  ).length;

  return (
    <AppShell>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-slate-950">
          Activity
        </h1>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Activity
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-950">
              {actions.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Completed
            </p>

            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {completed}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Notifications
            </p>

            <p className="mt-2 text-3xl font-bold text-sky-700">
              {notifications.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Escalations
            </p>

            <p className="mt-2 text-3xl font-bold text-red-700">
              {escalations.length}
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-950">
              Recent Activity
            </h2>
          </div>

          {latestActions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No activity available.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {latestActions.map((action) => (
                <div
                  key={action.id}
                  className="flex flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-slate-950">
                      {action.title}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-3">
                      <span className="text-xs font-semibold text-sky-700">
                        {action.action_type}
                      </span>

                      <span className="text-xs text-slate-400">
                        Prediction #{action.prediction_id}
                      </span>

                      <span className="text-xs text-slate-400">
                        {formatDate(
                          action.executed_at ??
                            action.created_at
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(
                        action.status
                      )}`}
                    >
                      {action.status}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityClasses(
                        action.priority
                      )}`}
                    >
                      {action.priority}
                    </span>

                    <Link
                      href={`/agent/actions/${action.id}`}
                      className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}