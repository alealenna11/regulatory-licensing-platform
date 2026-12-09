
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  User,
  Mail,
  Phone,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  LogOut,
  History,
  GitBranch,
} from 'lucide-react';

import {
  getApplicationForOfficer,
  reviewApplicationSection,
  transitionApplicationStatus,
  getApplicationAuditHistory,
  getApplicationRevisionHistory,
} from '../api/officerService';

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
  status: string;
  sections: ApplicationSection[];
  submittedAt?: string;
  createdAt?: string;
}

interface HistoryUser {
  name: string;
  email: string;
}

interface AuditLogRecord {
  _id: string;
  performedBy: HistoryUser | null;
  performedByRole: string;
  action: string;
  previousStatus?: string;
  newStatus?: string;
  details?: Record<string, unknown>;
  performedAt: string;
}

interface RevisionChange {
  _id: string;
  sectionKey: string;
  field: string;
  previousValue: unknown;
  newValue: unknown;
}

interface RevisionRecord {
  _id: string;
  revisionNumber: number;
  submittedBy: HistoryUser | null;
  changes: RevisionChange[];
  submittedAt: string;
}

interface ReviewInput {
  reviewStatus: 'ACCEPTED' | 'FLAGGED';
  flaggedFields: string[];
  officerFeedback: string;
}

const OfficerApplicationDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [processing, setProcessing] = useState(false);

  const [auditHistory, setAuditHistory] = useState<AuditLogRecord[]>([]);
  const [revisionHistory, setRevisionHistory] = useState<RevisionRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState('');

  const [reviewInputs, setReviewInputs] = useState<
    Record<string, ReviewInput>
  >({});

  const fetchHistory = async () => {
    if (!id) return;

    try {
      setHistoryLoading(true);
      setHistoryError('');

      const [auditResponse, revisionResponse] = await Promise.all([
        getApplicationAuditHistory(id),
        getApplicationRevisionHistory(id),
      ]);

      setAuditHistory(auditResponse.data || []);
      setRevisionHistory(revisionResponse.data || []);
    } catch (err: any) {
      console.error('Failed to retrieve application history:', err);

      setHistoryError(
        err.response?.data?.message ||
          'Unable to retrieve application history.'
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchApplication = async () => {
    if (!id) {
      setError('Application ID is missing.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await getApplicationForOfficer(id);
      const record: Application = response.data;

      setApplication(record);

      const initialInputs: Record<string, ReviewInput> = {};

      (record.sections || []).forEach((section) => {
        initialInputs[section.sectionKey] = {
          reviewStatus:
            section.reviewStatus === 'FLAGGED' ? 'FLAGGED' : 'ACCEPTED',
          flaggedFields: section.flaggedFields || [],
          officerFeedback: section.officerFeedback || '',
        };
      });

      setReviewInputs(initialInputs);

      await fetchHistory();
    } catch (err: any) {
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

  const handleReviewInputChange = (
    sectionKey: string,
    field: keyof ReviewInput,
    value: string | string[]
  ) => {
    setReviewInputs((previous) => ({
      ...previous,
      [sectionKey]: {
        ...previous[sectionKey],
        [field]: value,
      },
    }));
  };

  const handleSaveReview = async (sectionKey: string) => {
    if (!id || !reviewInputs[sectionKey]) return;

    if (application?.status !== 'UNDER_REVIEW') {
      setError(
        'Please resume the application review before assessing this section.'
      );
      return;
    }

    const input = reviewInputs[sectionKey];

    if (
      input.reviewStatus === 'FLAGGED' &&
      input.flaggedFields.length === 0
    ) {
      setError('Please select at least one field to flag.');
      return;
    }

    if (
      input.reviewStatus === 'FLAGGED' &&
      !input.officerFeedback.trim()
    ) {
      setError('Please provide feedback for the flagged section.');
      return;
    }

    try {
      setProcessing(true);
      setError('');
      setMessage('');

      await reviewApplicationSection(id, {
        sectionKey,
        reviewStatus: input.reviewStatus,
        flaggedFields:
          input.reviewStatus === 'FLAGGED'
            ? input.flaggedFields
            : [],
        officerFeedback:
          input.reviewStatus === 'FLAGGED'
            ? input.officerFeedback
            : '',
      });

      setMessage('Section review saved successfully.');
      await fetchApplication();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Failed to save section review.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleStatusChange = async (nextStatus: string) => {
    if (!id) return;

    try {
      setProcessing(true);
      setError('');
      setMessage('');

      await transitionApplicationStatus(id, { nextStatus });

      if (nextStatus === 'UNDER_REVIEW') {
        setMessage(
          'Application review resumed successfully. You can now assess the application sections.'
        );
      } else {
        setMessage(`Application status updated to ${nextStatus}.`);
      }

      await fetchApplication();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Failed to update application status.'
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

  const formatDate = (value: string) => {
    if (!value) return 'Date unavailable';

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? 'Date unavailable'
      : date.toLocaleString();
  };

  // Identify the latest revision submitted by the Operator.
  const latestRevision = [...revisionHistory].sort(
    (a, b) => b.revisionNumber - a.revisionNumber
  )[0];

  // Find the latest recorded change for a particular section and field.
  const getLatestChange = (
    sectionKey: string,
    field: string
  ): RevisionChange | undefined => {
    return latestRevision?.changes.find(
      (change) =>
        change.sectionKey === sectionKey &&
        change.field === field
    );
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
          onClick={() => navigate('/review-queue')}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Back to Review Queue
        </button>
      </div>
    );
  }

  const status = application.status;
  const canReview = status === 'UNDER_REVIEW';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white px-8 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Regula</h1>
            <p className="text-sm text-gray-500">
              Licensing Management Portal
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">
              Review Officer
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
          onClick={() => navigate('/review-queue')}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Review Queue
        </button>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-gray-500">
              Workspace / Review Queue / Application Details
            </p>
            <h2 className="mt-2 text-2xl font-bold text-gray-900">
              Application Review
            </h2>
            <p className="mt-1 text-gray-500">
              {application.applicationNumber}
            </p>
          </div>

          <span className="rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-800">
            {formatLabel(status)}
          </span>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mr-2 inline" size={18} />
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle className="mr-2 inline" size={18} />
            {message}
          </div>
        )}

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

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <FileText className="text-blue-600" />
            <div>
              <h3 className="text-lg font-semibold">
                Application Sections
              </h3>
              <p className="text-sm text-gray-500">
                Review submitted information and record your assessment.
              </p>
            </div>
          </div>

          {latestRevision && latestRevision.changes.length > 0 && (
            <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="font-semibold text-amber-900">
                Latest resubmission changes
              </p>
              <p className="mt-1 text-sm text-amber-800">
                {latestRevision.changes.length} field change(s) recorded in
                Revision {latestRevision.revisionNumber}. Updated fields are
                highlighted below for easier review.
              </p>
            </div>
          )}

          {!canReview && (
            <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {status === 'PRE_SITE_RESUBMITTED'
                ? 'The applicant has resubmitted the requested corrections. Resume the review under Workflow Management before assessing the updated information.'
                : 'Section assessment is available when the application is under review.'}
            </div>
          )}

          {(application.sections || []).length === 0 ? (
            <p className="text-sm text-gray-500">
              No application sections were found.
            </p>
          ) : (
            <div className="space-y-6">
              {application.sections.map((section) => {
                const input = reviewInputs[section.sectionKey];

                return (
                  <div
                    key={section.sectionKey}
                    className="rounded-lg border p-5"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <h4 className="font-semibold text-gray-900">
                        {section.title}
                      </h4>

                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                        {formatLabel(section.reviewStatus)}
                      </span>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      {Object.entries(section.responses || {}).map(
                        ([field, value]) => {
                          const change = getLatestChange(
                            section.sectionKey,
                            field
                          );

                          return (
                            <div
                              key={field}
                              className={`rounded-lg border p-3 ${
                                change
                                  ? 'border-amber-300 bg-amber-50'
                                  : 'border-transparent bg-gray-50'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                                  {formatLabel(field)}
                                </p>

                                {change && (
                                  <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
                                    Updated in Latest Revision
                                  </span>
                                )}
                              </div>

                              {change && (
                                <div className="mt-3">
                                  <p className="text-xs font-medium text-gray-500">
                                    Previous Value
                                  </p>
                                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-red-700 line-through">
                                    {formatValue(change.previousValue)}
                                  </p>
                                </div>
                              )}

                              <div className="mt-2">
                                <p className="text-xs font-medium text-gray-500">
                                  {change
                                    ? 'Updated Value'
                                    : 'Current Value'}
                                </p>
                                <p className="mt-1 whitespace-pre-wrap break-words text-sm font-medium text-gray-900">
                                  {formatValue(value)}
                                </p>
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>

                    {section.flaggedFields &&
                      section.flaggedFields.length > 0 && (
                        <div className="mt-4 rounded-lg bg-red-50 p-3">
                          <p className="text-sm font-semibold text-red-700">
                            Previously flagged fields
                          </p>
                          <p className="mt-1 text-sm text-red-600">
                            {section.flaggedFields
                              .map(formatLabel)
                              .join(', ')}
                          </p>
                          {section.officerFeedback && (
                            <p className="mt-2 text-sm text-red-700">
                              Feedback: {section.officerFeedback}
                            </p>
                          )}
                        </div>
                      )}

                    {input && (
                      <div className="mt-5 space-y-4 border-t pt-5">
                        <div>
                          <label
                            htmlFor={`decision-${section.sectionKey}`}
                            className="mb-2 block text-sm font-medium text-gray-700"
                          >
                            Assessment Decision
                          </label>

                          <select
                            id={`decision-${section.sectionKey}`}
                            value={input.reviewStatus}
                            onChange={(event) =>
                              handleReviewInputChange(
                                section.sectionKey,
                                'reviewStatus',
                                event.target.value
                              )
                            }
                            disabled={!canReview || processing}
                            className="block w-full appearance-auto rounded-lg border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                          >
                            <option value="ACCEPTED">
                              Accept Section
                            </option>
                            <option value="FLAGGED">
                              Flag Section
                            </option>
                          </select>
                        </div>

                        {input.reviewStatus === 'FLAGGED' && (
                          <>
                            <div>
                              <label className="mb-2 block text-sm font-medium text-gray-700">
                                Select Fields to Flag
                              </label>

                              <div className="grid gap-2 md:grid-cols-2">
                                {Object.keys(
                                  section.responses || {}
                                ).map((field) => (
                                  <label
                                    key={field}
                                    className="flex items-center gap-2 rounded-lg border p-3 text-sm"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={input.flaggedFields.includes(field)}
                                      disabled={!canReview || processing}
                                      onChange={(event) => {
                                        const updated = event.target.checked
                                          ? [...input.flaggedFields, field]
                                          : input.flaggedFields.filter(
                                              (item) => item !== field
                                            );

                                        handleReviewInputChange(
                                          section.sectionKey,
                                          'flaggedFields',
                                          updated
                                        );
                                      }}
                                    />
                                    {formatLabel(field)}
                                  </label>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor={`feedback-${section.sectionKey}`}
                                className="mb-2 block text-sm font-medium text-gray-700"
                              >
                                Officer Feedback
                              </label>

                              <textarea
                                id={`feedback-${section.sectionKey}`}
                                value={input.officerFeedback}
                                onChange={(event) =>
                                  handleReviewInputChange(
                                    section.sectionKey,
                                    'officerFeedback',
                                    event.target.value
                                  )
                                }
                                disabled={!canReview || processing}
                                rows={3}
                                placeholder="Explain what the applicant needs to correct..."
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:bg-gray-100"
                              />
                            </div>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            handleSaveReview(section.sectionKey)
                          }
                          disabled={!canReview || processing}
                          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                          {processing
                            ? 'Saving...'
                            : 'Save Section Review'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <Clock className="text-blue-600" />
            <h3 className="text-lg font-semibold">
              Workflow Management
            </h3>
          </div>

          <p className="mb-4 text-sm text-gray-600">
            Current status: {formatLabel(status)}
          </p>

          <div className="flex flex-wrap gap-3">
            {status === 'APPLICATION_RECEIVED' && (
              <button
                onClick={() => handleStatusChange('UNDER_REVIEW')}
                disabled={processing}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
              >
                Start Review
              </button>
            )}

            {status === 'PRE_SITE_RESUBMITTED' && (
              <button
                onClick={() => handleStatusChange('UNDER_REVIEW')}
                disabled={processing}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {processing ? (
                  <RefreshCw size={16} className="animate-spin" />
                ) : (
                  <CheckCircle size={16} />
                )}
                Resume Review
              </button>
            )}

            {status === 'UNDER_REVIEW' && (
              <>
                <button
                  onClick={() =>
                    handleStatusChange('SITE_VISIT_SCHEDULED')
                  }
                  disabled={processing}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
                >
                  Schedule Site Visit
                </button>

                <button
                  onClick={() =>
                    handleStatusChange('PENDING_PRE_SITE_RESUBMISSION')
                  }
                  disabled={processing}
                  className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:bg-gray-400"
                >
                  Request Resubmission
                </button>

                <button
                  onClick={() => handleStatusChange('REJECTED')}
                  disabled={processing}
                  className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:bg-gray-400"
                >
                  Reject Application
                </button>
              </>
            )}

            {status === 'SITE_VISIT_SCHEDULED' && (
              <button
                onClick={() => handleStatusChange('SITE_VISIT_DONE')}
                disabled={processing}
                className="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:bg-gray-400"
              >
                Mark Site Visit as Completed
              </button>
            )}

            {status === 'SITE_VISIT_DONE' && (
              <button
                onClick={() => handleStatusChange('PENDING_APPROVAL')}
                disabled={processing}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
              >
                Submit for Final Approval
              </button>
            )}
          </div>

          <p className="mt-4 text-xs text-gray-500">
            All workflow transitions and section review decisions are
            recorded in the audit log.
          </p>
        </section>

        {/* Audit Trail */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <History className="text-blue-600" />
              <div>
                <h3 className="text-lg font-semibold">Audit Trail</h3>
                <p className="text-sm text-gray-500">
                  Track actions performed on this application.
                </p>
              </div>
            </div>

            <button
              onClick={fetchHistory}
              disabled={historyLoading}
              className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={historyLoading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>

          {historyError && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {historyError}
            </p>
          )}

          {historyLoading ? (
            <p className="text-sm text-gray-500">
              Loading audit history...
            </p>
          ) : auditHistory.length === 0 ? (
            <p className="text-sm text-gray-500">
              No audit records are available for this application.
            </p>
          ) : (
            <div className="space-y-4">
              {auditHistory.map((record) => (
                <div
                  key={record._id}
                  className="border-l-2 border-blue-200 pl-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-gray-900">
                      {formatLabel(record.action)}
                    </p>
                    <span className="text-xs text-gray-500">
                      {formatDate(record.performedAt)}
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-gray-600">
                    Performed by: {record.performedBy?.name || 'Unknown user'}
                    {' '}({record.performedByRole})
                  </p>

                  {(record.previousStatus || record.newStatus) && (
                    <p className="mt-1 text-sm text-gray-600">
                      Status: {record.previousStatus
                        ? formatLabel(record.previousStatus)
                        : 'N/A'}
                      {' → '}
                      {record.newStatus
                        ? formatLabel(record.newStatus)
                        : 'N/A'}
                    </p>
                  )}

                  {record.details && (
                    <pre className="mt-2 overflow-x-auto rounded-lg bg-gray-50 p-3 text-xs text-gray-600">
                      {JSON.stringify(record.details, null, 2)}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Revision History */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <GitBranch className="text-blue-600" />
            <div>
              <h3 className="text-lg font-semibold">
                Revision History
              </h3>
              <p className="text-sm text-gray-500">
                View previous and updated values submitted by the applicant.
              </p>
            </div>
          </div>

          {historyLoading ? (
            <p className="text-sm text-gray-500">
              Loading revision history...
            </p>
          ) : revisionHistory.length === 0 ? (
            <p className="text-sm text-gray-500">
              No revisions have been recorded for this application.
            </p>
          ) : (
            <div className="space-y-5">
              {[...revisionHistory]
                .sort((a, b) => b.revisionNumber - a.revisionNumber)
                .map((revision) => (
                  <div
                    key={revision._id}
                    className="rounded-lg border p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold text-gray-900">
                        Revision {revision.revisionNumber}
                        {revision.revisionNumber === latestRevision?.revisionNumber && (
                          <span className="ml-2 rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
                            Latest
                          </span>
                        )}
                      </h4>
                      <span className="text-xs text-gray-500">
                        {formatDate(revision.submittedAt)}
                      </span>
                    </div>

                    <p className="mb-3 text-sm text-gray-600">
                      Submitted by: {revision.submittedBy?.name || 'Unknown user'}
                    </p>

                    {revision.changes.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No field changes recorded.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {revision.changes.map((change) => (
                          <div
                            key={change._id}
                            className="rounded-lg bg-gray-50 p-3"
                          >
                            <p className="mb-2 text-sm font-semibold text-gray-800">
                              {formatLabel(change.field)}
                            </p>

                            <div className="grid gap-3 md:grid-cols-2">
                              <div>
                                <p className="text-xs font-medium text-gray-500">
                                  Previous Value
                                </p>
                                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-red-700">
                                  {formatValue(change.previousValue)}
                                </p>
                              </div>

                              <div>
                                <p className="text-xs font-medium text-gray-500">
                                  Updated Value
                                </p>
                                <p className="mt-1 whitespace-pre-wrap break-words text-sm text-green-700">
                                  {formatValue(change.newValue)}
                                </p>
                              </div>
                            </div>

                            <p className="mt-2 text-xs text-gray-500">
                              Section: {formatLabel(change.sectionKey)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default OfficerApplicationDetails;
