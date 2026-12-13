import Link from "next/link";
import { redirect } from "next/navigation";

import AppShell from "@/components/AppShell";
import { backendFetch } from "@/lib/backend";

type AgentAction = {
  id: number;
  prediction_id: number;
  action_type: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  deadline: string | null;
  executed_at: string | null;
  result: string | null;
};

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleString("en-GB", {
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

export default async function AgentActionsPage() {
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

  const completed = actions.filter(
    (action) => action.status === "completed"
  ).length;

  const active = actions.filter(
    (action) => action.status === "active"
  ).length;

  const pending = actions.filter(
    (action) => action.status === "pending"
  ).length;

  const waiting = actions.filter(
    (action) =>
      action.status === "scheduled" ||
      action.status === "waiting_for_new_data"
  ).length;

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-950">
            Agent Actions
          </h1>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total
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
              Active
            </p>

            <p className="mt-2 text-3xl font-bold text-sky-700">
              {active}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Pending
            </p>

            <p className="mt-2 text-3xl font-bold text-amber-700">
              {pending}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Scheduled
            </p>

            <p className="mt-2 text-3xl font-bold text-violet-700">
              {waiting}
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h2 className="text-lg font-bold text-slate-950">
              Action History
            </h2>
          </div>

          {actions.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No actions available.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-4">
                      Action
                    </th>

                    <th className="px-6 py-4">
                      Prediction
                    </th>

                    <th className="px-6 py-4">
                      Status
                    </th>

                    <th className="px-6 py-4">
                      Priority
                    </th>

                    <th className="px-6 py-4">
                      Deadline
                    </th>

                    <th className="px-6 py-4">
                      Executed
                    </th>

                    <th className="px-6 py-4">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {actions.map((action) => (
                    <tr
                      key={action.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="min-w-72 px-6 py-5">
                        <div>
                          <p className="font-bold text-slate-950">
                            {action.title}
                          </p>

                          <p className="mt-1 text-xs font-semibold text-sky-700">
                            {action.action_type}
                          </p>

                          {action.description && (
                            <p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">
                              {action.description}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 font-semibold text-slate-700">
                        #{action.prediction_id}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${statusClasses(
                            action.status
                          )}`}
                        >
                          {action.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${priorityClasses(
                            action.priority
                          )}`}
                        >
                          {action.priority}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                        {formatDate(action.deadline)}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-slate-600">
                        {formatDate(action.executed_at)}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        <Link
                          href={`/agent/actions/${action.id}`}
                          className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}