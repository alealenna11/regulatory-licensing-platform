import { describe, it, expect } from 'vitest';
import {
  APPLICATION_STATUS,
  ApplicationStatus,
} from '../src/domain/applicationStatus.js';
import { canTransition } from '../src/domain/applicationWorkflow.js';

describe('Application Workflow', () => {
  it('should allow an application to move from received to under review', () => {
    expect(
      canTransition(
        APPLICATION_STATUS.APPLICATION_RECEIVED,
        APPLICATION_STATUS.UNDER_REVIEW
      )
    ).toBe(true);
  });

  it('should prevent an application from skipping the review stage', () => {
    expect(
      canTransition(
        APPLICATION_STATUS.APPLICATION_RECEIVED,
        APPLICATION_STATUS.APPROVED
      )
    ).toBe(false);
  });

  it('should allow a valid pre-site resubmission transition', () => {
    expect(
      canTransition(
        APPLICATION_STATUS.PENDING_PRE_SITE_RESUBMISSION,
        APPLICATION_STATUS.PRE_SITE_RESUBMITTED
      )
    ).toBe(true);
  });

  it('should prevent an approved application from changing status', () => {
    expect(
      canTransition(
        APPLICATION_STATUS.APPROVED,
        APPLICATION_STATUS.UNDER_REVIEW
      )
    ).toBe(false);
  });

  it('should prevent a rejected application from changing status', () => {
    expect(
      canTransition(
        APPLICATION_STATUS.REJECTED,
        APPLICATION_STATUS.UNDER_REVIEW
      )
    ).toBe(false);
  });
});
