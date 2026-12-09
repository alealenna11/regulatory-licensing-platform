import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  ClipboardCheck,
  History,
  Users,
  Settings,
  Bell,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
  RefreshCw,
} from 'lucide-react';

import api from '../api/client';

interface AdminApplication {
  _id: string;
  applicationNumber: string;
  businessName: string;
  businessRegistrationNumber: string;
  licenseType: string;
  status: string;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface ApplicationsResponse {
  success: boolean;
  data: {
    applications: AdminApplication[];
    pagination: {
      currentPage: number;
      pageSize: number;
      totalApplications: number;
      totalPages: number;
    };
  };
}

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'APPLICATION_RECEIVED', label: 'Application Received' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  {
    value: 'PENDING_PRE_SITE_RESUBMISSION',
    label: 'Pending Pre-Site Resubmission',
  },
  { value: 'PRE_SITE_RESUBMITTED', label: 'Pre-Site Resubmitted' },
  { value: 'SITE_VISIT_SCHEDULED', label: 'Site Visit Scheduled' },
  { value: 'SITE_VISIT_DONE', label: 'Site Visit Completed' },
  {
    value: 'AWAITING_POST_SITE_CLARIFICATION',
    label: 'Awaiting Post-Site Clarification',
  },
  {
    value: 'PENDING_POST_SITE_RESUBMISSION',
    label: 'Pending Post-Site Resubmission',
  },
  {
    value: 'POST_SITE_CLARIFICATION_RESUBMITTED',
    label: 'Post-Site Clarification Resubmitted',
  },
  { value: 'PENDING_APPROVAL', label: 'Pending Approval' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

const formatStatus = (status: string) => {
  const option = STATUS_OPTIONS.find(
    (item) => item.value === status
  );

  return option?.label || status.replace(/_/g, ' ');
};

const formatDate = (date?: string) => {
  if (!date) return 'Not available';

  const parsedDate = new Date(date);

  return Number.isNaN(parsedDate.getTime())
    ? 'Not available'
    : parsedDate.toLocaleDateString('en-SG', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return 'bg-green-100 text-green-700';

    case 'REJECTED':
      return 'bg-red-100 text-red-700';

    case 'PENDING_PRE_SITE_RESUBMISSION':
    case 'PENDING_POST_SITE_RESUBMISSION':
    case 'AWAITING_POST_SITE_CLARIFICATION':
      return 'bg-amber-100 text-amber-700';

    case 'APPLICATION_RECEIVED':
      return 'bg-gray-100 text-gray-700';

    default:
      return 'bg-blue-100 text-blue-700';
  }
};

function AdminApplications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState<
    AdminApplication[]
  >([]);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [totalApplications, setTotalApplications] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get<ApplicationsResponse>(
        '/admin/applications',
        {
          params: {
            search: search.trim(),
            status,
            page,
          },
        }
      );

      setApplications(response.data.data.applications);

      setTotalApplications(
        response.data.data.pagination.totalApplications
      );

      setTotalPages(
        response.data.data.pagination.totalPages
      );
    } catch (err: any) {
      console.error('Failed to retrieve applications:', err);

      setError(
        err.response?.data?.message ||
          'Failed to retrieve applications.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchApplications();
    }, 300);

    return () => clearTimeout(timeout);
  }, [search, status, page]);

  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleStatusChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setStatus(event.target.value);
    setPage(1);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const startItem =
    totalApplications === 0 ? 0 : (page - 1) * 10 + 1;

  const endItem = Math.min(page * 10, totalApplications);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
          <div className="border-b border-slate-100 px-6 py-6">
            <h1 className="text-2xl font-bold tracking-tight text-indigo-700">
              Regula
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Licensing Portal
            </p>
          </div>

          <div className="flex-1 px-4 py-6">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </p>

            <nav className="space-y-1">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50"
              >
                <LayoutDashboard size={18} />
                Dashboard
              </button>

              <button className="flex w-full items-center gap-3 rounded-lg bg-indigo-50 px-3 py-3 text-left text-sm font-semibold text-indigo-700">
                <FileText size={18} />
                Applications
              </button>

              <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50">
                <ClipboardCheck size={18} />
                Review Queue
              </button>

              <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50">
                <History size={18} />
                Revision History
              </button>

              <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50">
                <Users size={18} />
                User Management
              </button>
            </nav>

            <p className="mb-3 mt-9 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              System
            </p>

            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-600 hover:bg-slate-50">
              <Settings size={18} />
              Settings
            </button>
          </div>

          <div className="border-t border-slate-100 p-4">
            <div className="flex items-center gap-3 rounded-lg p-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                AD
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  Administrator
                </p>
                <p className="text-xs text-slate-500">
                  System Admin
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <Menu
                className="text-slate-500 lg:hidden"
                size={21}
              />

              <div>
                <p className="text-xs text-slate-500">
                  Workspace / Applications
                </p>
                <h2 className="text-lg font-bold text-slate-900">
                  Applications
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-slate-600 hover:text-red-600"
              >
                Sign Out
              </button>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                AD
              </div>

              <span className="hidden text-sm font-medium text-slate-700 sm:block">
                Administrator
              </span>

              <Bell size={19} className="text-slate-500" />
              <ChevronDown
                size={16}
                className="text-slate-400"
              />
            </div>
          </header>

          <div className="space-y-6 p-5 sm:p-8">
            {/* Page Heading */}
            <section className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Application Management
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  View, search and monitor all licensing applications.
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <p className="text-xs text-slate-500">
                  Total Applications
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {totalApplications}
                </p>
              </div>
            </section>

            {/* Filters */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-4 md:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={handleSearchChange}
                    placeholder="Search application number or business name..."
                    className="w-full rounded-lg border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div className="w-full md:w-64">
                  <select
                    value={status}
                    onChange={handleStatusChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={fetchApplications}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? 'animate-spin' : ''}
                  />
                  Refresh
                </button>
              </div>
            </section>

            {/* Applications Table */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
                <div>
                  <h3 className="font-semibold text-slate-900">
                    All Applications
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Licensing submissions and their current status.
                  </p>
                </div>

                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {totalApplications} Records
                </span>
              </div>

              {error && (
                <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle
                    size={17}
                    className="mr-2 inline"
                  />
                  {error}
                </div>
              )}

              {loading ? (
                <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
                  <RefreshCw
                    size={19}
                    className="mr-2 animate-spin"
                  />
                  Loading applications...
                </div>
              ) : applications.length === 0 ? (
                <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
                  <FileText
                    size={35}
                    className="mb-3 text-slate-300"
                  />

                  <p className="font-semibold text-slate-700">
                    No applications found
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Try changing your search or status filter.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs uppercase tracking-wide text-slate-500">
                        <th className="px-5 py-4 font-semibold">
                          Application ID
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Business
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Registration No.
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
                      {applications.map((application) => (
                        <tr
                          key={application._id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-5 py-4">
                            <p className="text-sm font-semibold text-indigo-700">
                              {application.applicationNumber}
                            </p>
                          </td>

                          <td className="px-5 py-4">
                            <p className="text-sm font-medium text-slate-900">
                              {application.businessName}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {application.businessRegistrationNumber}
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            {application.licenseType}
                          </td>

                          <td className="px-5 py-4 text-sm text-slate-600">
                            <span className="flex items-center gap-2">
                              <Clock
                                size={14}
                                className="text-slate-400"
                              />
                              {formatDate(
                                application.submittedAt ||
                                  application.createdAt
                              )}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(application.status)}`}
                            >
                              {formatStatus(application.status)}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <button
                              onClick={() =>
                                navigate(
                                  `/admin/applications/${application._id}`
                                )
                              }
                              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                            >
                              View
                              <ArrowUpRight size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-5 py-4">
                <p className="text-sm text-slate-500">
                  Showing{' '}
                  <span className="font-semibold text-slate-700">
                    {startItem}-{endItem}
                  </span>{' '}
                  of{' '}
                  <span className="font-semibold text-slate-700">
                    {totalApplications}
                  </span>{' '}
                  applications
                </p>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    disabled={page <= 1 || loading}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="px-2 text-sm text-slate-600">
                    Page {page} of {Math.max(totalPages, 1)}
                  </span>

                  <button
                    onClick={() =>
                      setPage((current) =>
                        Math.min(totalPages, current + 1)
                      )
                    }
                    disabled={page >= totalPages || loading}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </section>

            {/* Summary */}
            <section className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Applications Retrieved
                  </p>
                  <FileText
                    size={19}
                    className="text-indigo-500"
                  />
                </div>

                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {applications.length}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Records on this page
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Approved Applications
                  </p>
                  <CheckCircle2
                    size={19}
                    className="text-green-500"
                  />
                </div>

                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {
                    applications.filter(
                      (item) => item.status === 'APPROVED'
                    ).length
                  }
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Approved on this page
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    Pending Action
                  </p>
                  <AlertCircle
                    size={19}
                    className="text-amber-500"
                  />
                </div>

                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {
                    applications.filter((item) =>
                      [
                        'PENDING_PRE_SITE_RESUBMISSION',
                        'AWAITING_POST_SITE_CLARIFICATION',
                        'PENDING_POST_SITE_RESUBMISSION',
                      ].includes(item.status)
                    ).length
                  }
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Awaiting operator response on this page
                </p>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminApplications;
