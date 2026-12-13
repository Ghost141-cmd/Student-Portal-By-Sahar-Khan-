export interface SignupFormInput {
  fullName: string;
  rollNumber: string;
  fatherName: string;
  email: string;
  password: string;
  phoneNumber: string;
  studentClass: string;
  semester: string;
  department: string;
  section: string;
}

export interface StudentRecord {
  uid: string;
  fullName: string;
  rollNumber: string;
  fatherName: string;
  email: string;
  phoneNumber: string;
  studentClass: string;
  semester: string;
  department: string;
  section: string;
}

export interface LoginFormInput {
  email: string;
  password: string;
}

export type SignupFieldErrors = Partial<Record<keyof SignupFormInput, string>>;
export type LoginFieldErrors = Partial<Record<keyof LoginFormInput, string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateSignupForm(input: SignupFormInput): {
  valid: boolean;
  errors: SignupFieldErrors;
} {
  const errors: SignupFieldErrors = {};

  if (!input.fullName.trim()) {
    errors.fullName = 'Full Name is required';
  }
  if (!input.rollNumber.trim()) {
    errors.rollNumber = 'Roll Number is required';
  }
  if (!input.fatherName.trim()) {
    errors.fatherName = 'Father Name is required';
  }

  const email = input.email.trim();
  if (!email) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address';
  }

  if (!input.password) {
    errors.password = 'Password is required';
  } else if (input.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }

  const phone = input.phoneNumber.trim();
  if (!phone) {
    errors.phoneNumber = 'Phone Number is required';
  } else if (phone.replace(/\D/g, '').length < 7) {
    errors.phoneNumber = 'Enter a valid phone number';
  }

  if (!input.studentClass.trim()) {
    errors.studentClass = 'Class is required';
  }
  if (!input.semester.trim()) {
    errors.semester = 'Semester is required';
  }
  if (!input.department.trim()) {
    errors.department = 'Department is required';
  }
  if (!input.section.trim()) {
    errors.section = 'Section is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLoginForm(input: LoginFormInput): {
  valid: boolean;
  errors: LoginFieldErrors;
} {
  const errors: LoginFieldErrors = {};
  const email = input.email.trim();

  if (!email) {
    errors.email = 'Email is required';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Enter a valid email address';
  }

  if (!input.password) {
    errors.password = 'Password is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Mirrors Student.java model construction: omits raw password before persisting
 * under Students/{uid} in Firebase Realtime Database.
 */
export function buildStudentRecord(uid: string, input: SignupFormInput): StudentRecord {
  return {
    uid,
    fullName: input.fullName.trim(),
    rollNumber: input.rollNumber.trim(),
    fatherName: input.fatherName.trim(),
    email: input.email.trim().toLowerCase(),
    phoneNumber: input.phoneNumber.trim(),
    studentClass: input.studentClass.trim(),
    semester: input.semester.trim(),
    department: input.department.trim(),
    section: input.section.trim(),
  };
}
