"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Ticket,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
  TrendingUp,
  Timer,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

type TicketStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CANCELLED";

type TicketPriority = "LOW" | "MEDIUM" | "HIGH";

type RecentTicket = {
  id: string;
  title: string;
  status: TicketStatus;
  priority: TicketPriority;
  createdAt: string;
  category: {
    name: string;
  };
};

type DashboardData = {
  totalTickets: number;
  statusCounts: Record<TicketStatus, number>;
  priorityCounts: Record<TicketPriority, number>;
  recentTickets: RecentTicket[];

  resolutionRate: number;
  averageResolutionHours: number | null;

  monthlyTrend: {
    month: string;
    tickets: number;
  }[];
};

type DashboardApiResponse = {
  success: boolean;
  message?: string;
  data?: DashboardData;
};

const statusColors: Record<TicketStatus, string> = {
  OPEN: "#3B82F6",
  IN_PROGRESS: "#F59E0B",
  RESOLVED: "#22C55E",
  CANCELLED: "#64748B",
};

const priorityColors: Record<TicketPriority, string> = {
  LOW: "#22C55E",
  MEDIUM: "#F59E0B",
  HIGH: "#EF4444",
};

const statusStyles: Record<TicketStatus, string> = {
  OPEN: "bg-blue-50 text-blue-700",
  IN_PROGRESS: "bg-amber-50 text-amber-700",
  RESOLVED: "bg-green-50 text-green-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

const priorityStyles: Record<TicketPriority, string> = {
  LOW: "bg-green-50 text-green-700",
  MEDIUM: "bg-amber-50 text-amber-700",
  HIGH: "bg-red-50 text-red-700",
};

function formatStatus(status: TicketStatus) {
  return status.replace("_", " ");
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch("/api/dashboard/stats", {
          cache: "no-store",
        });

        const result = (await response.json()) as DashboardApiResponse;

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Unable to load dashboard");
        }

        setDashboard(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    void loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={35}
            className="mx-auto animate-spin text-indigo-600"
          />
          <p className="mt-3 text-sm text-slate-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !dashboard) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <p className="font-semibold text-red-700">Unable to load dashboard</p>
        <p className="mt-2 text-sm text-red-600">
          {error || "No dashboard data available"}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const statusData = (
    Object.entries(dashboard.statusCounts) as [TicketStatus, number][]
  ).map(([status, count]) => ({
    name: formatStatus(status),
    value: count,
    fill: statusColors[status],
  }));

  const priorityData = (
    Object.entries(dashboard.priorityCounts) as [TicketPriority, number][]
  ).map(([priority, count]) => ({
    name: priority,
    tickets: count,
    fill: priorityColors[priority],
  }));

  const monthlyTrend = dashboard.monthlyTrend;

  const resolutionRate = Math.min(100, Math.max(0, dashboard.resolutionRate));

  const averageResolutionTime =
    dashboard.averageResolutionHours === null
      ? "N/A"
      : dashboard.averageResolutionHours >= 24
        ? `${(dashboard.averageResolutionHours / 24).toFixed(1)} days`
        : `${dashboard.averageResolutionHours} hours`;

  const summaryCards = [
    {
      title: "Total Tickets",
      value: dashboard.totalTickets,
      icon: Ticket,
      style: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Open Tickets",
      value: dashboard.statusCounts.OPEN,
      icon: AlertCircle,
      style: "bg-blue-50 text-blue-600",
    },
    {
      title: "In Progress",
      value: dashboard.statusCounts.IN_PROGRESS,
      icon: Clock,
      style: "bg-amber-50 text-amber-600",
    },
    {
      title: "Resolved",
      value: dashboard.statusCounts.RESOLVED,
      icon: CheckCircle2,
      style: "bg-green-50 text-green-600",
    },
    {
      title: "Cancelled",
      value: dashboard.statusCounts.CANCELLED,
      icon: XCircle,
      style: "bg-gray-100 text-gray-600",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Dashboard Header */}
      <section>
        <p className="text-sm font-medium text-indigo-600">
          SupportDesk Overview
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">Dashboard</h1>

        <p className="mt-2 text-sm text-slate-500">
          Monitor your support tickets and track their progress.
        </p>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.style}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {card.title}
              </p>

              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                {card.value}
              </h2>
            </div>
          );
        })}
      </section>

      {/* Resolution Analytics */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Resolution Rate */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <TrendingUp size={22} />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">
                Resolution Rate
              </p>
              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                {resolutionRate}%
              </h2>
            </div>
          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-green-500 transition-all"
              style={{ width: `${resolutionRate}%` }}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Percentage of all tickets currently resolved.
          </p>
        </div>

        {/* Average Resolution Time */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Timer size={22} />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">
                Average Resolution Time
              </p>
              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                {averageResolutionTime}
              </h2>
            </div>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Average time from ticket creation to first resolution.
          </p>
        </div>
      </section>

      {/* Status and Priority Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Status Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Tickets by Status
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Distribution of your support tickets.
          </p>

          <div className="mt-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={95}
                  innerRadius={55}
                  paddingAngle={3}
                >
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>

                <Tooltip />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Priority Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Tickets by Priority
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Breakdown of ticket priorities.
          </p>

          <div className="mt-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priorityData}
                margin={{ top: 15, right: 15, left: -15, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />

                <XAxis dataKey="name" />

                <YAxis allowDecimals={false} />

                <Tooltip />

                <Bar dataKey="tickets" name="Tickets" radius={[8, 8, 0, 0]}>
                  {priorityData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Monthly Ticket Trend */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">
          Monthly Ticket Trend
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Tickets created over the last six months.
        </p>

        <div className="mt-5 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={monthlyTrend}
              margin={{ top: 15, right: 20, left: -15, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="month" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Bar
                dataKey="tickets"
                name="Tickets Created"
                fill="#6366F1"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Recent Tickets */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Tickets</h2>

            <p className="mt-1 text-sm text-slate-500">
              Your five most recently created tickets.
            </p>
          </div>

          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View All Tickets
            <ArrowRight size={16} />
          </Link>
        </div>

        {dashboard.recentTickets.length === 0 ? (
          <div className="p-10 text-center">
            <Ticket size={35} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">
              No tickets created yet.
            </p>

            <Link
              href="/tickets/create"
              className="mt-4 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Create Ticket
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                    Ticket
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                    Category
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                    Priority
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                    Status
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase text-slate-500">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody>
                {dashboard.recentTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/tickets/${ticket.id}`}
                        className="text-sm font-semibold text-slate-800 hover:text-indigo-600"
                      >
                        {ticket.title}
                      </Link>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {ticket.category.name}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityStyles[ticket.priority]}`}
                      >
                        {ticket.priority}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[ticket.status]}`}
                      >
                        {formatStatus(ticket.status)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
