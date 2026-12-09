# Regula – Project Scope and Implementation Summary

## 1. Project Objective

Regula is a Regulatory and Licensing Management Portal developed as a three-day Software Engineering Assessment MVP.

The objective is to provide a centralised platform for Operators to submit and track licence applications, Licensing Officers to review applications and request corrections, and Administrators to manage final approval or rejection decisions.

The MVP prioritises a reliable and demonstrable application lifecycle, with particular emphasis on:

- Application submission and review.
- Field-level feedback and controlled resubmission.
- Role-based access control.
- Revision history and auditability.
- Application status management.
- Administrative approval and rejection.

The implementation focuses on the core application workflow rather than attempting to complete every advanced capability described in the assessment use cases. Incomplete features are explicitly identified as partially implemented or deferred.

## 2. Scope and Prioritisation

| Priority | Feature | Implementation status |
|---|---|---|
| High | Operator registration and authentication | Implemented |
| High | Licence application creation and submission | Implemented |
| High | Officer application review | Implemented |
| High | Section-level review and feedback | Implemented |
| High | Field-level resubmission restrictions | Implemented |
| High | Application revision history | Implemented |
| High | Application audit trail | Implemented |
| High | Role-based access control | Implemented |
| High | Main application status transitions | Implemented |
| Medium | Administrative approval and rejection | Implemented |
| Medium | Operator and Officer notification feeds | Implemented |
| Medium | Site visit workflow status transitions | Partially implemented |
| Lower | Dedicated site assessment checklist | Deferred |
| Lower | Per-item post-site clarification workflow | Deferred |
| Lower | Complete AI-assisted document verification | Deferred |
| Lower | Real-time push notifications | Deferred |

## 3. Use Case 1 – Operator Application Submission and Resubmission

### 3.1 Requirements and Implementation

| Requirement | Status | Implementation notes |
|---|---|---|
| Operator registration and authentication | Implemented | Operators can access the application through authenticated accounts. |
| Create a licence application | Implemented | Application details are submitted through the Operator interface. |
| Submit an application | Implemented | Submitted applications enter the review workflow. |
| View application status | Implemented | Operators can view their application records and statuses. |
| Receive Officer feedback | Implemented | Resubmission requests and section feedback are displayed. |
| Identify fields requiring correction | Implemented | Flagged fields are associated with the relevant application section. |
| Update flagged fields | Implemented | Operators can correct the fields identified by the Officer. |
| Restrict resubmission to flagged fields | Implemented | Backend validation prevents updates to unflagged fields. |
| Resubmit corrected information | Implemented | Resubmission updates the application workflow status. |
| Maintain revision history | Implemented | Previous and updated field values are recorded. |
| Support multiple pre-site resubmission rounds | Implemented | Multiple rounds were exercised during manual testing. |
| Document drag-and-drop upload | Deferred | A complete document upload workflow is not implemented. |
| Per-document AI verification | Deferred | Automated document verification is not implemented as an end-to-end capability. |
| Real-time document verification progress | Deferred | Depends on the document verification workflow. |

### 3.2 Resubmission Validation

The backend resubmission workflow applies the following controls:

1. Validates the application identifier.
2. Confirms that the application exists.
3. Verifies that the requesting Operator owns the application.
4. Checks that the application is in an eligible pending resubmission status.
5. Confirms that the relevant application section exists.
6. Checks that the section has been flagged for correction.
7. Restricts submitted changes to the flagged fields.
8. Records previous and updated values in the revision history.
9. Updates the relevant section responses and corresponding application-level fields.
10. Resets the section review state for further assessment.
11. Updates the application to the appropriate resubmitted status.
12. Creates an audit event for the resubmission.

These controls ensure that an Operator cannot use the resubmission endpoint to modify unrelated application information.

### 3.3 Controlled Resubmission Verification

A controlled end-to-end test was completed using application:

`LIC-1796788398768`

The test followed this sequence:

1. The Operator submitted an application with the original business address.
2. The Officer reviewed the application and flagged `businessAddress`.
3. The Officer provided feedback requesting the complete registered business address, including the unit number.
4. The application moved to `PENDING_PRE_SITE_RESUBMISSION`.
5. The Operator updated the flagged address from `10 Anson Road, Singapore 079903` to `10 Anson Road, #12-01, Singapore 079903`.
6. The Operator successfully resubmitted the application.
7. Revision 1 recorded the previous and updated address values.
8. The application-level address and Business Information section response were checked against the database and contained the updated value.
9. The Officer reopened the application and verified the revision comparison.
10. The Officer resumed the review and accepted the Business Information section.
11. The audit trail recorded the resubmission and subsequent section acceptance.

This test verified the current resubmission implementation across the application record, section response, revision history and audit events.

## 4. Use Case 2 – Licensing Officer Review and Feedback

### 4.1 Requirements and Implementation

| Requirement | Status | Implementation notes |
|---|---|---|
| View submitted applications | Implemented | Officer dashboard and application review queue. |
| Monitor application counts | Implemented | Dashboard displays application statistics. |
| Open application details | Implemented | Officers can access submitted application information. |
| Start an application review | Implemented | Supported through workflow status transitions. |
| Resume a review after resubmission | Implemented | Officers can resume assessment of resubmitted applications. |
| Review individual application sections | Implemented | Section-level review is supported. |
| Accept a section | Implemented | Section review state can be updated to ACCEPTED. |
| Flag a section or field | Implemented | Review feedback is associated with the relevant section and fields. |
| Provide contextual feedback | Implemented | Officers can provide correction instructions. |
| Request pre-site resubmission | Implemented | Application enters the pending pre-site resubmission state. |
| Review resubmitted information | Implemented | Latest changes are available to the Officer. |
| Compare previous and updated values | Implemented | Revision comparison is available in the Officer interface. |
| Maintain revision history | Implemented | Submitted changes are recorded by revision. |
| Maintain application audit history | Implemented | Key workflow and review activities are recorded. |
| Schedule and complete site visit status transitions | Partially implemented | Status transitions are supported, but full scheduling details are not. |
| Real-time notifications | Deferred | Notification feeds use retrieval and refresh. |
| Complete post-site clarification process | Deferred | Dedicated per-item clarification workflow is not implemented. |

### 4.2 Officer Review Workflow

The implemented pre-site review process is:

1. The Operator submits a licence application.
2. The Officer accesses the application from the review queue.
3. The Officer starts the review.
4. The Officer examines the application information and individual sections.
5. The Officer accepts a section or flags fields requiring correction.
6. The Officer provides feedback explaining the required changes.
7. The Officer requests resubmission.
8. The Operator corrects the flagged information and resubmits.
9. The Officer reviews the latest revision and compares the previous and updated values.
10. The Officer resumes the review and accepts the corrected section or continues the assessment.

### 4.3 Revision History and Auditability

The Officer interface supports the review of submitted changes and important workflow events.

The available information includes:

- Revision numbers.
- Previous field values.
- Updated field values.
- Resubmission events.
- Section review decisions.
- Relevant application status transitions.
- Audit records associated with application activities.

The controlled resubmission test confirmed that the address correction was reflected in the revision comparison and that the subsequent section acceptance was recorded in the audit history.

## 5. Use Case 3 – Site Assessment and Post-Site Clarification

### 5.1 Requirements and Implementation

| Requirement | Status | Implementation notes |
|---|---|---|
| Move application to Site Visit Scheduled | Implemented | Workflow status transition supported. |
| Mark site visit as completed | Implemented | Workflow status transition supported. |
| Store detailed visit date and time | Deferred | Complete scheduling functionality is not implemented. |
| Assign an inspector | Deferred | Inspector assignment is not implemented. |
| Display a site assessment checklist | Deferred | Dedicated checklist interface is not implemented. |
| Record per-item findings | Deferred | Per-item assessment records are not implemented. |
| Add comments to individual checklist items | Deferred | Dedicated per-item comments are not implemented. |
| Save assessment as draft | Deferred | Not implemented. |
| Submit a dedicated clarification request | Partially implemented | Related workflow status definitions exist, but the complete checklist-driven process is not implemented. |
| Display only flagged post-site items to Operators | Deferred | Dedicated per-item Operator interface is not implemented. |
| Allow responses to individual findings | Deferred | Not implemented. |
| Support multiple clarification rounds per item | Deferred | Not implemented. |
| Maintain per-item post-site audit history | Deferred | Not implemented. |

### 5.2 Scope Decision

The MVP supports the main site visit status transitions, including:

- `SITE_VISIT_SCHEDULED`
- `SITE_VISIT_DONE`

However, it does not implement the complete site assessment and post-site clarification process.

A complete implementation would require additional checklist data models, item-level feedback management, draft and submission handling, Operator response interfaces, multiple clarification rounds and per-item audit records.

These capabilities were deferred to avoid introducing an incomplete or unreliable workflow within the three-day assessment timeframe.

The existing status definitions should therefore not be interpreted as evidence that the complete Use Case 3 process is implemented.

## 6. Application Status Management

The application supports the following principal workflow statuses:

| Internal status | Officer-facing status | Operator-facing status |
|---|---|---|
| APPLICATION_RECEIVED | Application Received | Submitted |
| UNDER_REVIEW | Under Review | Under Review |
| PENDING_PRE_SITE_RESUBMISSION | Pending Pre-Site Resubmission | Pending Pre-Site Resubmission |
| PRE_SITE_RESUBMITTED | Pre-Site Resubmitted | Pre-Site Resubmitted |
| SITE_VISIT_SCHEDULED | Site Visit Scheduled | Pending Site Visit |
| SITE_VISIT_DONE | Site Visit Done | Pending Post-Site Clarification |
| AWAITING_POST_SITE_CLARIFICATION | Awaiting Post-Site Clarification | Awaiting Post-Site Clarification |
| PENDING_POST_SITE_RESUBMISSION | Awaiting Post-Site Resubmission | Pending Post-Site Resubmission |
| POST_SITE_CLARIFICATION_RESUBMITTED | Post-Site Clarification Resubmitted | Post-Site Resubmitted |
| PENDING_APPROVAL | Route to Approval | Under Review |
| APPROVED | Approved | Approved |
| REJECTED | Rejected | Rejected |

### 6.1 Role-Specific Status Confidentiality

The assessment requirements contain differing descriptions of how the internal approval stage should appear to Operators.

For this MVP, the implementation follows the confidentiality interpretation: the internal `PENDING_APPROVAL` state is not exposed to Operators as an approval-stage label.

Instead, the Operator interface presents `Under Review`. The Officer interface can display the internal `Route to Approval` state.

The final application outcomes, `APPROVED` and `REJECTED`, remain visible to the Operator.

This approach separates internal administrative processing from applicant-facing progress.

## 7. Role-Based Access Control

The platform separates responsibilities across three roles.

| Role | Responsibilities |
|---|---|
| Operator | Create and manage own applications, view feedback, update flagged fields and resubmit applications. |
| Licensing Officer | Review applications, flag fields, provide feedback, manage section review decisions and progress supported workflow statuses. |
| Administrator | Access administrative application functions and approve or reject applications. |

### 7.1 Access Control Measures

The implementation includes:

- JWT-based authentication.
- Role-based authorisation for protected operations.
- Server-side application ownership validation.
- Role-specific application interfaces.
- Backend validation of workflow actions.
- Restrictions on Operator resubmission actions.
- Separation of Officer review and Administrator decision responsibilities.

Manual role-based access checks recorded during development covered:

- 20 frontend checks.
- 17 backend checks.

These checks represent the manual verification performed during the assessment and are not a comprehensive security audit.

## 8. Notifications

Notification feeds provide visibility into relevant application activities.

The implemented behaviour includes:

- Operator notifications for relevant Officer resubmission requests.
- Officer notifications for Operator resubmissions.
- Role-appropriate actor descriptions.
- Recent activity displayed on the respective dashboards.

Notifications are retrieved through the application interface and can be refreshed. Real-time push delivery and automatic live updates are outside the current MVP scope.

## 9. Technical Implementation

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React | User interface |
| Frontend language | TypeScript | Type safety |
| Build tooling | Vite | Development and production builds |
| Backend | Node.js and Express | REST API and business logic |
| Backend language | TypeScript | Type-safe backend implementation |
| Database | MongoDB | Application and workflow persistence |
| ODM | Mongoose | Database schemas and data access |
| Authentication | JWT | Authenticated API access |
| Automated testing | Vitest | Backend workflow and health tests |

### 9.1 Backend Responsibilities

The backend is responsible for:

- Authentication and authorisation.
- Application creation and retrieval.
- Application status transitions.
- Section-level review and feedback.
- Resubmission validation.
- Revision history creation.
- Audit event recording.
- Notification feed retrieval.
- Administrative approval and rejection.

The client-server separation keeps presentation, business rules and data persistence responsibilities distinct.

## 10. Testing and Verification

Testing was performed through automated backend tests, TypeScript checks, production builds and manual end-to-end workflow verification.

### 10.1 Automated Verification

| Verification | Result |
|---|---|
| Backend TypeScript typecheck | Passed |
| Backend automated tests | 6/6 passed |
| Backend production build | Passed |
| Frontend TypeScript and Vite production build | Passed |

Backend automated test breakdown:

- `applicationWorkflow.test.ts`: 5 tests passed.
- `health.test.ts`: 1 test passed.

### 10.2 Manual Workflow Verification

The following workflows were manually exercised:

- Operator application creation and submission.
- Officer application review.
- Section-level flagging and feedback.
- Operator correction of flagged fields.
- Resubmission and revision creation.
- Multiple pre-site resubmission rounds.
- Officer review of previous and updated values.
- Section acceptance after resubmission.
- Application status transitions.
- Site visit scheduled and completed status transitions.
- Administrative approval and rejection.
- Operator and Officer dashboard visibility.
- Notification attribution and historical activity.
- Role-based access restrictions.

### 10.3 Controlled Resubmission Verification

The controlled test for `LIC-1796788398768` confirmed that the updated business address was consistent across:

- The main application record.
- The Business Information section response.
- The revision history.
- The Officer's latest revision comparison.
- The resubmission audit event.

The Officer subsequently resumed the review and accepted the corrected section.

A previous historical test record exhibited an address inconsistency. The issue was not reproduced in the controlled test. The controlled test verified the current resubmission path, but it does not establish that all historical records have been repaired.

### 10.4 Supporting Assessment Evidence

Selected screenshots documenting the completed workflows and final enhancements are included in the separate Enhancement Document submitted alongside the project.

The evidence covers:

- Officer dashboard and application review queue.
- Operator dashboard and application records.
- Operator application details after resubmission and section acceptance.
- Officer application review, revision comparison and audit trail.

The screenshots provide supporting visual evidence of the tested application state and do not replace automated tests or implementation verification.

## 11. Known Limitations and Risks

The following limitations remain in the current MVP:

1. **AI document verification:** Automated AI-based document verification is not implemented as a complete end-to-end capability.
2. **Document management:** Secure document upload, drag-and-drop handling and document version management are not fully implemented.
3. **Site assessment:** Dedicated inspection checklists and per-item findings are deferred.
4. **Post-site clarification:** Individual clarification requests, Operator responses and multiple response rounds are deferred.
5. **Site visit scheduling:** Full visit date, time and inspector management are not implemented.
6. **Operator application timeline:** The Operator timeline does not yet display every review, resubmission and acceptance milestone.
7. **Notifications:** Notification feeds use retrieval and refresh rather than real-time push delivery.
8. **Audit visibility:** Detailed revision comparison and audit history are primarily available through the Officer review interface.
9. **Production readiness:** Deployment pipelines, monitoring, automated security scanning, backup and recovery, and comprehensive load testing require further work.

These limitations are documented to distinguish the working MVP from capabilities that would require additional development.

## 12. What I Would Do Next

If development continued beyond the assessment MVP, the following improvements would be prioritised:

1. **Complete site assessment workflows:** Introduce configurable inspection checklists, per-item findings, Officer comments and Operator responses.
2. **Implement document verification:** Add secure document storage, file validation and an AI-assisted verification service with human review and clear verification outcomes.
3. **Improve revision comparison:** Provide clearer field-level comparisons across multiple revisions and expose appropriate resubmission history to Operators.
4. **Enhance notifications:** Implement real-time notifications, read/unread states and notification resolution indicators.
5. **Strengthen workflow governance:** Add configurable approval rules, comprehensive transition validation and more detailed audit reporting.
6. **Expand automated testing:** Increase coverage for authentication, role-based access, validation, revision handling, notifications and workflow transitions.
7. **Prepare for production:** Introduce deployment pipelines, environment-specific configuration, monitoring, structured logging, backups and security testing.

## 13. Scope Summary

Regula delivers a functional full-stack licensing management MVP focused on application submission, Officer assessment, field-level resubmission, revision tracking, role-based access and auditability.

The core pre-site resubmission workflow was verified end to end, including application data synchronisation, revision comparison, Officer section acceptance and audit recording. Backend automated tests and frontend and backend production builds passed during final verification.

The site assessment checklist, complete post-site clarification process and end-to-end AI document verification remain deferred. These scope boundaries are intentional and reflect the prioritisation of a reliable, testable and demonstrable core workflow within the assessment timeframe.