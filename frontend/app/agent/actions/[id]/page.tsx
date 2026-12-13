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

type PageProps = {
  params: Promise<{
    id: string;
  }>;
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

export default async function ActionDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;

  const userResponse = await backendFetch("/users/me");

  if (!userResponse.ok) {
    redirect("/login");
  }

  const response = await backendFetch(
    `/agent-actions/${id}`
  );

  if (response.status === 401) {
    redirect("/login");
  }

  if (!response.ok) {
    return (
      <AppShell>
        <div className="mx-auto max-w-4xl space-y-6">
          <Link
            href="/agent/actions"
            className="inline-flex text-sm font-semibold text-sky-700 hover:underline"
          >
            ← Back to Actions
          </Link>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
            Unable to load this action.
          </div>
        </div>
      </AppShell>
    );
  }

  const action =
    (await response.json()) as AgentAction;

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-sky-700">
              Action #{action.id}
            </p>

            <h1 className="mt-1 text-3xl font-bold text-slate-950">
              {action.title}
            </h1>
          </div>

          <Link
            href="/agent/actions"
            className="inline-flex w-fit items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            ← Back
          </Link>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${statusClasses(
                action.status
              )}`}
            >
              {action.status}
            </span>

            <span
              className={`rounded-full px-3 py-1 text-sm font-semibold ${priorityClasses(
                action.priority
              )}`}
            >
              {action.priority} priority
            </span>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
              Prediction #{action.prediction_id}
            </span>

            <span className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-700">
              {action.action_type}
            </span>
          </div>

          {action.description && (
            <p className="mt-6 leading-7 text-slate-600">
              {action.description}
            </p>
          )}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Deadline
            </p>

            <p className="mt-2 font-semibold text-slate-950">
              {formatDate(action.deadline)}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Executed At
            </p>

            <p className="mt-2 font-semibold text-slate-950">
              {formatDate(action.executed_at)}
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">
            Result
          </h2>

          <p className="mt-3 leading-7 text-slate-600">
            {action.result ||
              "No result is available yet."}
          </p>
        </section>
      </div>
    </AppShell>
  );
}