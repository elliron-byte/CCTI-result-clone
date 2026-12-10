/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useEffect, useState } from 'react';
import { Calendar, Eye, EyeOff, IdCard, Key, Mail, Phone, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

type ActiveModal = 'download-app' | 'forgot-password' | null;

type PageRoute = 'login' | 'retrieve-id' | 'parent-access' | 'parent-login';

function getRouteFromPath(pathname: string): PageRoute {
  if (pathname === '/retrieve-id') return 'retrieve-id';
  if (pathname === '/parent-access') return 'parent-access';
  if (pathname === '/parent-login') return 'parent-login';
  return 'login';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() =>
    getRouteFromPath(window.location.pathname)
  );

  // Login state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authNotice, setAuthNotice] = useState<{
    type: 'error' | 'info';
    message: string;
  } | null>(null);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [modalInput, setModalInput] = useState('');
  const [modalFeedback, setModalFeedback] = useState<string | null>(null);

  // Retrieve ID state
  const [indexNumber, setIndexNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [retrieveNotice, setRetrieveNotice] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);

  // Parent/Guardian Access state
  const [studentAdmissionId, setStudentAdmissionId] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentNotice, setParentNotice] = useState<{
    type: 'error' | 'info';
    message: string;
  } | null>(null);
  const [showPaymentRefBox, setShowPaymentRefBox] = useState(false);
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentRefNotice, setPaymentRefNotice] = useState<string | null>(null);

  // Parent Login (Enter Your Access Code) state
  const [parentLoginAdmissionId, setParentLoginAdmissionId] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('admission') || '';
  });
  const [accessCode, setAccessCode] = useState('');
  const [parentLoginNotice, setParentLoginNotice] = useState<{
    type: 'error' | 'info';
    message: string;
  } | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(getRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (target: PageRoute) => {
    const targetPath =
      target === 'retrieve-id'
        ? '/retrieve-id'
        : target === 'parent-access'
          ? '/parent-access'
          : target === 'parent-login'
            ? `/parent-login?admission=${encodeURIComponent(studentAdmissionId.trim())}`
            : '/login';
    if (window.location.pathname + window.location.search !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    if (target === 'parent-login' && studentAdmissionId.trim()) {
      setParentLoginAdmissionId(studentAdmissionId.trim());
    }
    setRoute(target);
    setAuthNotice(null);
    setRetrieveNotice(null);
    setParentNotice(null);
    setParentLoginNotice(null);
    setShowPaymentRefBox(false);
    setPaymentReference('');
    setPaymentRefNotice(null);
    setActiveModal(null);
  };

  const handleSignIn = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setAuthNotice({
        type: 'error',
        message: 'Please enter both your username and password to continue.',
      });
      return;
    }
    setAuthNotice({
      type: 'info',
      message: `Unable to verify credentials for "${trimmedUser}" offline. Please confirm your CCTI portal access or reset your password below.`,
    });
  };

  const openModal = (modal: ActiveModal) => {
    setActiveModal(modal);
    setModalInput('');
    setModalFeedback(null);
  };

  const handleModalSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!modalInput.trim()) return;
    if (activeModal === 'forgot-password') {
      setModalFeedback(
        `Password reset instructions have been dispatched for "${modalInput.trim()}".`
      );
    }
  };

  const handleRetrieveId = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedIndex = indexNumber.trim();
    const trimmedDob = dateOfBirth.trim();

    if (attemptsLeft <= 0) {
      setRetrieveNotice({
        type: 'error',
        message: 'Maximum lookup attempts reached. Please wait before trying again.',
      });
      return;
    }

    if (!trimmedIndex || !trimmedDob) {
      setRetrieveNotice({
        type: 'error',
        message: 'Please enter both your Index Number and Date of Birth.',
      });
      return;
    }

    const dobPattern = /^\d{2}\s*\/\s*\d{2}\s*\/\s*\d{4}$/;
    if (!dobPattern.test(trimmedDob)) {
      setRetrieveNotice({
        type: 'error',
        message: 'Please enter Date of Birth in DD / MM / YYYY format.',
      });
      return;
    }

    const nextAttempts = attemptsLeft - 1;
    setAttemptsLeft(nextAttempts);
    setRetrieveNotice({
      type: 'error',
      message: `No matching student record found for Index Number "${trimmedIndex}". (${nextAttempts} ${
        nextAttempts === 1 ? 'attempt' : 'attempts'
      } remaining)`,
    });
  };

  const handlePaystackSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedId = studentAdmissionId.trim();
    const trimmedPhone = parentPhone.trim();

    if (!trimmedId || !trimmedPhone) {
      setParentNotice({
        type: 'error',
        message: 'Admission ID and phone number are required.',
      });
      return;
    }

    setParentNotice({
      type: 'info',
      message: `Paystack checkout for GHS 5.50 prepared for Admission ID "${trimmedId}" (${trimmedPhone}).`,
    });
  };

  const handleViewResults = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedId = parentLoginAdmissionId.trim();
    const trimmedCode = accessCode.trim();

    if (!trimmedId || !trimmedCode) {
      setParentLoginNotice({
        type: 'error',
        message: 'Admission ID and access code are required.',
      });
      return;
    }

    setParentLoginNotice({
      type: 'info',
      message: `Access code "${trimmedCode}" for "${trimmedId}" could not be verified offline.`,
    });
  };

  const modalDialog = activeModal && (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      role="dialog"
      aria-modal="true"
      onClick={() => setActiveModal(null)}
    >
      <div
        className="w-full max-w-[380px] rounded-[12px] bg-white p-6 shadow-xl border border-[#e2e8f0]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h3
            className="text-[17px] font-bold text-[#1e293b]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            {activeModal === 'download-app' && 'Staff Portal Mobile App'}
            {activeModal === 'forgot-password' && 'Reset Password'}
          </h3>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            aria-label="Close dialog"
            className="text-[#64748b] hover:text-[#1e293b] p-1 rounded cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {activeModal === 'download-app' ? (
          <div className="mt-3 space-y-3 text-[13px] text-[#475569] leading-relaxed">
            <p>
              Access the CCTI Academic Information Management System Staff Portal directly from your
              mobile device.
            </p>
            <div className="rounded-[8px] border border-[#e2e8f0] bg-[#f8fafc] p-3 text-[12px] text-[#334155]">
              Available for Android (APK) and iOS via the Cape Coast Technical Institute IT
              Directorate.
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-[6px] bg-[#c9a228] hover:bg-[#b89320] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleModalSubmit} className="mt-3 space-y-4">
            <p className="text-[12.5px] text-[#64748b] leading-relaxed">
              Enter your username or registered email address to receive password reset instructions.
            </p>
            <input
              type="text"
              required
              value={modalInput}
              onChange={(e) => setModalInput(e.target.value)}
              placeholder="Username or email address"
              className="w-full h-[38px] rounded-[6px] border border-[#e2e8f0] px-3 text-[13px] text-[#1e293b] focus:outline-none focus:border-[#c9a227]"
            />
            {modalFeedback && (
              <p className="text-[12px] text-[#292828] bg-[#fcf9ee] border border-[#e5d9b3] rounded-[6px] px-3 py-2">
                {modalFeedback}
              </p>
            )}
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-3.5 py-2 rounded-[6px] border border-[#e2e8f0] text-[12.5px] font-medium text-[#475569] hover:bg-[#f8fafc] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-[6px] bg-[#c9a228] hover:bg-[#b89320] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Submit
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  if (route === 'parent-login') {
    return (
      <div className="min-h-screen w-full bg-[#1e1e1e] flex flex-col items-center justify-center px-3.5 sm:px-4 py-8">
        <div className="flex flex-col items-center text-center">
          <div className="w-[66px] h-[66px] md:w-[58px] md:h-[58px] rounded-[12px] bg-[#c9a227] flex items-center justify-center overflow-hidden shadow-[0_0_24px_rgba(201,162,39,0.28)]">
            <img
              src="/assets/key-icon.png"
              alt="Access Code Key Icon"
              className="w-[52px] h-[52px] md:w-[46px] md:h-[46px] object-contain select-none"
            />
          </div>

          <h1
            className="mt-[16px] text-[24px] md:text-[22px] font-bold leading-[1.2] text-white tracking-[-0.01em]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Enter Your Access Code
          </h1>
          <p className="mt-[6px] text-[13px] md:text-[12px] leading-[1.3] text-[#9ca3af]">
            Cape Coast Technical Institute
          </p>
        </div>

        <main
          className="mt-[22px] w-full max-w-[440px] md:max-w-[309px] bg-white rounded-[14px] md:rounded-[12px] px-[22px] pt-[24px] pb-[24px] md:px-[18px] md:pt-[20px] md:pb-[19px] shadow-[0_12px_36px_rgba(0,0,0,0.45)] flex flex-col"
          aria-label="Enter Your Access Code"
        >
          <button
            type="button"
            onClick={() => navigate('parent-access')}
            className="self-start text-[12.5px] md:text-[11px] text-[#64748b] hover:text-[#334155] cursor-pointer"
          >
            ← Back
          </button>

          <p className="mt-[18px] text-[13px] md:text-[11px] leading-[1.48] text-[#64748b]">
            Enter the Admission ID and the access code you received by SMS or email
            to view your child&apos;s results.
          </p>

          <form onSubmit={handleViewResults} className="mt-[18px] flex flex-col" noValidate>
            <label
              htmlFor="parent-login-admission-id"
              className="block text-[11px] md:text-[9.5px] font-bold uppercase tracking-[0.03em] text-[#475569] mb-[8px]"
            >
              STUDENT&apos;S ADMISSION ID *
            </label>
            <div className="relative">
              <IdCard
                size={15}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-[11px] md:left-[10px] top-1/2 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                id="parent-login-admission-id"
                name="parentLoginAdmissionId"
                type="text"
                value={parentLoginAdmissionId}
                onChange={(e) => {
                  setParentLoginAdmissionId(e.target.value);
                  if (parentLoginNotice) setParentLoginNotice(null);
                }}
                placeholder="e.g. CCTI/ADM24/663"
                className="w-full h-[40px] md:h-[31px] rounded-[6px] border border-[#e2e8f0] bg-white pl-[34px] md:pl-[28px] pr-[12px] md:pr-[10px] text-[13px] md:text-[11px] text-[#1e293b] placeholder:text-[#7c828a] focus:outline-none focus:border-[#365ae0] transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => navigate('retrieve-id')}
              className="mt-[8px] md:mt-[6px] self-start text-[12.5px] md:text-[10.5px] font-semibold text-[#365ae0] underline underline-offset-2 hover:opacity-80 cursor-pointer"
            >
              Forgot your child&apos;s ID?
            </button>

            <label
              htmlFor="access-code-input"
              className="block text-[11px] md:text-[9.5px] font-bold uppercase tracking-[0.03em] text-[#475569] mt-[18px] md:mt-[15px] mb-[8px]"
            >
              ACCESS CODE *
            </label>
            <div className="relative">
              <Key
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-[11px] md:left-[10px] top-1/2 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                id="access-code-input"
                name="accessCode"
                type="text"
                value={accessCode}
                onChange={(e) => {
                  setAccessCode(e.target.value);
                  if (parentLoginNotice) setParentLoginNotice(null);
                }}
                placeholder="CCTI-XXXXXXXX"
                className="w-full h-[40px] md:h-[31px] rounded-[6px] border border-[#e2e8f0] bg-white pl-[34px] md:pl-[28px] pr-[12px] md:pr-[10px] text-[13px] md:text-[11px] text-[#1e293b] placeholder:text-[#7c828a] focus:outline-none focus:border-[#365ae0] transition-colors"
              />
            </div>

            {parentLoginNotice && (
              <div
                role="alert"
                className={`mt-[14px] rounded-[6px] border px-[12px] py-[8px] md:py-[7px] text-[12px] md:text-[10.5px] leading-[1.35] ${
                  parentLoginNotice.type === 'error'
                    ? 'border-[#f1aeb5] bg-[#f8d7da] text-[#58151c]'
                    : 'border-[#bfdbfe] bg-[#eff6ff] text-[#1e40af]'
                }`}
              >
                {parentLoginNotice.message}
              </div>
            )}

            <button
              type="submit"
              className={`${parentLoginNotice ? 'mt-[14px]' : 'mt-[22px] md:mt-[19px]'} w-full h-[38px] md:h-[29px] rounded-[6px] bg-[#365ae0] hover:bg-[#2d4ec7] active:bg-[#2542ad] text-white text-[13px] md:text-[11px] font-semibold flex items-center justify-center transition-colors cursor-pointer`}
            >
              View Results →
            </button>
          </form>
        </main>
      </div>
    );
  }

  if (route === 'parent-access') {
    return (
      <div className="min-h-screen w-full bg-[#1e1e1e] flex flex-col items-center justify-center px-3.5 sm:px-4 py-8">
        <div className="flex flex-col items-center text-center">
          <div className="w-[66px] h-[66px] md:w-[58px] md:h-[58px] rounded-[12px] bg-[#c9a227] flex items-center justify-center overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.3)]">
            <img
              src="/assets/parent-icon.png"
              alt="Parent/Guardian Access Icon"
              className="w-[52px] h-[52px] md:w-[46px] md:h-[46px] object-contain select-none"
            />
          </div>

          <h1
            className="mt-[16px] text-[24px] md:text-[22px] font-bold leading-[1.2] text-white tracking-[-0.01em]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Parent/Guardian Access
          </h1>
          <p className="mt-[6px] text-[13px] md:text-[12px] leading-[1.3] text-[#9ca3af]">
            Cape Coast Technical Institute
          </p>
        </div>

        <main
          className="mt-[22px] w-full max-w-[440px] md:max-w-[308px] bg-white rounded-[14px] md:rounded-[12px] px-[22px] pt-[24px] pb-[26px] md:px-[18px] md:pt-[20px] md:pb-[22px] shadow-[0_12px_36px_rgba(0,0,0,0.45)] flex flex-col"
          aria-label="Get Your Own Access Code"
        >
          <button
            type="button"
            onClick={() => navigate('login')}
            className="self-start text-[12.5px] md:text-[11px] text-[#64748b] hover:text-[#334155] cursor-pointer"
          >
            ← Back to login
          </button>

          <h2
            className="mt-[18px] text-[18px] md:text-[15.5px] font-bold leading-[1.25] text-[#111827]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Get Your Own Access Code
          </h2>

          <p className="mt-[8px] text-[13px] md:text-[11px] leading-[1.48] text-[#64748b]">
            As a parent/guardian, you can get your own independent code to check your
            child&apos;s results — you won&apos;t need their login password. A one-time
            fee of <strong className="font-bold text-[#374151]">GHS 5.50</strong>{' '}
            applies.
          </p>

          <form onSubmit={handlePaystackSubmit} className="mt-[20px] md:mt-[18px] flex flex-col" noValidate>
            <label
              htmlFor="student-admission-id"
              className="block text-[11px] md:text-[9.5px] font-bold uppercase tracking-[0.03em] text-[#475569] mb-[8px]"
            >
              STUDENT&apos;S ADMISSION ID *
            </label>
            <div className="relative">
              <IdCard
                size={15}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-[11px] md:left-[10px] top-1/2 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                id="student-admission-id"
                name="studentAdmissionId"
                type="text"
                value={studentAdmissionId}
                onChange={(e) => {
                  setStudentAdmissionId(e.target.value);
                  if (parentNotice) setParentNotice(null);
                }}
                placeholder="e.g. CCTI/ADM24/663"
                className="w-full h-[40px] md:h-[31px] rounded-[6px] border border-[#e2e8f0] bg-white pl-[34px] md:pl-[28px] pr-[12px] md:pr-[10px] text-[13px] md:text-[11px] text-[#1e293b] placeholder:text-[#7c828a] focus:outline-none focus:border-[#17a34b] transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => navigate('retrieve-id')}
              className="mt-[8px] md:mt-[6px] self-start text-[12.5px] md:text-[10.5px] font-semibold text-[#16803e] underline underline-offset-2 hover:opacity-80 cursor-pointer"
            >
              Forgot your child&apos;s ID?
            </button>

            <label
              htmlFor="parent-phone"
              className="block text-[11px] md:text-[9.5px] font-bold uppercase tracking-[0.03em] text-[#475569] mt-[18px] md:mt-[15px] mb-[8px]"
            >
              YOUR PHONE NUMBER *
            </label>
            <div className="relative">
              <Phone
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-[11px] md:left-[10px] top-1/2 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                id="parent-phone"
                name="parentPhone"
                type="tel"
                value={parentPhone}
                onChange={(e) => {
                  setParentPhone(e.target.value);
                  if (parentNotice) setParentNotice(null);
                }}
                placeholder="e.g. 0244123456"
                className="w-full h-[40px] md:h-[31px] rounded-[6px] border border-[#e2e8f0] bg-white pl-[34px] md:pl-[28px] pr-[12px] md:pr-[10px] text-[13px] md:text-[11px] text-[#1e293b] placeholder:text-[#7c828a] focus:outline-none focus:border-[#17a34b] transition-colors"
              />
            </div>

            <label
              htmlFor="parent-email"
              className="block text-[11px] md:text-[9.5px] font-bold uppercase tracking-[0.03em] text-[#475569] mt-[18px] md:mt-[15px] mb-[8px]"
            >
              YOUR EMAIL ADDRESS (OPTIONAL)
            </label>
            <div className="relative">
              <Mail
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-[11px] md:left-[10px] top-1/2 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                id="parent-email"
                name="parentEmail"
                type="email"
                value={parentEmail}
                onChange={(e) => {
                  setParentEmail(e.target.value);
                  if (parentNotice) setParentNotice(null);
                }}
                placeholder="e.g. you@email.com"
                className="w-full h-[40px] md:h-[31px] rounded-[6px] border border-[#e2e8f0] bg-white pl-[34px] md:pl-[28px] pr-[12px] md:pr-[10px] text-[13px] md:text-[11px] text-[#1e293b] placeholder:text-[#7c828a] focus:outline-none focus:border-[#17a34b] transition-colors"
              />
            </div>
            <p className="mt-[6px] md:mt-[5px] text-[11.5px] md:text-[9.5px] leading-[1.45] text-[#64748b] text-left">
              {"Leave blank if you don't have one — your code will be sent by SMS\u00A0only."}
            </p>

            {parentNotice && (
              <div
                role="alert"
                className={`mt-[14px] rounded-[6px] border px-[12px] py-[8px] md:py-[7px] text-[12px] md:text-[10.5px] leading-[1.35] ${
                  parentNotice.type === 'error'
                    ? 'border-[#f1aeb5] bg-[#f8d7da] text-[#58151c]'
                    : 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
                }`}
              >
                {parentNotice.message}
              </div>
            )}

            <button
              type="submit"
              className={`${parentNotice ? 'mt-[14px]' : 'mt-[22px] md:mt-[19px]'} w-full h-[38px] md:h-[30px] rounded-[6px] bg-[#17a34b] hover:bg-[#158f42] active:bg-[#127b38] text-white text-[13px] md:text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer`}
            >
              <svg
                width="14"
                height="11"
                viewBox="0 0 14 10"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <rect width="14" height="10" rx="1.5" fill="#FACC15" />
                <rect y="2.2" width="14" height="2" fill="#334155" />
                <rect x="2" y="6.2" width="4" height="1.4" rx="0.5" fill="#FEF08A" />
              </svg>
              <span>Pay GHS 5.50 via Paystack</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => {
              setShowPaymentRefBox((prev) => !prev);
              setPaymentRefNotice(null);
            }}
            className="mt-[15px] md:mt-[13px] text-center text-[12.5px] md:text-[10.5px] font-semibold leading-[1.4] text-[#16803e] hover:underline cursor-pointer"
          >
            {showPaymentRefBox ? (
              '▲ Hide'
            ) : (
              "Already paid but didn't get your code? Enter your payment\u00A0reference"
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate('parent-login')}
            className="mt-[16px] md:mt-[14px] text-center text-[12.5px] md:text-[10.5px] font-medium text-[#385ce0] hover:underline cursor-pointer"
          >
            Already have an access code? Enter it here →
          </button>

          <AnimatePresence initial={false}>
            {showPaymentRefBox && (
              <motion.div
                key="payment-ref-panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const ref = paymentReference.trim();
                    if (!ref) return;
                    setPaymentRefNotice(
                      `No completed Paystack transaction was found offline for reference "${ref}".`
                    );
                  }}
                  className="mt-[14px] rounded-[8px] border border-[#bbf7d0] bg-[#f0fdf4] p-[14px] md:p-[12px] flex flex-col"
                >
                  <p className="text-[12px] md:text-[10.5px] leading-[1.45] text-[#475569]">
                    Paste the payment reference from Paystack&apos;s screen or your receipt — no need to pay again.
                  </p>
                  <input
                    type="text"
                    value={paymentReference}
                    onChange={(e) => {
                      setPaymentReference(e.target.value);
                      if (paymentRefNotice) setPaymentRefNotice(null);
                    }}
                    placeholder="e.g. dsj3obz115"
                    aria-label="Paystack payment reference"
                    className="mt-[10px] w-full h-[36px] md:h-[30px] rounded-[6px] border border-[#e2e8f0] bg-white px-[10px] text-[12.5px] md:text-[11px] text-[#1e293b] placeholder:text-[#7c828a] focus:outline-none focus:border-[#17a34b] transition-colors"
                  />
                  {paymentRefNotice && (
                    <p className="mt-[7px] text-[11.5px] md:text-[10px] leading-[1.4] text-[#7a1b1b]">
                      {paymentRefNotice}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={!paymentReference.trim()}
                    className={`mt-[10px] md:mt-[8px] w-full h-[32px] md:h-[24px] rounded-[5px] text-white text-[12px] md:text-[10.5px] font-semibold transition-colors ${
                      paymentReference.trim()
                        ? 'bg-[#17a34b] hover:bg-[#158f42] cursor-pointer'
                        : 'bg-[#62c285] cursor-default'
                    }`}
                  >
                    Check Payment
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {modalDialog}
      </div>
    );
  }

  if (route === 'retrieve-id') {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-8">
        <main
          className="w-full max-w-[408px] bg-white rounded-[14px] overflow-hidden shadow-[0_6px_28px_rgba(0,0,0,0.06)] border border-[#ebeae6] px-[24px] pt-[25px] pb-[28px] flex flex-col"
          aria-label="Retrieve Your Enrolment or Admission ID"
        >
          <div className="flex justify-center">
            <img
              src="https://iili.io/oI2GR9V.png"
              alt="Cape Coast Technical Institute Crest"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = '/assets/ccti-logo.png';
              }}
              className="w-[64px] h-[100px] object-contain select-none"
            />
          </div>

          <h1
            className="mt-[14px] text-[clamp(13.5px,3.9vw,17px)] font-bold leading-[1.28] text-[#1b1b1b] whitespace-nowrap"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Retrieve Your Enrolment/Admission ID
          </h1>
          <p className="mt-[10px] text-[12px] leading-[1.35] text-[#64748b]">
            Enter your details exactly as registered with the school.
          </p>

          {retrieveNotice && (
            <div
              role="alert"
              className={`mt-4 rounded-[6px] border px-3 py-2 text-[11.5px] leading-[1.4] ${
                retrieveNotice.type === 'error'
                  ? 'border-[#f3c6c6] bg-[#fdf4f4] text-[#7a1b1b]'
                  : 'border-[#e5d9b3] bg-[#fcf9ee] text-[#5c4810]'
              }`}
            >
              {retrieveNotice.message}
            </div>
          )}

          <form onSubmit={handleRetrieveId} className="mt-[22px] flex flex-col" noValidate>
            <label
              htmlFor="index-number"
              className="block text-[11.5px] font-semibold text-[#1e293b] mb-[10px]"
            >
              Index Number
            </label>
            <div className="relative">
              <IdCard
                size={15}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-[12px] top-1/2 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                id="index-number"
                name="indexNumber"
                type="text"
                value={indexNumber}
                onChange={(e) => {
                  setIndexNumber(e.target.value);
                  if (retrieveNotice) setRetrieveNotice(null);
                }}
                placeholder="e.g. 031003900524"
                className="w-full h-[38px] rounded-[6px] border border-[#e2e8f0] bg-white pl-[34px] pr-[12px] text-[12.5px] text-[#1e293b] placeholder:text-[#787d84] focus:outline-none focus:border-[#c9a227] transition-colors"
              />
            </div>

            <label
              htmlFor="date-of-birth"
              className="block text-[11.5px] font-semibold text-[#1e293b] mt-[19px] mb-[10px]"
            >
              Date of Birth
            </label>
            <div className="relative">
              <Calendar
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute left-[12px] top-1/2 -translate-y-1/2 text-[#94a3b8]"
              />
              <input
                id="date-of-birth"
                name="dateOfBirth"
                type="text"
                inputMode="numeric"
                value={dateOfBirth}
                onChange={(e) => {
                  setDateOfBirth(e.target.value);
                  if (retrieveNotice) setRetrieveNotice(null);
                }}
                placeholder="DD / MM / YYYY"
                className="w-full h-[38px] rounded-[6px] border border-[#e2e8f0] bg-white pl-[34px] pr-[12px] text-[12.5px] text-[#1e293b] placeholder:text-[#787d84] focus:outline-none focus:border-[#c9a227] transition-colors"
              />
            </div>

            <button
              type="submit"
              className="mt-[17px] w-full h-[36px] rounded-[6px] bg-[#c9a228] hover:bg-[#b89320] active:bg-[#a9861c] text-[#292828] text-[12.5px] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#262525]"
            >
              Retrieve my ID
            </button>
          </form>

          <p className="mt-[19px] text-[11px] leading-[1.6] text-[#64748b]">
            For your security, only a few attempts are allowed. Your ID is shown
            on screen — it is never sent by SMS or email.
          </p>

          <div className="mt-[22px] flex justify-center">
            <button
              type="button"
              onClick={() => navigate('login')}
              className="text-[11.5px] text-[#64748b] hover:text-[#334155] cursor-pointer"
            >
              ← Back to login
            </button>
          </div>
        </main>

        <footer className="mt-[18px] text-center text-[11.5px] text-[#1f1f1f]">
          Cape Coast Technical Institute — Est. 1955
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-3.5 sm:px-4 py-8">
      <main
        className="w-full max-w-[440px] md:max-w-[667px] md:min-h-[546px] bg-white rounded-[14px] overflow-hidden shadow-[0_6px_28px_rgba(0,0,0,0.06)] border border-[#ebeae6] flex flex-col md:flex-row"
        aria-label="CCTI Academic Information Management System Login"
      >
        {/* Left Gold Brand Panel */}
        <section className="hidden md:flex md:w-[300px] shrink-0 bg-[#c9a227] flex-col items-center justify-center px-7 pt-[130px] pb-[145px] text-center">
          <div
            className="w-[138px] h-[140px] rounded-[16px] bg-[#262525] flex items-center justify-center shadow-[0_12px_28px_rgba(0,0,0,0.24)] mb-[11px]"
            aria-hidden="true"
          >
            <span className="text-white italic font-bold text-[31px] tracking-[-0.02em] select-none">
              aim
            </span>
          </div>

          <h1
            className="text-[19px] font-bold leading-[1.28] text-[#292828] tracking-[-0.01em]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Academic Information
            <br />
            Management System
          </h1>

          <p className="mt-[25px] text-[12px] leading-[1.58] text-[#2f2e2b]">
            You can also access the Staff Portal on
            <br />
            your mobile phone.
          </p>

          <button
            type="button"
            onClick={() => openModal('download-app')}
            className="mt-[6px] text-[12px] font-medium text-[#7a1b1b] underline underline-offset-2 hover:opacity-80 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#262525]"
          >
            Download App
          </button>
        </section>

        {/* Right Sign-In Form Panel */}
        <section className="flex-1 bg-white px-[24px] pt-[25px] pb-[28px] md:pb-[26px] flex flex-col">
          <div className="flex justify-center">
            <img
              src="https://iili.io/oI2GR9V.png"
              alt="Cape Coast Technical Institute Crest"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = '/assets/ccti-logo.png';
              }}
              className="w-[72px] h-[112px] object-contain select-none"
            />
          </div>

          <h2
            className="mt-[15px] text-[20px] font-bold leading-[1.15] text-[#1e293b]"
            style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
          >
            Sign in
          </h2>
          <p className="mt-[5px] text-[12px] leading-[1.35] text-[#64748b]">
            Enter your credentials to continue
          </p>

          {authNotice && (
            <div
              role="alert"
              className={`mt-3 rounded-[6px] border px-3 py-2 text-[11.5px] leading-[1.4] ${
                authNotice.type === 'error'
                  ? 'border-[#f3c6c6] bg-[#fdf4f4] text-[#7a1b1b]'
                  : 'border-[#e5d9b3] bg-[#fcf9ee] text-[#5c4810]'
              }`}
            >
              {authNotice.message}
            </div>
          )}

          <form onSubmit={handleSignIn} className="mt-[29px] flex flex-col" noValidate>
            <label
              htmlFor="username"
              className="block text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#64748b] mb-[10px]"
            >
              USERNAME
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (authNotice) setAuthNotice(null);
              }}
              placeholder="Enter your username"
              className="w-full h-[38px] rounded-[6px] border border-[#e2e8f0] bg-white px-[12px] text-[12.5px] text-[#1e293b] placeholder:text-[#787d84] focus:outline-none focus:border-[#c9a227] transition-colors"
            />

            <label
              htmlFor="password"
              className="block text-[10.5px] font-bold uppercase tracking-[0.04em] text-[#64748b] mt-[20px] mb-[10px]"
            >
              PASSWORD
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authNotice) setAuthNotice(null);
                }}
                placeholder="Enter your password"
                className="w-full h-[39px] rounded-[6px] border border-[#e2e8f0] bg-white pl-[12px] pr-10 text-[12.5px] text-[#1e293b] placeholder:text-[#787d84] focus:outline-none focus:border-[#c9a227] transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-[10px] top-1/2 -translate-y-1/2 p-1 text-[#64748b] hover:text-[#334155] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c9a227] rounded"
              >
                {showPassword ? <EyeOff size={16} strokeWidth={1.75} /> : <Eye size={16} strokeWidth={1.75} />}
              </button>
            </div>

            <button
              type="submit"
              className="mt-[17px] w-full h-[37px] rounded-[6px] bg-[#c9a228] hover:bg-[#b89320] active:bg-[#a9861c] text-white text-[12.5px] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#262525]"
            >
              Sign In
            </button>
          </form>

          <div className="mt-[13px] flex flex-col items-center">
            <button
              type="button"
              onClick={() => navigate('retrieve-id')}
              className="text-[11.5px] font-semibold text-[#7a1b1b] underline underline-offset-2 hover:opacity-80 cursor-pointer"
            >
              Forgot your Enrolment ID?
            </button>

            <button
              type="button"
              onClick={() => navigate('parent-access')}
              className="mt-[14px] text-[11.5px] text-[#64748b] underline underline-offset-2 hover:text-[#334155] cursor-pointer"
            >
              Parent/Guardian — Get independent access
            </button>

            <div className="w-full h-px bg-[#dee2e6] mt-[20px] mb-[20px]" />

            <button
              type="button"
              onClick={() => openModal('forgot-password')}
              className="text-[11.5px] text-[#64748b] underline underline-offset-2 hover:text-[#334155] cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
        </section>
      </main>

      <footer className="mt-[18px] text-center text-[11.5px] text-[#1f1f1f]">
        Cape Coast Technical Institute — Est. 1955
      </footer>

      {modalDialog}
    </div>
  );
}
