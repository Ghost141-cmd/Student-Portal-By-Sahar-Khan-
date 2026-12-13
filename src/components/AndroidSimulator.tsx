import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, RefreshCw, RotateCcw, Trash2 } from 'lucide-react';
import {
  buildStudentRecord,
  validateLoginForm,
  validateSignupForm,
  type LoginFieldErrors,
  type SignupFieldErrors,
  type SignupFormInput,
  type StudentRecord,
} from '../utils/studentValidation';

type ActivityName = 'LoginActivity' | 'SignupActivity' | 'ProfileActivity';

interface StoredAuthAccount {
  uid: string;
  email: string;
  password: string;
}

const AUTH_STORAGE_KEY = 'campuspass_auth_accounts_v4';
const RTDB_STORAGE_KEY = 'campuspass_rtdb_students_v4';
const SESSION_UID_KEY = 'campuspass_current_uid_v4';

const SEED_UID = 'stu_8f2a9c10';
const SEED_ACCOUNT: StoredAuthAccount = {
  uid: SEED_UID,
  email: 'sahar.khan@tu.edu.pk',
  password: 'password123',
};
const SEED_STUDENT: StudentRecord = {
  uid: SEED_UID,
  fullName: 'Sahar Khan',
  rollNumber: 'BSIT-2024-042',
  fatherName: 'Iftikhar Hussain',
  email: 'sahar.khan@tu.edu.pk',
  phoneNumber: '+92 300 1234567',
  studentClass: 'BSIT',
  semester: '5th',
  department: 'Computer Science',
  section: 'A',
};

const EMPTY_SIGNUP_FORM: SignupFormInput = {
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
};

function readAccounts(): StoredAuthAccount[] {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify([SEED_ACCOUNT]));
      return [SEED_ACCOUNT];
    }
    return JSON.parse(raw) as StoredAuthAccount[];
  } catch {
    return [SEED_ACCOUNT];
  }
}

function readStudentsMap(): Record<string, StudentRecord> {
  try {
    const raw = localStorage.getItem(RTDB_STORAGE_KEY);
    if (!raw) {
      const initial = { [SEED_UID]: SEED_STUDENT };
      localStorage.setItem(RTDB_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw) as Record<string, StudentRecord>;
  } catch {
    return { [SEED_UID]: SEED_STUDENT };
  }
}

function readSessionUid(): string | null {
  try {
    return localStorage.getItem(SESSION_UID_KEY);
  } catch {
    return null;
  }
}

interface AndroidSimulatorProps {
  onOpenCodeFile: (fileId: string) => void;
}

export function AndroidSimulator({ onOpenCodeFile }: AndroidSimulatorProps) {
  const [accounts, setAccounts] = useState<StoredAuthAccount[]>(() => readAccounts());
  const [studentsMap, setStudentsMap] = useState<Record<string, StudentRecord>>(() =>
    readStudentsMap(),
  );
  const [currentUid, setCurrentUid] = useState<string | null>(() => readSessionUid());
  const [activeActivity, setActiveActivity] = useState<ActivityName>(() =>
    readSessionUid() ? 'ProfileActivity' : 'LoginActivity',
  );

  // Toast overlay inside Android device viewport
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // LoginActivity state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginShowPassword, setLoginShowPassword] = useState(false);
  const [loginErrors, setLoginErrors] = useState<LoginFieldErrors>({});
  const [loginBannerError, setLoginBannerError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // SignupActivity state
  const [signupForm, setSignupForm] = useState<SignupFormInput>(EMPTY_SIGNUP_FORM);
  const [signupShowPassword, setSignupShowPassword] = useState(false);
  const [signupErrors, setSignupErrors] = useState<SignupFieldErrors>({});
  const [signupBannerError, setSignupBannerError] = useState<string | null>(null);
  const [isSubmittingSignup, setIsSubmittingSignup] = useState(false);

  // ProfileActivity state
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [profileFetchTick, setProfileFetchTick] = useState(0);

  function triggerToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2600);
  }

  // Persist auth accounts & RTDB nodes
  useEffect(() => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(RTDB_STORAGE_KEY, JSON.stringify(studentsMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [studentsMap]);

  useEffect(() => {
    try {
      if (currentUid) {
        localStorage.setItem(SESSION_UID_KEY, currentUid);
      } else {
        localStorage.removeItem(SESSION_UID_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [currentUid]);

  // Simulate LoginActivity.onStart() session check
  useEffect(() => {
    if (activeActivity === 'LoginActivity' && currentUid) {
      setActiveActivity('ProfileActivity');
    }
  }, [activeActivity, currentUid]);

  // Simulate ProfileActivity ValueEventListener fetch state
  useEffect(() => {
    if (activeActivity !== 'ProfileActivity' || !currentUid) {
      return;
    }
    setIsLoadingProfile(true);
    const timer = window.setTimeout(() => {
      setIsLoadingProfile(false);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [activeActivity, currentUid, profileFetchTick]);

  function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSigningIn) return;

    setLoginBannerError(null);
    const validation = validateLoginForm({
      email: loginEmail,
      password: loginPassword,
    });
    setLoginErrors(validation.errors);
    if (!validation.valid) {
      return;
    }

    setIsSigningIn(true);
    window.setTimeout(() => {
      const normalizedEmail = loginEmail.trim().toLowerCase();
      const matched = accounts.find(
        (acc) => acc.email.toLowerCase() === normalizedEmail && acc.password === loginPassword,
      );

      setIsSigningIn(false);

      if (!matched) {
        const msg = 'Authentication failed: invalid email or password.';
        setLoginBannerError(msg);
        triggerToast(msg);
        return;
      }

      setCurrentUid(matched.uid);
      setLoginPassword('');
      setActiveActivity('ProfileActivity');
      triggerToast('Signed in successfully');
    }, 320);
  }

  function handleSignupSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmittingSignup) return;

    setSignupBannerError(null);
    const validation = validateSignupForm(signupForm);
    setSignupErrors(validation.errors);
    if (!validation.valid) {
      return;
    }

    setIsSubmittingSignup(true);
    window.setTimeout(() => {
      const normalizedEmail = signupForm.email.trim().toLowerCase();
      const alreadyExists = accounts.some(
        (acc) => acc.email.toLowerCase() === normalizedEmail,
      );

      if (alreadyExists) {
        setIsSubmittingSignup(false);
        const msg = 'The email address is already in use by another account.';
        setSignupBannerError(msg);
        triggerToast(msg);
        return;
      }

      const uid = `stu_${Math.random().toString(36).slice(2, 10)}`;
      const newAccount: StoredAuthAccount = {
        uid,
        email: normalizedEmail,
        password: signupForm.password,
      };
      const newStudent = buildStudentRecord(uid, signupForm);

      setAccounts((prev) => [newAccount, ...prev]);
      setStudentsMap((prev) => ({ [uid]: newStudent, ...prev }));
      setCurrentUid(uid);
      setIsSubmittingSignup(false);
      setSignupForm(EMPTY_SIGNUP_FORM);
      setSignupErrors({});
      setActiveActivity('ProfileActivity');
      triggerToast('Registration successful!');
    }, 380);
  }

  function handleLogout() {
    setCurrentUid(null);
    setLoginBannerError(null);
    setLoginErrors({});
    setActiveActivity('LoginActivity');
    triggerToast('Signed out');
  }

  function fillSampleSignup() {
    const suffix = Math.floor(100 + Math.random() * 899);
    setSignupErrors({});
    setSignupBannerError(null);
    setSignupForm({
      fullName: 'Zainab Farooq',
      rollNumber: `BSIT-2025-${suffix}`,
      fatherName: 'Farooq Ahmed',
      email: `zainab.${suffix}@tu.edu.pk`,
      password: 'password123',
      phoneNumber: '+92 321 5550194',
      studentClass: 'BSIT',
      semester: '5th',
      department: 'Computer Science',
      section: 'B',
    });
  }

  function deleteStudentNode(uid: string) {
    setStudentsMap((prev) => {
      const next = { ...prev };
      delete next[uid];
      return next;
    });
    triggerToast(`Removed Students/${uid} from Realtime DB`);
  }

  function resetDemoEnvironment() {
    const initialAccounts = [SEED_ACCOUNT];
    const initialStudents = { [SEED_UID]: SEED_STUDENT };
    setAccounts(initialAccounts);
    setStudentsMap(initialStudents);
    setCurrentUid(null);
    setLoginEmail('');
    setLoginPassword('');
    setLoginErrors({});
    setLoginBannerError(null);
    setSignupForm(EMPTY_SIGNUP_FORM);
    setSignupErrors({});
    setSignupBannerError(null);
    setActiveActivity('LoginActivity');
    triggerToast('Reset simulator database');
  }

  const activeStudent = currentUid ? studentsMap[currentUid] : undefined;

  const activityToJavaFile: Record<ActivityName, string> = {
    LoginActivity: 'login-java',
    SignupActivity: 'signup-java',
    ProfileActivity: 'profile-java',
  };

  const activityToXmlFile: Record<ActivityName, string> = {
    LoginActivity: 'activity-login-xml',
    SignupActivity: 'activity-signup-xml',
    ProfileActivity: 'activity-profile-xml',
  };

  return (
    <section
      aria-labelledby="interactive-preview-heading"
      className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start"
    >
      {/* Left: Android Device Frame */}
      <div className="xl:col-span-5 min-w-0 flex flex-col items-center">
        <div className="w-full max-w-[390px] bg-slate-900 rounded-[40px] p-3 shadow-xl border border-slate-800">
          {/* Android Device Screen */}
          <div className="relative bg-slate-50 rounded-[30px] overflow-hidden border border-slate-700/40 flex flex-col h-[700px]">
            {/* Android Status Bar */}
            <div className="h-8 px-5 bg-slate-50 border-b border-slate-200/70 flex items-center justify-between text-[11px] font-medium text-slate-700 shrink-0">
              <span className="tabular-nums">09:41</span>
              <span className="font-mono text-[10px] text-slate-500 truncate max-w-[160px]">
                {activeActivity}
              </span>
              <span>LTE</span>
            </div>

            {/* Scrollable Activity Content (mirrors Android ScrollView) */}
            <div className="flex-1 overflow-y-auto p-5" data-testid="android-screen-scroll">
              {activeActivity === 'LoginActivity' && (
                <div className="min-h-full flex flex-col justify-center py-4">
                  <div className="text-xs font-bold text-blue-700">
                    CampusPass Student Portal
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 mt-1">
                    Student Sign In
                  </h2>
                  <p className="text-xs text-slate-600 mt-1.5 mb-5 leading-relaxed">
                    Access your verified academic profile and enrollment record.
                  </p>

                  <form
                    onSubmit={handleLoginSubmit}
                    noValidate
                    className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5"
                  >
                    <div>
                      <label
                        htmlFor="login-email"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Email Address
                      </label>
                      <input
                        id="login-email"
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="sahar.khan@tu.edu.pk"
                        className={`w-full px-3 py-2.5 min-h-[44px] text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                          loginErrors.email ? 'border-red-600' : 'border-slate-300'
                        }`}
                      />
                      {loginErrors.email && (
                        <p className="text-xs text-red-600 mt-1">{loginErrors.email}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="login-password"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="login-password"
                          type={loginShowPassword ? 'text' : 'password'}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter your password"
                          className={`w-full pl-3 pr-10 py-2.5 min-h-[44px] text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                            loginErrors.password ? 'border-red-600' : 'border-slate-300'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setLoginShowPassword((v) => !v)}
                          aria-label={loginShowPassword ? 'Hide login password' : 'Show login password'}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 text-slate-500 hover:text-slate-800"
                        >
                          {loginShowPassword ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {loginErrors.password && (
                        <p className="text-xs text-red-600 mt-1">{loginErrors.password}</p>
                      )}
                    </div>

                    {loginBannerError && (
                      <div
                        role="alert"
                        className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200"
                      >
                        {loginBannerError}
                      </div>
                    )}

                    {isSigningIn && (
                      <div className="flex items-center justify-center py-1" aria-label="Signing in">
                        <div className="w-6 h-6 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSigningIn}
                      className="w-full min-h-[46px] bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors"
                    >
                      {isSigningIn ? 'Signing In…' : 'Sign In'}
                    </button>
                  </form>

                  <div className="mt-4 flex flex-col items-center gap-2">
                    <button
                      type="button"
                      disabled={isSigningIn}
                      onClick={() => {
                        setLoginErrors({});
                        setLoginBannerError(null);
                        setActiveActivity('SignupActivity');
                      }}
                      className="min-h-[44px] px-4 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      New student? Create an account
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setLoginEmail(SEED_ACCOUNT.email);
                        setLoginPassword(SEED_ACCOUNT.password);
                        setLoginErrors({});
                        setLoginBannerError(null);
                      }}
                      className="text-xs text-slate-500 hover:text-slate-800 underline"
                    >
                      Fill demo credentials ({SEED_ACCOUNT.email})
                    </button>
                  </div>
                </div>
              )}

              {activeActivity === 'SignupActivity' && (
                <div className="py-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">
                        Student Registration
                      </h2>
                      <p className="text-xs text-slate-600 mt-1">
                        Complete all 10 fields to create your portal account.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={fillSampleSignup}
                      className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0 py-1"
                    >
                      Fill Sample
                    </button>
                  </div>

                  <form
                    onSubmit={handleSignupSubmit}
                    noValidate
                    className="mt-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
                  >
                    <SignupField
                      id="signup-fullName"
                      label="1. Full Name"
                      value={signupForm.fullName}
                      error={signupErrors.fullName}
                      placeholder="Sahar Khan"
                      onChange={(val) => setSignupForm((f) => ({ ...f, fullName: val }))}
                    />
                    <SignupField
                      id="signup-rollNumber"
                      label="2. Roll Number"
                      value={signupForm.rollNumber}
                      error={signupErrors.rollNumber}
                      placeholder="BSIT-2024-042"
                      onChange={(val) => setSignupForm((f) => ({ ...f, rollNumber: val }))}
                    />
                    <SignupField
                      id="signup-fatherName"
                      label="3. Father Name"
                      value={signupForm.fatherName}
                      error={signupErrors.fatherName}
                      placeholder="Iftikhar Hussain"
                      onChange={(val) => setSignupForm((f) => ({ ...f, fatherName: val }))}
                    />
                    <SignupField
                      id="signup-email"
                      label="4. Email"
                      type="email"
                      value={signupForm.email}
                      error={signupErrors.email}
                      placeholder="student@tu.edu.pk"
                      onChange={(val) => setSignupForm((f) => ({ ...f, email: val }))}
                    />

                    <div>
                      <label
                        htmlFor="signup-password"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        5. Password
                      </label>
                      <div className="relative">
                        <input
                          id="signup-password"
                          type={signupShowPassword ? 'text' : 'password'}
                          value={signupForm.password}
                          onChange={(e) =>
                            setSignupForm((f) => ({ ...f, password: e.target.value }))
                          }
                          placeholder="Minimum 6 characters"
                          className={`w-full pl-3 pr-10 py-2 min-h-[42px] text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 ${
                            signupErrors.password ? 'border-red-600' : 'border-slate-300'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setSignupShowPassword((v) => !v)}
                          aria-label={signupShowPassword ? 'Hide signup password' : 'Show signup password'}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800"
                        >
                          {signupShowPassword ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Minimum 6 characters
                      </p>
                      {signupErrors.password && (
                        <p className="text-xs text-red-600 mt-0.5">{signupErrors.password}</p>
                      )}
                    </div>

                    <SignupField
                      id="signup-phoneNumber"
                      label="6. Phone Number"
                      type="tel"
                      value={signupForm.phoneNumber}
                      error={signupErrors.phoneNumber}
                      placeholder="+92 300 1234567"
                      onChange={(val) => setSignupForm((f) => ({ ...f, phoneNumber: val }))}
                    />
                    <SignupField
                      id="signup-class"
                      label="7. Class"
                      value={signupForm.studentClass}
                      error={signupErrors.studentClass}
                      placeholder="BSIT"
                      onChange={(val) => setSignupForm((f) => ({ ...f, studentClass: val }))}
                    />
                    <SignupField
                      id="signup-semester"
                      label="8. Semester"
                      value={signupForm.semester}
                      error={signupErrors.semester}
                      placeholder="5th"
                      onChange={(val) => setSignupForm((f) => ({ ...f, semester: val }))}
                    />
                    <SignupField
                      id="signup-department"
                      label="9. Department"
                      value={signupForm.department}
                      error={signupErrors.department}
                      placeholder="Computer Science"
                      onChange={(val) => setSignupForm((f) => ({ ...f, department: val }))}
                    />
                    <SignupField
                      id="signup-section"
                      label="10. Section"
                      value={signupForm.section}
                      error={signupErrors.section}
                      placeholder="A"
                      onChange={(val) => setSignupForm((f) => ({ ...f, section: val }))}
                    />

                    {signupBannerError && (
                      <div
                        role="alert"
                        className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-200"
                      >
                        {signupBannerError}
                      </div>
                    )}

                    {isSubmittingSignup && (
                      <div
                        className="flex items-center justify-center py-1"
                        aria-label="Creating student account"
                      >
                        <div className="w-6 h-6 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmittingSignup}
                      className="w-full min-h-[46px] bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition-colors"
                    >
                      {isSubmittingSignup ? 'Creating Account…' : 'Create Account'}
                    </button>
                  </form>

                  <div className="mt-3 text-center">
                    <button
                      type="button"
                      disabled={isSubmittingSignup}
                      onClick={() => {
                        setSignupErrors({});
                        setSignupBannerError(null);
                        setActiveActivity('LoginActivity');
                      }}
                      className="min-h-[44px] px-4 text-xs font-semibold text-blue-700 hover:underline"
                    >
                      Already registered? Sign In
                    </button>
                  </div>
                </div>
              )}

              {activeActivity === 'ProfileActivity' && (
                <div className="py-1 space-y-4">
                  <h2 className="text-xl font-bold text-slate-900">Student Profile</h2>

                  {isLoadingProfile ? (
                    <div className="py-16 flex flex-col items-center justify-center text-center">
                      <div className="w-7 h-7 border-2 border-blue-700 border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs text-slate-600 mt-3">
                        Loading student record…
                      </p>
                    </div>
                  ) : !activeStudent ? (
                    <div
                      role="alert"
                      className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"
                    >
                      <p className="text-xs text-red-700 leading-relaxed">
                        No student profile record was found for this account at{' '}
                        <code className="font-mono">Students/{currentUid}</code>.
                      </p>
                      <button
                        type="button"
                        onClick={() => setProfileFetchTick((t) => t + 1)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="bg-blue-700 text-white rounded-2xl p-4">
                        <div className="text-lg font-bold">{activeStudent.fullName}</div>
                        <div className="text-xs text-blue-100 mt-1">
                          {activeStudent.rollNumber} · {activeStudent.department}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-slate-600 mb-2">
                          Personal Information
                        </div>
                        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                          <ProfileRow label="Full Name" value={activeStudent.fullName} bold />
                          <ProfileRow label="Father Name" value={activeStudent.fatherName} />
                          <ProfileRow label="Email" value={activeStudent.email} />
                          <ProfileRow label="Phone Number" value={activeStudent.phoneNumber} />
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-slate-600 mb-2">
                          Academic Enrollment
                        </div>
                        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
                          <ProfileRow label="Roll Number" value={activeStudent.rollNumber} bold />
                          <ProfileRow label="Department" value={activeStudent.department} />
                          <ProfileRow label="Class" value={activeStudent.studentClass} />
                          <ProfileRow label="Semester" value={activeStudent.semester} />
                          <ProfileRow label="Section" value={activeStudent.section} />
                        </div>
                      </div>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full min-h-[46px] border border-red-600 text-red-600 hover:bg-red-50 text-sm font-semibold rounded-xl transition-colors"
                  >
                    Log Out
                  </button>
                </div>
              )}
            </div>

            {/* Android Toast Overlay */}
            {toastMessage && (
              <div
                role="status"
                aria-live="polite"
                className="absolute bottom-6 left-1/2 -translate-x-1/2 max-w-[88%] px-4 py-2 bg-slate-900 text-white text-xs rounded-full shadow-lg text-center pointer-events-none"
              >
                {toastMessage}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Firebase Auth + Realtime Database State Inspector */}
      <div className="xl:col-span-7 min-w-0 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <h2 id="interactive-preview-heading" className="text-xl font-bold text-slate-900">
                Interactive Android Flow &amp; Firebase Inspector
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Test the 10-field registration validation, session persistence, profile retrieval, and back-stack-cleared logout.
              </p>
            </div>

            <button
              type="button"
              onClick={resetDemoEnvironment}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium text-slate-700 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              <span>Reset Simulator</span>
            </button>
          </div>

          {/* Current Activity & Direct Source Links */}
          <div className="py-5 border-b border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500">Current Activity</div>
              <div className="text-base font-semibold text-slate-900 mt-1 font-mono">
                {activeActivity}
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs">
                <button
                  type="button"
                  onClick={() => onOpenCodeFile(activityToJavaFile[activeActivity])}
                  className="text-blue-700 hover:underline font-medium"
                >
                  Inspect {activeActivity}.java
                </button>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={() => onOpenCodeFile(activityToXmlFile[activeActivity])}
                  className="text-blue-700 hover:underline font-medium"
                >
                  Inspect XML Layout
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-500">
                FirebaseAuth.getCurrentUser()
              </div>
              <div className="text-sm font-mono text-slate-900 mt-1 truncate">
                {currentUid ? `uid: "${currentUid}"` : 'null (signed out)'}
              </div>
              <div className="text-xs text-slate-500 mt-2 tabular-nums">
                {accounts.length} registered auth {accounts.length === 1 ? 'account' : 'accounts'} ·{' '}
                {Object.keys(studentsMap).length} RTDB{' '}
                {Object.keys(studentsMap).length === 1 ? 'record' : 'records'}
              </div>
            </div>
          </div>

          {/* Realtime Database Students/{uid} Live Tree */}
          <div className="pt-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Firebase Realtime Database (<code className="font-mono">Students/&#123;uid&#125;</code>)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Passwords are kept in Firebase Auth and never written to the database node.
                </p>
              </div>

              {currentUid && activeStudent && (
                <button
                  type="button"
                  onClick={() => deleteStudentNode(currentUid)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-red-700 border border-red-200 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Delete Active Node (Test Error)</span>
                </button>
              )}
            </div>

            <pre className="bg-slate-950 text-slate-100 rounded-xl p-4 text-xs leading-6 font-mono overflow-auto max-h-[340px]">
              <code>{JSON.stringify({ Students: studentsMap }, null, 2)}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

interface SignupFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  placeholder: string;
  type?: string;
  onChange: (value: string) => void;
}

function SignupField({
  id,
  label,
  value,
  error,
  placeholder,
  type = 'text',
  onChange,
}: SignupFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-700 mb-1">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-3 py-2 min-h-[42px] text-sm rounded-lg border bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700 ${
          error ? 'border-red-600' : 'border-slate-300'
        }`}
      />
      {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
    </div>
  );
}

function ProfileRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="px-4 py-3">
      <div className="text-[11px] text-slate-500">{label}</div>
      <div
        className={`text-sm text-slate-900 mt-0.5 ${bold ? 'font-semibold' : 'font-normal'}`}
      >
        {value || '—'}
      </div>
    </div>
  );
}
