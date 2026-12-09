
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  ClipboardCheck,
  History,
  Users,
  Bell,
  Search,
  ChevronDown,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';

import api from '../api/client';

interface DashboardStatistics {
  totalApplications: number;
  underReview: number;
  approved: number;
  actionRequired: number;
}

interface DashboardApplication {
  _id: string;
  applicationNumber: string;
  businessName: string;
  licenseType: string;
  status: string;
  createdAt: string;
}

interface DashboardResponse {
  success: boolean;
  data: {
    statistics: DashboardStatistics;
    recentApplications: DashboardApplication[];
  };
}

const INITIAL_STATISTICS: DashboardStatistics = {
  totalApplications: 0,
  underReview: 0,
  approved: 0,
  actionRequired: 0,
};

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Applications', icon: FileText, path: '/admin/applications' },
  { label: 'Review Queue', icon: ClipboardCheck, path: null },
  { label: 'Revision History', icon: History, path: null },
  { label: 'User Management', icon: Users, path: null },
];

const formatStatus = (status: string): string => {
  const labels: Record<string, string> = {
    APPLICATION_RECEIVED: 'Application Received',
    UNDER_REVIEW: 'Under Review',
    PENDING_PRE_SITE_RESUBMISSION: 'Pending Resubmission',
    PRE_SITE_RESUBMITTED: 'Under Review',
    SITE_VISIT_SCHEDULED: 'Site Visit Scheduled',
    SITE_VISIT_DONE: 'Site Visit Completed',
    AWAITING_POST_SITE_CLARIFICATION: 'Awaiting Clarification',
    PENDING_POST_SITE_RESUBMISSION: 'Pending Resubmission',
    POST_SITE_CLARIFICATION_RESUBMITTED: 'Under Review',
    PENDING_APPROVAL: 'Pending Approval',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
  };

  return labels[status] ?? status.replace(/_/g, ' ');
};

const formatDate = (date: string): string => {
  if (!date) return 'Not available';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not available';
  }

  return parsedDate.toLocaleDateString('en-SG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

function Dashboard() {
  const navigate = useNavigate();

  const [statistics, setStatistics] =
    useState<DashboardStatistics>(INITIAL_STATISTICS);

  const [applications, setApplications] =
    useState<DashboardApplication[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError('');

      const response = await api.get<DashboardResponse>(
        '/admin/dashboard'
      );

      if (!response.data.success) {
        throw new Error('Failed to retrieve dashboard data.');
      }

      setStatistics(response.data.data.statistics);
      setApplications(response.data.data.recentApplications);
    } catch (err) {
      console.error('Dashboard fetch error:', err);

      setError(
        'Unable to load dashboard data. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchDashboardData();
  }, []);

  const filteredApplications = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    if (!search) return applications;

    return applications.filter((application) =>
      [
        application.applicationNumber,
        application.businessName,
        application.licenseType,
        formatStatus(application.status),
      ].some((value) => value.toLowerCase().includes(search))
    );
  }, [applications, searchTerm]);

  const handleNavigation = (path: string | null) => {
    if (path) {
      navigate(path);
      setMobileMenuOpen(false);
    }
  };

  const handleViewApplication = (id: string) => {
    navigate(`/admin/applications/${id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">

      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:flex md:flex-col">

        <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
            R
          </div>

          <div>
            <h1 className="text-base font-bold tracking-tight">
              Regula
            </h1>
            <p className="text-xs text-slate-500">
              Licensing Management Portal
            </p>
          </div>
        </div>

        <div className="flex-1 px-4 py-6">

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = item.path === '/dashboard';

              return (
                <button
                  key={item.label}
                  onClick={() => handleNavigation(item.path)}
                  disabled={!item.path}
                  title={!item.path ? `${item.label} is not available yet` : item.label}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : item.path
                        ? 'text-slate-600 hover:bg-slate-50'
                        : 'cursor-not-allowed text-slate-400'
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                  {!item.path && (
                    <span className="ml-auto text-xs text-slate-400">
                      Soon
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <p className="mb-3 mt-9 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            System
          </p>

          <div className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-400">
            <Bell size={18} />
            Notifications
          </div>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              AD
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                Administrator
              </p>
              <p className="text-xs text-slate-500">
                System Admin
              </p>
            </div>

            <ChevronDown size={16} className="text-slate-400" />
          </div>
        </div>
      </aside>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/30 md:hidden">
          <div className="h-full w-72 bg-white p-5 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-bold text-lg">Regula</h2>
              <button
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation"
              >
                <X size={22} />
              </button>
            </div>

            <nav className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.label}
                    onClick={() => handleNavigation(item.path)}
                    disabled={!item.path}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        {/* Header */}
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">

          <div className="flex items-center gap-3">
            <button
              className="text-slate-500 md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-sm text-slate-500">
                Workspace / Overview
              </p>
              <h2 className="text-lg font-bold tracking-tight">
                Dashboard
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                AD
              </div>

              <span className="text-sm font-medium">
                Administrator
              </span>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-8 p-5 md:p-8">

          {/* Welcome Section */}
          <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Welcome back, Administrator
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Here's an overview of your licensing operations.
              </p>
            </div>

            <button
              onClick={() => navigate('/admin/applications')}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <FileText size={17} />
              Manage Applications
            </button>

          </section>

          {/* Error Message */}
          {error && (
            <div className="flex flex-col justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </div>

              <button
                onClick={() => void fetchDashboardData(true)}
                className="font-semibold underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Statistics */}
          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Applications"
              value={loading ? '...' : String(statistics.totalApplications)}
              note="All submitted applications"
              icon={FileText}
              color="indigo"
            />

            <StatCard
              title="Under Review"
              value={loading ? '...' : String(statistics.underReview)}
              note="Currently being reviewed"
              icon={Clock}
              color="amber"
            />

            <StatCard
              title="Approved"
              value={loading ? '...' : String(statistics.approved)}
              note="Successfully approved"
              icon={CheckCircle2}
              color="emerald"
            />

            <StatCard
              title="Action Required"
              value={loading ? '...' : String(statistics.actionRequired)}
              note="Awaiting operator response"
              icon={AlertCircle}
              color="rose"
            />

          </section>

          {/* Recent Applications */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">

              <div>
                <h3 className="font-bold">
                  Recent Applications
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Monitor the latest licensing submissions.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">

                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search applications..."
                    aria-label="Search applications"
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:w-56"
                  />
                </div>

                <button
                  onClick={() => void fetchDashboardData(true)}
                  disabled={refreshing || loading}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={15}
                    className={refreshing ? 'animate-spin' : ''}
                  />
                  Refresh
                </button>

                <button
                  onClick={() => navigate('/admin/applications')}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  View all
                </button>

              </div>
            </div>

            {/* Applications Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Application ID
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Business
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Licence Type
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Submitted
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">

                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        <RefreshCw
                          size={18}
                          className="mx-auto mb-2 animate-spin"
                        />
                        Loading applications...
                      </td>
                    </tr>
                  ) : filteredApplications.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-slate-500"
                      >
                        {searchTerm
                          ? 'No applications match your search.'
                          : 'No applications found.'}
                      </td>
                    </tr>
                  ) : (
                    filteredApplications.map((application) => (
                      <tr
                        key={application._id}
                        className="transition hover:bg-slate-50"
                      >

                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-indigo-700">
                          {application.applicationNumber}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                          {application.businessName}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {application.licenseType}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                          {formatDate(application.createdAt)}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <StatusBadge
                            status={formatStatus(application.status)}
                          />
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <button
                            onClick={() =>
                              handleViewApplication(application._id)
                            }
                            className="inline-flex items-center gap-1 font-medium text-indigo-600 transition hover:text-indigo-800"
                          >
                            View
                            <ArrowUpRight size={15} />
                          </button>
                        </td>

                      </tr>
                    ))
                  )}

                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="flex flex-col justify-between gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">

              <span>
                Showing {filteredApplications.length} of {statistics.totalApplications} applications
              </span>

              <span>
                Live dashboard data
              </span>

            </div>
          </section>

        </div>
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
  note,
  icon: Icon,
  color,
}: {
  title: string;
  value: string;
  note: string;
  icon: typeof FileText;
  color: 'indigo' | 'amber' | 'emerald' | 'rose';
}) {
  const styles = {
    indigo: 'bg-indigo-50 text-indigo-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-lg p-2 ${styles[color]}`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-400">
        {note}
      </p>

    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    'Under Review': 'bg-blue-50 text-blue-700',
    'Pending Resubmission': 'bg-amber-50 text-amber-700',
    'Awaiting Clarification': 'bg-amber-50 text-amber-700',
    'Site Visit Scheduled': 'bg-purple-50 text-purple-700',
    'Site Visit Completed': 'bg-purple-50 text-purple-700',
    'Pending Approval': 'bg-indigo-50 text-indigo-700',
    Approved: 'bg-emerald-50 text-emerald-700',
    Rejected: 'bg-red-50 text-red-700',
    'Application Received': 'bg-slate-100 text-slate-600',
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[status] ?? 'bg-slate-100 text-slate-600'
      }`}
    >
      {status}
    </span>
  );
}

export default Dashboard;
