# Regula – Regulatory and Licensing Management Portal

A full-stack web application for managing regulatory licence applications, supporting applicant submissions, officer assessments, application resubmissions, revision tracking and workflow auditability.

## 1. Project Overview

Regula is a role-based Regulatory and Licensing Management Portal developed as a three-day Software Engineering Assessment MVP.

The platform provides a centralised workflow for Operators to submit and track licence applications and for Licensing Officers to review submissions, request corrections, assess updated information and manage application outcomes.

The MVP prioritises the core application lifecycle, controlled field-level resubmissions, role-based access control, revision history and auditability. More extensive site assessment and automated document verification capabilities are identified as future enhancements rather than represented as completed functionality.

## 2. Key Features

### Operator

- Register and authenticate through the application.
- Create and submit licensing applications.
- View submitted applications and their current statuses.
- Receive and review officer resubmission requests.
- Update only fields flagged for correction.
- Resubmit corrected information.
- View application section review outcomes.
- Track application activity through the notification feed.

### Licensing Officer

- View the submitted application review queue.
- Monitor application counts by workflow status.
- Access application details and submitted information.
- Start and resume application reviews.
- Review individual application sections.
- Accept sections or flag them for correction.
- Provide feedback associated with flagged fields.
- Request pre-site resubmission through the implemented review workflow. Post-site clarification status definitions are present, but the complete per-item clarification workflow remains deferred.
- Review previous and updated values from applicant revisions.
- Schedule and complete site visit workflow transitions.
- Access application audit history.

### Administrator

- Access administrative application management functions.
- Review applications routed for final approval.
- Approve or reject applications.
- Support separation between operational assessment and administrative decision-making.

### Governance and Traceability

- Role-based access control (RBAC).
- Server-side application ownership checks.
- Field-level resubmission restrictions.
- Application revision history.
- Audit logging of key workflow and section-review actions.
- Role-specific application status presentation.
- Validation and error handling for key application workflows.

## 3. Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React | Component-based user interface |
| Frontend language | TypeScript | Static typing and maintainability |
| Build tooling | Vite | Development server and production bundling |
| Backend | Node.js and Express | REST API and business logic |
| Backend language | TypeScript | Type-safe backend implementation |
| Database | MongoDB | Application and workflow data persistence |
| ODM | Mongoose | MongoDB schemas, models and data access |
| Authentication | JWT | Authenticated API access |
| Authorisation | Role-Based Access Control | Role-specific permissions |
| Automated testing | Vitest | Backend workflow and health tests |
| API testing | Postman | Manual API validation during development |

## 4. Architecture

Regula uses a client-server architecture with a React and TypeScript frontend communicating with a Node.js and Express backend through REST APIs. The backend separates routing, controllers, services, domain logic and data models, allowing workflow rules and persistence operations to be maintained independently of the user interface. MongoDB stores application records, revisions and audit events, with Mongoose providing schema-based data access. JWT authentication and role-based authorisation protect application operations, while server-side ownership and workflow validation prevent users from performing actions outside their permitted scope.

### Architecture Overview

```text
Operator / Licensing Officer / Administrator
                    |
                    v
          React + TypeScript
              (Vite)
                    |
               REST API
                    |
                    v
          Node.js + Express
                    |
          ---------------------
          |         |         |
       Routes   Controllers  Middleware
                    |
                    v
                 Services
                    |
          ---------------------
          |         |         |
      Workflow  Revision    Audit
       Logic    Management  Logging
          |         |         |
          ---------------------
                    |
                    v
              Mongoose ODM
                    |
                    v
                 MongoDB
```

## 5. Project Structure

```text
regulatory-licensing-platform/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   ├── domain/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.ts
│   ├── tests/
│   ├── package.json
│   └── ...
│
├── README.md
└── SCOPE.md
```

The structure above highlights the main application areas; individual files and supporting folders may vary.

## 6. Local Setup and Execution

### Prerequisites

- Node.js and npm
- MongoDB running locally or an accessible MongoDB instance
- Git
- A modern web browser

### Backend Setup

Open a terminal and navigate to the server directory:

```powershell
cd server
npm install
```

Configure the backend environment variables using the provided environment example, if available. Set the MongoDB connection string and other required configuration values locally. Do not commit actual credentials or secrets.

Start the backend development server:

```powershell
npm run dev
```

The development API is configured to run at:

```text
http://localhost:5000
```

### Frontend Setup

Open another terminal:

```powershell
cd client
npm install
npm run dev
```

The Vite development server is available at:

```text
http://localhost:5173
```

### Production Builds

Backend:

```powershell
cd server
npm run build
```

Frontend:

```powershell
cd client
npm run build
```

### Backend Tests

```powershell
cd server
npm test
```

## 7. Application Workflow and Status Management

The platform supports the following principal application lifecycle:

1. Operator creates and submits an application.
2. Officer reviews the submitted information.
3. Officer accepts a section or flags specific fields for correction.
4. Operator receives a resubmission request and updates the flagged information.
5. The system records the submitted changes in revision history.
6. Officer resumes the review and assesses the revised information.
7. The application may progress to site visit workflow stages and administrative approval.
8. Final application outcomes are reflected in the Operator's application record.

### Supported Workflow Statuses

| Internal status | Description |
|---|---|
| APPLICATION_RECEIVED | Application has been submitted |
| UNDER_REVIEW | Officer is assessing the application |
| PENDING_PRE_SITE_RESUBMISSION | Operator must correct pre-site information |
| PRE_SITE_RESUBMITTED | Operator has submitted pre-site corrections |
| SITE_VISIT_SCHEDULED | Site visit has been scheduled |
| SITE_VISIT_DONE | Site visit has been marked as completed |
| AWAITING_POST_SITE_CLARIFICATION | Post-site clarification is awaited |
| PENDING_POST_SITE_RESUBMISSION | Operator must submit post-site corrections |
| POST_SITE_CLARIFICATION_RESUBMITTED | Operator has submitted post-site clarification |
| PENDING_APPROVAL | Application is routed for internal approval |
| APPROVED | Application has been approved |
| REJECTED | Application has been rejected |

### Role-Specific Status Presentation

Internal workflow statuses are not necessarily displayed identically to every role.

The Operator interface does not expose the internal `PENDING_APPROVAL` stage or the internal approval decision process. It presents an appropriate external-facing status instead. Final outcomes such as `APPROVED` and `REJECTED` are displayed to the Operator.

This is a deliberate confidentiality assumption for the MVP, reflecting the requirement to keep internal approval stages separate from applicant-facing progress.

## 8. Security and Validation

The implementation includes the following controls:

- JWT-based authentication for protected API operations.
- Role-based authorisation for Operator, Officer and Administrator functionality.
- Server-side ownership validation to ensure Operators can only access their own applications.
- Application status validation before workflow transitions.
- Validation that an application is awaiting resubmission before accepting corrections.
- Section-level validation to ensure only flagged sections can be resubmitted.
- Field-level validation to reject updates to fields that were not flagged.
- Revision records containing previous and updated values.
- Audit events for important application and review activities.
- Error handling for invalid identifiers, missing applications, invalid workflow states and unauthorised updates.

The controls are intended to enforce workflow rules on the backend rather than relying solely on frontend visibility.

## 9. Testing and Verification

Testing was performed through automated backend tests, TypeScript checks, production builds and manual end-to-end workflow verification.

### Automated Verification

| Verification | Result |
|---|---|
| Backend TypeScript typecheck | Passed |
| Backend automated tests | 6/6 passed |
| Backend production build | Passed |
| Frontend TypeScript and Vite production build | Passed |

Backend automated test breakdown:

- `applicationWorkflow.test.ts`: 5 tests passed.
- `health.test.ts`: 1 test passed.

### Manual Verification

The following workflows were manually exercised:

- Operator application creation and submission.
- Officer application review.
- Section-level flagging and feedback.
- Operator correction of flagged fields.
- Resubmission and revision creation.
- Officer review of previous and updated values.
- Section acceptance after resubmission.
- Application status transitions.
- Site visit scheduled and completed status transitions.
- Administrative approval and rejection.
- Operator and Officer dashboard visibility.
- Notification attribution and historical activity.
- Role-based access restrictions.

Manual RBAC checks previously recorded during development covered 20 frontend checks and 17 backend checks.

### Controlled Resubmission Verification

A controlled end-to-end test was completed using:

`LIC-1796788398768`

The test verified that:

1. The Officer flagged the `businessAddress` field and provided correction feedback.
2. The application moved to `PENDING_PRE_SITE_RESUBMISSION`.
3. The Operator updated only the flagged address.
4. Revision 1 recorded the previous and updated values.
5. The application-level address and section-level address were synchronised.
6. The Officer could view the revision comparison.
7. The Officer resumed the review and accepted the Business Information section.
8. The audit trail recorded the resubmission and section acceptance.
9. The flagged fields were cleared after resubmission and acceptance.

A previous historical test record exhibited an address inconsistency between its revision record and application data. The issue was not reproduced in the controlled test above. The controlled test verified that the current resubmission path correctly updates both application-level and section-level address values.


### Assessment Screenshot Evidence

Selected screenshots documenting the completed workflows and final enhancements are included in the separate Enhancement Document submitted alongside this project.

The evidence covers:

- Officer dashboard and application review queue.
- Operator dashboard and application records.
- Operator application details after resubmission and section acceptance.
- Officer application review, revision comparison and audit trail.

These screenshots provide supporting visual evidence of the implemented features and manually verified application workflows.

## 10. Known Limitations

The MVP prioritises the core application submission and review lifecycle. The following capabilities are incomplete or deferred:

- Automated AI-based document verification is not implemented as a production capability.
- Dedicated site assessment checklists and per-item findings are not implemented.
- Per-item post-site clarification and response workflows are not fully implemented.
- Detailed site visit scheduling information, such as inspector assignment and visit date/time management, is not fully developed.
- The Operator timeline does not currently display every subsequent review, resubmission and acceptance milestone.
- Notification updates use feed retrieval and refresh rather than real-time push delivery.
- Revision comparison and detailed audit history are primarily available through the Officer review interface.
- Production deployment, monitoring, automated security scanning and comprehensive load testing are outside the current MVP scope.

These limitations are documented explicitly rather than presented as completed functionality.

## 11. AI Usage

AI tools were used as development assistants throughout the assessment to support requirements analysis, technical planning, implementation, debugging and documentation. The tools used were ChatGPT, GitHub Copilot and Claude.

AI-generated suggestions were treated as references rather than authoritative solutions. All adopted changes were reviewed and evaluated against the assessment requirements and the existing codebase.

### Tools and Tasks

ChatGPT was used to support technical problem-solving, code understanding and independent review. Tasks included:

- Understanding unfamiliar TypeScript, React, Express and Mongoose code.
- Reviewing application workflow and status transitions.
- Investigating implementation errors and debugging issues.
- Reviewing field-level resubmission validation and revision-history handling.
- Identifying potential role-based access control and server-side validation gaps.
- Structuring technical documentation and assessment explanations.

GitHub Copilot was used during implementation within the development environment to assist with coding and development tasks. This included:

- Supporting the development and refinement of React and TypeScript components.
- Assisting with Express backend implementation and API-related code.
- Suggesting code completions and implementation patterns.
- Assisting with test implementation and code refinement.

Claude was used to support requirements analysis, technical planning and reasoning about implementation approaches. Tasks included:

- Breaking down assessment requirements into manageable development priorities.
- Exploring application architecture, data structures and workflow design.
- Reasoning through application status transitions and role-specific behaviour.
- Considering edge cases and potential gaps in the implementation.
- Reviewing technical approaches and identifying areas requiring further consideration.

### Representative Prompts

Examples of prompts used during development included:

- "Review this resubmission service and identify whether only flagged fields can be updated."
- "Explain how to synchronise updated section responses with the corresponding application-level fields."
- "Review the application workflow status transitions and identify invalid transitions."
- "Help investigate why a revision record and the main application record may contain different values."
- "Review this implementation for role-based access and server-side validation gaps."
- "Help structure the README and scope documentation to distinguish implemented, partially implemented and deferred requirements."

### Review and Validation of AI Output

AI-generated suggestions were not adopted automatically. Before incorporating changes, the relevant code and existing application behaviour were reviewed to ensure that the proposed solution was suitable for the project.

Validation included:

- Reviewing the relevant source files before making changes.
- Checking that proposed changes preserved existing workflow behaviour.
- Running TypeScript typechecks.
- Running automated backend tests.
- Running frontend and backend production builds.
- Performing manual Operator and Officer workflow tests.
- Inspecting revision history and audit events.
- Verifying application and section data consistency through database inspection.

For example, the field-level resubmission implementation was reviewed to ensure that Operators could only update information that had been flagged for correction. The resulting workflow was manually tested using a controlled application, and the stored application and revision records were inspected to verify that the previous and updated values were captured consistently.

### Limitations of AI Assistance

AI suggestions were not always immediately suitable for the existing codebase. Some suggestions required further investigation, correction or adaptation after reviewing the actual source code and runtime behaviour.

In certain cases, suggested approaches introduced unnecessary complexity or did not align with the existing implementation. These were modified or discarded rather than incorporated without verification.

AI tools helped accelerate development and explore alternative approaches, but the final implementation decisions, code integration, testing and verification remained my responsibility.

## 12. What I Would Do Next

If development continued beyond the assessment MVP, the following improvements would be prioritised:

1. **Complete site assessment workflows** – introduce configurable inspection checklists, per-item findings, officer comments and operator responses.
2. **Implement document verification** – integrate secure document storage and an AI-assisted verification service with human review and clear verification outcomes.
3. **Improve revision comparison** – provide clearer field-level comparisons across multiple revisions and expose appropriate resubmission history to Operators.
4. **Enhance notifications** – implement real-time notifications, read/unread states and resolution indicators.
5. **Strengthen workflow governance** – add configurable approval rules, complete transition validation and more comprehensive audit reporting.
6. **Improve testing coverage** – expand automated tests for authentication, RBAC, validation, revision handling, notifications and all workflow transitions.
7. **Prepare for production** – introduce deployment pipelines, environment-specific configuration, monitoring, logging, backups and security testing.

## 13. Assessment Summary

Regula delivers a functional full-stack licensing management MVP centred on application submission, Officer assessment, field-level resubmission, revision tracking, role-based access and auditability.

The core pre-site resubmission workflow has been verified end to end, including synchronisation of updated application data, revision comparison and Officer section acceptance. Backend tests and both frontend and backend production builds passed during final verification.

The implementation deliberately prioritises a reliable and demonstrable core workflow while documenting incomplete site assessment and automated document verification capabilities as future work.
