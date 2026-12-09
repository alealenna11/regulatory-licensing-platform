
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  User,
  Mail,
  Phone,
  FileText,
  Calendar,
  RefreshCw,
  LogOut,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';

import api from '../api/client';

interface ApplicationSection {
  sectionKey: string;
  title: string;
  responses: Record<string, unknown>;
  reviewStatus: 'PENDING' | 'ACCEPTED' | 'FLAGGED';
  flaggedFields?: string[];
  officerFeedback?: string;
}

interface Application {
  id: string;
  applicationNumber: string;
  businessName: string;
  businessRegistrationNumber: string;
  businessAddress: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  licenseType: string;
  applicant: string;
  status: string;
  sections: ApplicationSection[];
  submittedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ApplicationResponse {
  success: boolean;
  data: Application;
}

type DecisionStatus = 'APPROVED' | 'REJECTED';

const AdminApplicationDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchApplication = async () => {
    if (!id) {
      setError('Application ID is missing.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await api.get<ApplicationResponse>(
        `/admin/applications/${id}`
      );

      setApplication(response.data.data);
    } catch (err: any) {
      console.error('Failed to retrieve application:', err);

      setError(
        err.response?.data?.message ||
          'Failed to retrieve application details.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const handleStatusChange = async (nextStatus: DecisionStatus) => {
    if (!id || processing) return;

    const action =
      nextStatus === 'APPROVED' ? 'approve' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this application?`
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setError('');
      setSuccess('');

      await api.patch(`/admin/applications/${id}/status`, {
        nextStatus,
      });

      setSuccess(
        nextStatus === 'APPROVED'
          ? 'Application approved successfully.'
          : 'Application rejected successfully.'
      );

      await fetchApplication();
    } catch (err: any) {
      console.error('Failed to process application decision:', err);

      setError(
        err.response?.data?.message ||
          `Failed to ${action} application.`
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const formatLabel = (value: string) =>
    value
      .replace(/([A-Z])/g, ' $1')
      .replace(/_/g, ' ')
      .replace(/^./, (character) => character.toUpperCase());

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined || value === '') {
      return 'Not provided';
    }

    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }

    return String(value);
  };

  const formatDate = (value?: string) => {
    if (!value) return 'Not available';

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? 'Not available'
      : date.toLocaleString('en-SG');
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'APPROVED':
      case 'ACCEPTED':
        return 'bg-green-100 text-green-800';

      case 'REJECTED':
      case 'FLAGGED':
        return 'bg-red-100 text-red-800';

      case 'PENDING_APPROVAL':
      case 'UNDER_REVIEW':
      case 'PENDING':
        return 'bg-amber-100 text-amber-800';

      case 'PENDING_PRE_SITE_RESUBMISSION':
      case 'PENDING_POST_SITE_RESUBMISSION':
      case 'AWAITING_POST_SITE_CLARIFICATION':
        return 'bg-amber-100 text-amber-800';

      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <RefreshCw className="animate-spin" />
        <span className="ml-2">Loading application...</span>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <p className="text-red-600">
          {error || 'Application not found.'}
        </p>

        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-8 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Regula
            </h1>
            <p className="text-sm text-gray-500">
              Licensing Management Portal
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">
              Administrator
            </span>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-8 py-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">
              Administration / Applications / Details
            </p>

            <h2 className="mt-2 text-2xl font-bold text-gray-900">
              Application Details
            </h2>

            <p className="mt-1 text-gray-500">
              {application.applicationNumber}
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(application.status)}`}
          >
            {formatLabel(application.status)}
          </span>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mr-2 inline" size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle size={18} />
            {success}
          </div>
        )}

        {/* Admin Final Decision */}
        {application.status === 'PENDING_APPROVAL' && (
          <section className="rounded-xl border border-blue-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-start gap-3">
              <div className="rounded-lg bg-blue-50 p-2">
                <Clock className="text-blue-600" size={22} />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Final Application Decision
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  This application has completed the Officer review
                  process and is awaiting the Administrator's final
                  decision.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => handleStatusChange('APPROVED')}
                disabled={processing}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle size={18} />
                {processing ? 'Processing...' : 'Approve Application'}
              </button>

              <button
                onClick={() => handleStatusChange('REJECTED')}
                disabled={processing}
                className="flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={18} />
                {processing ? 'Processing...' : 'Reject Application'}
              </button>
            </div>
          </section>
        )}

        {/* Business Information */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Building2 className="text-blue-600" />
            <h3 className="text-lg font-semibold">
              Business Information
            </h3>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Business Name</p>
              <p className="mt-1 font-medium">
                {application.businessName}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Registration Number
              </p>
              <p className="mt-1 font-medium">
                {application.businessRegistrationNumber}
              </p>
            </div>

            <div className="md:col-span-2">
              <p className="text-sm text-gray-500">Business Address</p>
              <p className="mt-1 font-medium">
                {application.businessAddress}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Licence Type</p>
              <p className="mt-1 font-medium">
                {application.licenseType}
              </p>
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <User className="text-blue-600" />
            <h3 className="text-lg font-semibold">
              Contact Information
            </h3>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <p className="text-sm text-gray-500">Contact Person</p>
              <p className="mt-1 font-medium">
                {application.contactName}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <Mail size={14} /> Email
              </p>
              <p className="mt-1 font-medium">
                {application.contactEmail}
              </p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <Phone size={14} /> Phone
              </p>
              <p className="mt-1 font-medium">
                {application.contactPhone}
              </p>
            </div>
          </div>
        </section>

        {/* Application Sections */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <FileText className="text-blue-600" />
            <div>
              <h3 className="text-lg font-semibold">
                Application Sections
              </h3>
              <p className="text-sm text-gray-500">
                View submitted information and section review outcomes.
              </p>
            </div>
          </div>

          {application.sections.length === 0 ? (
            <p className="text-sm text-gray-500">
              No application sections were found.
            </p>
          ) : (
            <div className="space-y-5">
              {application.sections.map((section) => (
                <div
                  key={section.sectionKey}
                  className="rounded-lg border p-5"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h4 className="font-semibold text-gray-900">
                      {section.title}
                    </h4>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(section.reviewStatus)}`}
                    >
                      {formatLabel(section.reviewStatus)}
                    </span>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {Object.entries(section.responses || {}).map(
                      ([field, value]) => (
                        <div
                          key={field}
                          className="rounded-lg bg-gray-50 p-3"
                        >
                          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                            {formatLabel(field)}
                          </p>

                          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-900">
                            {formatValue(value)}
                          </p>
                        </div>
                      )
                    )}
                  </div>

                  {section.flaggedFields &&
                    section.flaggedFields.length > 0 && (
                      <div className="mt-4 rounded-lg bg-red-50 p-3">
                        <p className="text-sm font-semibold text-red-700">
                          Flagged Fields
                        </p>

                        <p className="mt-1 text-sm text-red-600">
                          {section.flaggedFields
                            .map(formatLabel)
                            .join(', ')}
                        </p>

                        {section.officerFeedback && (
                          <p className="mt-2 text-sm text-red-700">
                            Officer Feedback: {section.officerFeedback}
                          </p>
                        )}
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Application Timeline */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Calendar className="text-blue-600" />
            <h3 className="text-lg font-semibold">
              Application Timeline
            </h3>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <p className="text-sm text-gray-500">Submitted At</p>
              <p className="mt-1 font-medium">
                {formatDate(application.submittedAt)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Created At</p>
              <p className="mt-1 font-medium">
                {formatDate(application.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="mt-1 font-medium">
                {formatDate(application.updatedAt)}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminApplicationDetails;
