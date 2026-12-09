
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Building2,
  User,
  Mail,
  Phone,
  AlertCircle,
  CheckCircle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import {
  getMyApplicationById,
  resubmitApplication,
} from '../api/applicationService';

interface ApplicationSection {
  sectionKey: string;
  title: string;
  responses: Record<string, unknown>;
  reviewStatus: 'PENDING' | 'ACCEPTED' | 'FLAGGED';
  flaggedFields: string[];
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
  createdAt: string;
  updatedAt: string;
}

interface ApplicationResponse {
  success: boolean;
  data: Application;
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    APPLICATION_RECEIVED: 'Submitted',
    UNDER_REVIEW: 'Under Review',
    PENDING_PRE_SITE_RESUBMISSION: 'Pending Pre-Site Resubmission',
    PRE_SITE_RESUBMITTED: 'Pre-Site Resubmitted',
    SITE_VISIT_SCHEDULED: 'Pending Site Visit',
    SITE_VISIT_DONE: 'Pending Post-Site Clarification',
    AWAITING_POST_SITE_CLARIFICATION: 'Awaiting Post-Site Clarification',
    PENDING_POST_SITE_RESUBMISSION: 'Pending Post-Site Resubmission',
    POST_SITE_CLARIFICATION_RESUBMITTED: 'Post-Site Resubmitted',
    POST_SITE_RESUBMITTED: 'Post-Site Resubmitted',
    PENDING_APPROVAL: 'Pending Approval',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
  };

  return labels[status] || status.replace(/_/g, ' ');
}

function getStatusStyle(status: string): string {
  switch (status) {
    case 'APPROVED':
      return 'bg-green-100 text-green-700';

    case 'REJECTED':
      return 'bg-red-100 text-red-700';

    case 'PENDING_PRE_SITE_RESUBMISSION':
    case 'PENDING_POST_SITE_RESUBMISSION':
      return 'bg-orange-100 text-orange-700';

    case 'PRE_SITE_RESUBMITTED':
    case 'POST_SITE_RESUBMITTED':
    case 'POST_SITE_CLARIFICATION_RESUBMITTED':
      return 'bg-blue-100 text-blue-700';

    case 'UNDER_REVIEW':
    case 'APPLICATION_RECEIVED':
      return 'bg-purple-100 text-purple-700';

    case 'SITE_VISIT_SCHEDULED':
    case 'SITE_VISIT_DONE':
    case 'AWAITING_POST_SITE_CLARIFICATION':
    case 'PENDING_APPROVAL':
      return 'bg-yellow-100 text-yellow-700';

    default:
      return 'bg-gray-100 text-gray-700';
  }
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return 'Not provided';
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

function ApplicationDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [resubmissionValues, setResubmissionValues] = useState<
    Record<string, string>
  >({});
  const [resubmitting, setResubmitting] = useState(false);
  const [resubmissionMessage, setResubmissionMessage] = useState('');
  const [resubmissionError, setResubmissionError] = useState('');

  const fetchApplication = async () => {
    if (!id) {
      setError('Application ID is missing.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response: ApplicationResponse =
        await getMyApplicationById(id);

      setApplication(response.data);
    } catch (err) {
      console.error('Failed to fetch application:', err);
      setError('Unable to load application details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplication();
  }, [id]);

  const handleResubmission = async (section: ApplicationSection) => {
    if (!application || resubmitting) return;

    const correctedResponses: Record<string, string> = {};

    section.flaggedFields.forEach((field) => {
      correctedResponses[field] =
        resubmissionValues[`${section.sectionKey}.${field}`] ??
        (formatValue(section.responses[field]) === 'Not provided'
          ? ''
          : formatValue(section.responses[field]));
    });

    const hasEmptyFields = Object.values(correctedResponses).some(
      (value) => !value.trim()
    );

    if (hasEmptyFields) {
      setResubmissionError(
        'Please complete all flagged fields before submitting.'
      );
      return;
    }

    try {
      setResubmitting(true);
      setResubmissionMessage('');
      setResubmissionError('');

      await resubmitApplication(application.id, {
        sectionKey: section.sectionKey,
        responses: correctedResponses,
      });

      setResubmissionMessage('Corrections submitted successfully!');
      setResubmissionValues({});

      await fetchApplication();
    } catch (err) {
      console.error('Failed to resubmit application:', err);
      setResubmissionError(
        'Unable to submit corrections. Please try again.'
      );
    } finally {
      setResubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-sm text-gray-500">
          Loading application details...
        </div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="mx-auto max-w-4xl rounded-xl border border-gray-200 bg-white p-8 text-center">
          <AlertCircle className="mx-auto mb-3 text-red-500" size={32} />
          <p className="text-red-600">
            {error || 'Application not found.'}
          </p>

          <button
            type="button"
            onClick={() => navigate('/applications')}
            className="mt-5 text-sm font-medium text-blue-600 hover:underline"
          >
            Back to My Applications
          </button>

          <button
            type="button"
            onClick={fetchApplication}
            className="ml-4 text-sm font-medium text-gray-600 hover:underline"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const isPreSiteResubmission =
    application.status === 'PENDING_PRE_SITE_RESUBMISSION';

  const flaggedSections = application.sections?.filter(
    (section) =>
      section.reviewStatus === 'FLAGGED' &&
      section.flaggedFields?.length > 0
  ) || [];

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        <button
          type="button"
          onClick={() => navigate('/applications')}
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to My Applications
        </button>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-gray-500">
              Application Number
            </p>
            <h1 className="mt-1 text-2xl font-bold text-gray-900">
              {application.applicationNumber}
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              {application.businessName}
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-xs font-semibold ${getStatusStyle(
              application.status
            )}`}
          >
            {getStatusLabel(application.status)}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-2">
              <Building2 className="text-blue-600" size={20} />
              <h2 className="font-semibold text-gray-900">
                Business Information
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div>
                <p className="text-gray-500">Business Name</p>
                <p className="mt-1 font-medium text-gray-900">
                  {application.businessName}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Registration Number</p>
                <p className="mt-1 font-medium text-gray-900">
                  {application.businessRegistrationNumber}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Business Address</p>
                <p className="mt-1 font-medium text-gray-900">
                  {application.businessAddress}
                </p>
              </div>

              <div>
                <p className="text-gray-500">Licence Type</p>
                <p className="mt-1 font-medium text-gray-900">
                  {application.licenseType}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-2">
              <User className="text-blue-600" size={20} />
              <h2 className="font-semibold text-gray-900">
                Contact Information
              </h2>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <User size={17} className="mt-0.5 text-gray-400" />
                <div>
                  <p className="text-gray-500">Contact Person</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {application.contactName}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={17} className="mt-0.5 text-gray-400" />
                <div>
                  <p className="text-gray-500">Email Address</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {application.contactEmail}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={17} className="mt-0.5 text-gray-400" />
                <div>
                  <p className="text-gray-500">Phone Number</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {application.contactPhone}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock size={17} className="mt-0.5 text-gray-400" />
                <div>
                  <p className="text-gray-500">Date Created</p>
                  <p className="mt-1 font-medium text-gray-900">
                    {new Date(application.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="text-blue-600" size={20} />
              <h2 className="font-semibold text-gray-900">
                Application Sections
              </h2>
            </div>

            <button
              type="button"
              onClick={fetchApplication}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>

          {application.sections?.length ? (
            <div className="space-y-4">
              {application.sections.map((section) => (
                <div
                  key={section.sectionKey}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                    <h3 className="font-medium text-gray-900">
                      {section.title}
                    </h3>

                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                        section.reviewStatus === 'ACCEPTED'
                          ? 'bg-green-100 text-green-700'
                          : section.reviewStatus === 'FLAGGED'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {section.reviewStatus}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {Object.entries(section.responses || {}).map(
                      ([field, value]) => (
                        <div key={field}>
                          <p className="text-xs text-gray-500">
                            {field.replace(/([A-Z])/g, ' $1')}
                          </p>
                          <p className="mt-1 text-sm font-medium text-gray-800">
                            {formatValue(value)}
                          </p>
                        </div>
                      )
                    )}
                  </div>

                  {section.flaggedFields?.length > 0 && (
                    <div className="mt-4 rounded-lg bg-red-50 p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
                        <AlertCircle size={17} />
                        Fields requiring correction
                      </div>

                      <ul className="mt-2 list-inside list-disc text-sm text-red-600">
                        {section.flaggedFields.map((field) => (
                          <li key={field}>
                            {field.replace(/([A-Z])/g, ' $1')}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {section.officerFeedback && (
                    <div className="mt-4 rounded-lg bg-orange-50 p-4">
                      <p className="text-sm font-semibold text-orange-800">
                        Officer Feedback
                      </p>
                      <p className="mt-1 text-sm text-orange-700">
                        {section.officerFeedback}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg bg-gray-50 p-8 text-center">
              <CheckCircle className="mx-auto mb-2 text-gray-400" size={28} />
              <p className="text-sm text-gray-500">
                No application sections are available yet.
              </p>
            </div>
          )}
        </div>

        {isPreSiteResubmission && flaggedSections.length > 0 && (
          <div className="rounded-xl border border-orange-200 bg-white p-6">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-gray-900">
                Resubmit Application
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Please correct the flagged fields based on the officer's feedback.
              </p>
            </div>

            {flaggedSections.map((section) => (
              <div key={section.sectionKey} className="mb-5">
                <h3 className="mb-3 font-medium text-gray-800">
                  {section.title}
                </h3>

                {section.flaggedFields.map((field) => (
                  <div key={field} className="mb-4">
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      {field.replace(/([A-Z])/g, ' $1')}
                    </label>

                    <textarea
                      value={
                        resubmissionValues[`${section.sectionKey}.${field}`] ??
                        (formatValue(section.responses[field]) === 'Not provided'
                          ? ''
                          : formatValue(section.responses[field]))
                      }
                      onChange={(e) =>
                        setResubmissionValues((previous) => ({
                          ...previous,
                          [`${section.sectionKey}.${field}`]: e.target.value,
                        }))
                      }
                      rows={3}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                      placeholder={`Enter corrected ${field}`}
                    />
                  </div>
                ))}

                {section.officerFeedback && (
                  <div className="mb-4 rounded-lg bg-orange-50 p-3">
                    <p className="text-sm font-semibold text-orange-800">
                      Officer's instructions
                    </p>
                    <p className="mt-1 text-sm text-orange-700">
                      {section.officerFeedback}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleResubmission(section)}
                  disabled={resubmitting}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {resubmitting ? 'Submitting...' : 'Submit Corrections'}
                </button>
              </div>
            ))}

            {resubmissionMessage && (
              <div className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {resubmissionMessage}
              </div>
            )}

            {resubmissionError && (
              <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {resubmissionError}
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold text-gray-900">
            Application Timeline
          </h2>

          <div className="mt-4 flex items-start gap-3">
            <div className="mt-1 h-3 w-3 rounded-full bg-blue-500" />
            <div>
              <p className="text-sm font-medium text-gray-900">
                Application Created
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {new Date(application.createdAt).toLocaleString()}
              </p>
            </div>
          </div>

          {application.submittedAt && (
            <div className="mt-4 flex items-start gap-3">
              <div className="mt-1 h-3 w-3 rounded-full bg-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Application Submitted
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {new Date(application.submittedAt).toLocaleString()}
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default ApplicationDetails;
