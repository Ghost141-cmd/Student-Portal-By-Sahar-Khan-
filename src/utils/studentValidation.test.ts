import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudentRecord,
  validateLoginForm,
  validateSignupForm,
  type SignupFormInput,
} from './studentValidation';

const VALID_SIGNUP: SignupFormInput = {
  fullName: 'Sahar Khan',
  rollNumber: 'BSIT-2024-042',
  fatherName: 'Iftikhar Hussain',
  email: 'sahar.khan@tu.edu.pk',
  password: 'password123',
  phoneNumber: '+92 300 1234567',
  studentClass: 'BSIT',
  semester: '5th',
  department: 'Computer Science',
  section: 'A',
};

test('validateSignupForm rejects empty required fields', () => {
  const result = validateSignupForm({
    fullName: '',
    rollNumber: '',
    fatherName: '',
    email: '',
    password: '',
    phoneNumber: '',
    studentClass: '',
    semester: '',
    department: '',
    section: '',
  });

  assert.equal(result.valid, false);
  assert.equal(Object.keys(result.errors).length, 10);
});

test('validateSignupForm enforces email format and minimum 6-char password', () => {
  const result = validateSignupForm({
    ...VALID_SIGNUP,
    email: 'invalid-email',
    password: '12345',
  });

  assert.equal(result.valid, false);
  assert.equal(result.errors.email, 'Enter a valid email address');
  assert.equal(result.errors.password, 'Password must be at least 6 characters');
});

test('validateSignupForm accepts valid 10-field registration input', () => {
  const result = validateSignupForm(VALID_SIGNUP);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('buildStudentRecord trims fields and excludes raw password', () => {
  const record = buildStudentRecord('uid_abc_123', {
    ...VALID_SIGNUP,
    fullName: '  Sahar Khan  ',
    email: '  Sahar.Khan@Tu.Edu.Pk ',
  });

  assert.equal(record.uid, 'uid_abc_123');
  assert.equal(record.fullName, 'Sahar Khan');
  assert.equal(record.email, 'sahar.khan@tu.edu.pk');
  assert.equal('password' in record, false);
});

test('validateLoginForm catches missing password and malformed email', () => {
  const result = validateLoginForm({ email: 'bad', password: '' });
  assert.equal(result.valid, false);
  assert.equal(result.errors.email, 'Enter a valid email address');
  assert.equal(result.errors.password, 'Password is required');
});
