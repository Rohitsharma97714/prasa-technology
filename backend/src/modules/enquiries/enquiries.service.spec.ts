import { isAllowedEnquiryTransition } from './enquiries.service';

describe('Enquiry status transitions', () => {
  it('allows normal progression and reopening from CLOSED', () => {
    expect(isAllowedEnquiryTransition('NEW', 'CONTACTED')).toBe(true);
    expect(isAllowedEnquiryTransition('CONTACTED', 'IN_PROGRESS')).toBe(true);
    expect(isAllowedEnquiryTransition('IN_PROGRESS', 'CLOSED')).toBe(true);
    expect(isAllowedEnquiryTransition('CLOSED', 'NEW')).toBe(true);
  });

  it('rejects same-state transitions', () => {
    expect(isAllowedEnquiryTransition('NEW', 'NEW')).toBe(false);
    expect(isAllowedEnquiryTransition('CLOSED', 'CLOSED')).toBe(false);
  });
});
