import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCitizenServiceId,
  maskMobileNumber,
  validateMobileNumber,
  validateCitizenRegistration,
  canBookSlot,
  sanitizePublicUrl,
  type AppointmentSlot,
} from './civicLogic';

test('formats unique citizen service IDs with 6-digit padding', () => {
  assert.equal(formatCitizenServiceId(128), 'DS-JS-000128');
  assert.equal(formatCitizenServiceId(1), 'DS-JS-000001');
});

test('masks mobile numbers safely for admin directory', () => {
  assert.equal(maskMobileNumber('9876543210'), '******3210');
  assert.equal(maskMobileNumber('+91 98765 43210'), '********3210');
});

test('validates Indian 10-digit mobile numbers and registration consent', () => {
  assert.equal(validateMobileNumber('9876543210'), true);
  assert.equal(validateMobileNumber('1234567890'), false);
  assert.equal(
    validateCitizenRegistration({ fullName: 'Asha', mobile: '9876543210', consent: false }),
    'पंजीकरण के लिए गोपनीयता और सहमति स्वीकार करना आवश्यक है।'
  );
  assert.equal(
    validateCitizenRegistration({ fullName: 'Asha Devi', mobile: '9876543210', consent: true }),
    null
  );
});

test('enforces appointment slot capacity excluding cancelled entries', () => {
  const mk = (id: string, status: AppointmentSlot['status']): AppointmentSlot => ({
    id,
    citizenId: 'c1',
    citizenName: 'Test',
    date: '2026-12-29',
    timeSlot: '10:00 - 10:30',
    purpose: 'Water',
    token: `T-${id}`,
    status,
    createdAt: '2026-12-27T00:00:00Z',
  });
  const list = [mk('1', 'confirmed'), mk('2', 'cancelled'), mk('3', 'confirmed')];
  assert.equal(canBookSlot(list, '2026-12-29', '10:00 - 10:30', 2), false);
  assert.equal(canBookSlot(list, '2026-12-29', '10:00 - 10:30', 3), true);
});

test('sanitizes URLs to block javascript: protocol', () => {
  assert.equal(sanitizePublicUrl('javascript:alert(1)'), null);
  assert.equal(sanitizePublicUrl('https://somnath.org'), 'https://somnath.org/');
  assert.equal(sanitizePublicUrl('/shiv-charcha'), '/shiv-charcha');
});
