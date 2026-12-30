'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  Loader2,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { Suspense, useEffect, useRef, useState } from 'react';
import { checkName } from '@moimi/core/api/auth';
import type { ComponentProps } from 'react';
import Card from '@/components/main/Card';
import InputField from '@/components/register/InputField';
import { colleges } from '@moimi/core/constants/departments';
import { MESSAGES, REGISTER_TEXT } from '@moimi/core/constants/messages';
import { ROUTES } from '@moimi/core/constants/routes';
import { useLogin, useSignup } from '@moimi/core/hooks/useAuthQuery';
import { useCreateNotificationOptions } from '@moimi/core/hooks/useNotificationOptionQuery';
import ErrorToast from '@/components/common/ErrorToast';
import {
  EMAIL_REGEX,
  getSignupErrorMessage,
} from '@moimi/core/utils/signupError';
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_DUPLICATE_MESSAGE,
  isDuplicateNicknameError,
} from '@moimi/core/utils/nickName';
import {
  PASSWORD_RULES,
  PASSWORD_RULE_MESSAGE,
  PASSWORD_INVALID_CHAR_MESSAGE,
  hasInvalidPasswordChar,
  isValidPassword,
  removeWhitespace,
} from '@moimi/core/utils/password';
import { useAuth } from '@/hooks/useAuth';
import { useErrorToast } from '@/hooks/useErrorToast';
import PolicyModal from '@/components/register/PolicyModal';
import type { PolicyType } from '@moimi/core/types/policy';
import { ANALYTICS_EVENTS } from '@moimi/core/constants/analytics';
import { startAnalyticsAttempt } from '@/lib/analytics/attempt';
import { capture } from '@/lib/analytics/client';

type RegisterStep = 'terms' | 'info';

// useSearchParams는 Suspense 경계가 필요함 (App Router 빌드 에러 방지)
export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <Register />
    </Suspense>
  );
}

function Register() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // 단계는 URL(?step=info)로 관리 → 브라우저 뒤로가기/스와이프 시 1단계로 돌아감
  const step: RegisterStep =
    searchParams.get('step') === 'info' ? 'info' : 'terms';

  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [confirmedAge, setConfirmedAge] = useState(false);
  const hasTrackedEntry = useRef(false);
  const submitLock = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openedPolicy, setOpenedPolicy] = useState<PolicyType | null>(null);
  const { mutateAsync: signup, isPending: isSignupPending } = useSignup();
  const { mutateAsync: login, isPending: isLoginPending } = useLogin();
  const {
    mutateAsync: createNotificationOptions,
    isPending: isNotificationPending,
  } = useCreateNotificationOptions();
  const { refetchUser } = useAuth();
  const isRegistering =
    isSubmitting || isSignupPending || isLoginPending || isNotificationPending;
  const { errorMessage, showErrorMessage } = useErrorToast();

  const [userName, setUserName] = useState('');
  const [password, setPassword] = useState('');
  const [checkPassword, setCheckPassword] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  type NameCheckStatus = 'idle' | 'checking' | 'available' | 'duplicate';
  const [nameCheckStatus, setNameCheckStatus] =
    useState<NameCheckStatus>('idle');
  // 빠르게 여러 번 확인할 때 늦게 도착한 이전 응답 무시용
  const nameCheckSeq = useRef(0);

  /** true: 사용 가능, false: 중복, null: 확인 못 함(빈 값·네트워크 오류) */
  const checkNameAvailable = async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      setNameCheckStatus('idle');
      return null;
    }

    const seq = ++nameCheckSeq.current;
    setNameCheckStatus('checking');

    try {
      const { available } = await checkName(trimmed);
      if (seq === nameCheckSeq.current) {
        setNameCheckStatus(available ? 'available' : 'duplicate');
      }
      return available;
    } catch {
      if (seq === nameCheckSeq.current) setNameCheckStatus('idle');
      return null;
    }
  };

  const [college, setCollege] = useState('');
  const [department, setDepartment] = useState('');

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isCheckPasswordVisible, setIsCheckPasswordVisible] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);

  const hasCheckPassword = checkPassword.length > 0;
  const isPasswordMatched = password === checkPassword;

  const currentCollege = colleges.find((item) => item.id === college);
  const isRequiredAgreed = agreedTerms && confirmedAge;
  const isAllAgreed = agreedTerms && confirmedAge && notificationEnabled;

  useEffect(() => {
    if (hasTrackedEntry.current) return;
    hasTrackedEntry.current = true;

    capture(ANALYTICS_EVENTS.SIGNUP_ENTERED, {
      feature: 'auth',
      interaction_type: 'view',
    });
  }, []);

  // 필수 동의 없이 2단계 URL로 들어온 경우(새로고침, 직접 링크) → 1단계로
  useEffect(() => {
    if (step === 'info' && !isRequiredAgreed) {
      router.replace(pathname);
    }
  }, [step, isRequiredAgreed, router, pathname]);

  const goToInfoStep = () => {
    router.push(`${pathname}?step=info`);
  };

  const goToTermsStep = () => {
    router.replace(pathname);
  };

  const handleAllAgreement = () => {
    const next = !isAllAgreed;

    setAgreedTerms(next);
    setConfirmedAge(next);
    setNotificationEnabled(next);
  };

  const handleBack = () => {
    if (step === 'info') {
      // 1단계 → push로 들어왔으니 back으로 돌아가면 히스토리가 꼬이지 않음
      router.back();
      return;
    }

    router.push(ROUTES.LOGIN);
  };
  const handleCapsLock = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setIsCapsLockOn(e.getModifierState('CapsLock'));
  };
  const isEmpty = (value: string) => value.trim() === '';

  const hasEmptyField = () =>
    [userName, password, checkPassword, email, name, college, department].some(
      isEmpty
    );

  const register = async () => {
    if (submitLock.current) return;

    submitLock.current = true;
    setIsSubmitting(true);

    const signupAttempt = startAnalyticsAttempt('signup', {
      feature: 'auth',
      attempt_scope: 'submission',
    });

    try {
      if (!isRequiredAgreed) {
        signupAttempt.fail(undefined, {
          kind: 'validation',
          reason_code: 'required_agreement_missing',
        });

        showErrorMessage('필수 항목에 동의해주세요');
        goToTermsStep();
        return;
      }

      if (hasEmptyField()) {
        signupAttempt.fail(undefined, {
          kind: 'validation',
          reason_code: 'required_field_missing',
        });

        showErrorMessage(MESSAGES.REGISTER.EMPTY_FIELD);
        return;
      }

      if (!EMAIL_REGEX.test(email.trim())) {
        signupAttempt.fail(undefined, {
          kind: 'validation',
          reason_code: 'invalid_email',
        });

        showErrorMessage('이메일 형식을 확인해주세요');
        return;
      }

      const isNameAvailable = await checkNameAvailable(name);
      if (isNameAvailable === false) {
        signupAttempt.fail(undefined, {
          kind: 'validation',
          reason_code: 'nickname_duplicate',
        });

        showErrorMessage(NICKNAME_DUPLICATE_MESSAGE);
        return;
      }

      if (hasInvalidPasswordChar(password)) {
        signupAttempt.fail(undefined, {
          kind: 'validation',
          reason_code: 'password_invalid_char',
        });

        showErrorMessage(PASSWORD_INVALID_CHAR_MESSAGE);
        return;
      }

      if (!isValidPassword(password)) {
        signupAttempt.fail(undefined, {
          kind: 'validation',
          reason_code: 'password_rule_invalid',
        });

        showErrorMessage(PASSWORD_RULE_MESSAGE);
        return;
      }

      if (password !== checkPassword) {
        signupAttempt.fail(undefined, {
          kind: 'validation',
          reason_code: 'password_mismatch',
        });

        showErrorMessage(MESSAGES.REGISTER.PASSWORD_MISMATCH);
        return;
      }

      const username = userName.trim();

      // 1. 회원가입
      try {
        await signup({
          username,
          password,
          email: email.trim(),
          name: name.trim(),
          department,
          imageKey: null,
        });
      } catch (error) {
        signupAttempt.fail(error);

        if (isDuplicateNicknameError(error)) {
          setNameCheckStatus('duplicate');
          showErrorMessage(NICKNAME_DUPLICATE_MESSAGE);
          return;
        }

        showErrorMessage(getSignupErrorMessage(error));
        return;
      }

      // 가입 성공은 후속 로그인·알림 설정·정보 조회와 구분한다.
      signupAttempt.succeed();

      // 기존 이벤트를 유지하면서 실제 가입 성공 시점으로 옮긴다.
      capture('account_registered', {
        feature: 'auth',
        interaction_type: 'authentication',
        notification_enabled: notificationEnabled,
        attempt_id: signupAttempt.attemptId,
      });

      // 2. 자동 로그인
      const loginAttempt = startAnalyticsAttempt('login', {
        feature: 'auth',
        attempt_scope: 'api_request',
        auth_flow: 'signup_auto_login',
      });

      let accessToken: string;

      try {
        const loginResponse = await login({
          username,
          password,
        });

        accessToken = loginResponse.accessToken;
      } catch (error) {
        loginAttempt.fail(error);

        showErrorMessage('회원가입 완료! 로그인 후 이용해주세요');
        router.replace(ROUTES.LOGIN);
        return;
      }

      loginAttempt.succeed();
      localStorage.setItem('accessToken', accessToken);

      // 3. 최초 알림 설정 생성
      let notificationSetupSucceeded = false;

      try {
        await createNotificationOptions({
          noticeEnabled: notificationEnabled,
          inviteEnabled: notificationEnabled,
          applicationEnabled: notificationEnabled,
          calendarEnabled: notificationEnabled,
          chatEnabled: notificationEnabled,
        });

        notificationSetupSucceeded = true;
      } catch (error) {
        console.error('초기 알림 설정 실패:', error);
      }

      // 4. AuthContext 사용자 상태 갱신
      try {
        await refetchUser({
          syncNotifications: notificationSetupSucceeded,
        });
      } catch (error) {
        console.error('사용자 정보 조회 실패:', error);
      }

      // 5. 메인으로 이동
      router.replace(ROUTES.MAIN);
    } finally {
      submitLock.current = false;
      setIsSubmitting(false);
    }
  };

  const handleSubmit: ComponentProps<'form'>['onSubmit'] = (e) => {
    e.preventDefault();

    if (step !== 'info') return;
    if (isRegistering) return;

    void register();
  };

  return (
    <main className="min-h-screen bg-[#F0F2F5] px-3 py-4">
      <ErrorToast message={errorMessage} />

      <section className="mx-auto flex min-h-[calc(100dvh-64px)] w-full max-w-3xl flex-col justify-center px-5 max-[640px]:px-2">
        <Card className="animate-modal-pop overflow-hidden p-0 transition-all duration-200">
          <form onSubmit={handleSubmit} className="flex flex-col">
            <div>
              <button
                type="button"
                onClick={handleBack}
                aria-label={
                  step === 'terms'
                    ? '로그인 페이지로 돌아가기'
                    : '약관 동의로 돌아가기'
                }
                className="cursor-pointer pt-5 pl-5 text-[#2C2C2C]/60 transition-all duration-150 hover:text-[#2C2C2C] active:scale-90"
              >
                <ChevronLeft size={28} strokeWidth={2.5} />
              </button>

              <div className="-mt-6 mb-4 flex items-center">
                <h1 className="relative left-1/2 -translate-x-1/2 text-[24px] font-semibold sm:text-[28px]">
                  {REGISTER_TEXT.TITLE}
                </h1>
              </div>
            </div>

            <div className="mx-auto mb-4 flex w-full max-w-80 items-center px-2 sm:px-4">
              <div className="flex flex-col items-center gap-2">
                {/* 2단계에서는 1단계를 완료 표시(체크) */}
                <div className="flex size-7 items-center justify-center rounded-full bg-[#5E92F0] text-[13px] font-semibold text-white">
                  {step === 'info' ? <Check size={14} strokeWidth={3} /> : 1}
                </div>

                <span
                  className={`text-[12px] font-medium ${
                    step === 'terms' ? 'text-[#5E92F0]' : 'text-[#989898]'
                  }`}
                >
                  약관 동의
                </span>
              </div>

              <div
                className={`mx-3 mb-6 h-0.5 flex-1 ${
                  step === 'info' ? 'bg-[#5E92F0]' : 'bg-[#E5E8EB]'
                }`}
              />

              <div className="flex flex-col items-center gap-2">
                <div
                  className={`flex size-7 items-center justify-center rounded-full text-[13px] font-semibold ${
                    step === 'info'
                      ? 'bg-[#5E92F0] text-white'
                      : 'bg-[#E5E8EB] text-[#989898]'
                  }`}
                >
                  2
                </div>

                <span
                  className={`text-[12px] font-medium ${
                    step === 'info' ? 'text-[#5E92F0]' : 'text-[#989898]'
                  }`}
                >
                  정보 입력
                </span>
              </div>
            </div>
            {step === 'terms' && (
              <div className="px-7.5 pb-6 sm:px-7.5 sm:pb-7">
                <div className="mb-4">
                  <h2 className="mb-1 text-center text-[18px] font-semibold text-[#2C2C2C] sm:text-[20px]">
                    모이미 이용을 위해 약관을 확인해주세요
                  </h2>

                  <p className="text-center text-[14px] text-[#989898]">
                    필수 항목에 동의하면 다음 단계로 이동할 수 있어요
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAllAgreement}
                  className="mb-3 flex w-full cursor-pointer items-center gap-3 rounded-xl bg-[#F6F8FA] px-5 py-4 text-left transition-colors hover:bg-[#F0F2F5]"
                >
                  <CheckCircle checked={isAllAgreed} />

                  <span className="font-semibold text-[#2C2C2C]">
                    전체 동의
                  </span>
                </button>

                <div className="overflow-hidden rounded-xl border border-[#ECEFF2]">
                  {/* 이용약관 */}
                  <div className="flex items-center px-5 py-4">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={agreedTerms}
                      onClick={() => setAgreedTerms((prev) => !prev)}
                      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                    >
                      <CheckCircle checked={agreedTerms} />

                      <span className="text-[14px] text-[#4E5968]">
                        <strong className="mr-1 font-medium text-[#5E92F0]">
                          필수
                        </strong>
                        서비스 이용약관 동의
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOpenedPolicy('terms')}
                      aria-label="서비스 이용약관 보기"
                      className="-mr-1 cursor-pointer p-1 text-[#A0A7B2] transition-colors hover:text-[#5E92F0]"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>

                  <div className="mx-5 h-px bg-[#ECEFF2]" />

                  {/* 연령 확인 */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={confirmedAge}
                    onClick={() => setConfirmedAge((prev) => !prev)}
                    className="flex w-full cursor-pointer items-center gap-3 px-5 py-4 text-left"
                  >
                    <CheckCircle checked={confirmedAge} />

                    <span className="text-[14px] text-[#4E5968]">
                      <strong className="mr-1 font-medium text-[#5E92F0]">
                        필수
                      </strong>
                      본인은 만 14세 이상입니다
                    </span>
                  </button>

                  <div className="mx-5 h-px bg-[#ECEFF2]" />

                  {/* 알림 수신 */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={notificationEnabled}
                    onClick={() => setNotificationEnabled((prev) => !prev)}
                    className="flex w-full cursor-pointer items-center gap-3 px-5 py-4 text-left"
                  >
                    <CheckCircle checked={notificationEnabled} />

                    <span className="text-[14px] text-[#4E5968]">
                      <strong className="mr-1 font-medium text-[#989898]">
                        선택
                      </strong>
                      서비스 알림 받기
                    </span>
                  </button>
                </div>
                <p className="mt-2 px-1 text-[10px] leading-5 text-[#989898] sm:text-[12px]">
                  알림별 수신 여부는 가입 후 알림 설정에서 언제든 변경할 수
                  있어요
                </p>
                <div className="mt-7">
                  <p className="mb-2 px-1 text-[13px] font-medium text-[#989898]">
                    서비스 정책
                  </p>

                  <div className="overflow-hidden rounded-xl bg-[#F9FAFB]">
                    <PolicyButton
                      label="개인정보 처리방침"
                      onClick={() => setOpenedPolicy('privacy')}
                    />

                    <div className="mx-5 h-px bg-[#ECEFF2]" />

                    <PolicyButton
                      label="커뮤니티 이용규칙"
                      onClick={() => setOpenedPolicy('community')}
                    />

                    <div className="mx-5 h-px bg-[#ECEFF2]" />

                    <PolicyButton
                      label="청소년 보호정책"
                      onClick={() => setOpenedPolicy('youth')}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!isRequiredAgreed}
                  onClick={goToInfoStep}
                  className="group mx-auto mt-7 flex w-auto cursor-pointer items-center justify-center rounded-xl bg-[#5E92F0] px-10 py-2.5 text-[16px] font-semibold text-white transition-all duration-150 hover:bg-[#5C86EB] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#B0B8C1]"
                >
                  <span className="inline-flex items-center justify-center">
                    다음
                  </span>
                </button>
              </div>
            )}
            {step === 'info' && (
              <>
                <InputField
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  fieldName={REGISTER_TEXT.USERNAME_LABEL}
                  typeOption="text"
                  placeHolder={REGISTER_TEXT.USERNAME_PLACEHOLDER}
                  isInput={true}
                />
                <InputField
                  value={password}
                  onChange={(e) =>
                    setPassword(removeWhitespace(e.target.value))
                  }
                  onKeyDown={handleCapsLock}
                  onKeyUp={handleCapsLock}
                  onBlur={() => setIsCapsLockOn(false)}
                  fieldName={REGISTER_TEXT.PASSWORD_LABEL}
                  typeOption={isPasswordVisible ? 'text' : 'password'}
                  placeHolder={REGISTER_TEXT.PASSWORD_PLACEHOLDER}
                  isInput={true}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setIsPasswordVisible((prev) => !prev)}
                      aria-label={
                        isPasswordVisible ? '비밀번호 숨기기' : '비밀번호 보기'
                      }
                      className="flex cursor-pointer items-center justify-center text-[#989898] transition-all duration-150 hover:text-[#5E92F0] active:scale-90"
                    >
                      {isPasswordVisible ? (
                        <Eye className="size-5" />
                      ) : (
                        <EyeOff className="size-5" />
                      )}
                    </button>
                  }
                />
                <div className="mx-7.5 -mt-2 mb-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
                  {PASSWORD_RULES.map((rule) => {
                    const passed = rule.test(password);
                    return (
                      <span
                        key={rule.key}
                        className={`flex items-center gap-1 font-medium ${
                          passed ? 'text-[#22A06B]' : 'text-[#989898]'
                        }`}
                      >
                        <Check
                          size={13}
                          strokeWidth={3}
                          className={
                            passed ? 'text-[#22A06B]' : 'text-[#C8CED6]'
                          }
                        />
                        {rule.label}
                      </span>
                    );
                  })}
                </div>
                {hasInvalidPasswordChar(password) && (
                  <div className="mx-7.5 -mt-2 mb-4 flex items-center gap-2 text-[14px] text-[#E22222]">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FDECEC] text-[12px] font-bold">
                      !
                    </span>

                    <span className="font-medium">
                      {PASSWORD_INVALID_CHAR_MESSAGE}
                    </span>
                  </div>
                )}
                <InputField
                  value={checkPassword}
                  onChange={(e) =>
                    setCheckPassword(removeWhitespace(e.target.value))
                  }
                  onKeyDown={handleCapsLock}
                  onKeyUp={handleCapsLock}
                  onBlur={() => setIsCapsLockOn(false)}
                  fieldName={REGISTER_TEXT.CHECK_PASSWORD_LABEL}
                  typeOption={isCheckPasswordVisible ? 'text' : 'password'}
                  placeHolder={REGISTER_TEXT.CHECK_PASSWORD_PLACEHOLDER}
                  isInput={true}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setIsCheckPasswordVisible((prev) => !prev)}
                      aria-label={
                        isCheckPasswordVisible
                          ? '비밀번호 확인 숨기기'
                          : '비밀번호 확인 보기'
                      }
                      className="flex cursor-pointer items-center justify-center text-[#A0A7B2] transition-all duration-150 hover:text-[#5E92F0] active:scale-90"
                    >
                      {isCheckPasswordVisible ? (
                        <Eye className="size-5" />
                      ) : (
                        <EyeOff className="size-5" />
                      )}
                    </button>
                  }
                />
                {hasCheckPassword && (
                  <div
                    className={`mx-7.5 -mt-2 mb-4 flex items-center gap-2 text-[14px] ${
                      isPasswordMatched ? 'text-[#22A06B]' : 'text-[#E22222]'
                    }`}
                  >
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                        isPasswordMatched ? 'bg-[#E8F7F0]' : 'bg-[#FDECEC]'
                      }`}
                    >
                      {isPasswordMatched ? '✓' : '!'}
                    </span>

                    <span className="font-medium">
                      {isPasswordMatched
                        ? '비밀번호가 일치해요'
                        : '비밀번호가 일치하지 않아요'}
                    </span>
                  </div>
                )}
                {isCapsLockOn && (
                  <div className="mx-7.5 -mt-3 mb-4 flex items-center gap-2 text-[14px] text-[#E22222]">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FDECEC] text-[12px] font-bold">
                      !
                    </span>

                    <span className="font-medium">Caps Lock이 켜져 있어요</span>
                  </div>
                )}
                <InputField
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value.slice(0, NICKNAME_MAX_LENGTH));
                    setNameCheckStatus('idle');
                  }}
                  onBlur={() => void checkNameAvailable(name)}
                  fieldName={REGISTER_TEXT.NAME_LABEL}
                  typeOption="text"
                  placeHolder={REGISTER_TEXT.NAME_PLACEHOLDER}
                  isInput={true}
                />
                {(nameCheckStatus === 'available' ||
                  nameCheckStatus === 'duplicate') && (
                  <div
                    className={`mx-7.5 -mt-2 mb-4 flex items-center gap-2 text-[14px] ${
                      nameCheckStatus === 'available'
                        ? 'text-[#22A06B]'
                        : 'text-[#E22222]'
                    }`}
                  >
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[12px] font-bold ${
                        nameCheckStatus === 'available'
                          ? 'bg-[#E8F7F0]'
                          : 'bg-[#FDECEC]'
                      }`}
                    >
                      {nameCheckStatus === 'available' ? '✓' : '!'}
                    </span>
                    <span className="font-medium">
                      {nameCheckStatus === 'available'
                        ? '사용할 수 있는 닉네임이에요'
                        : NICKNAME_DUPLICATE_MESSAGE}
                    </span>
                  </div>
                )}
                <InputField
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  fieldName={REGISTER_TEXT.EMAIL_LABEL}
                  typeOption="email"
                  placeHolder={REGISTER_TEXT.EMAIL_PLACEHOLDER}
                  isInput={true}
                />
                <label className="mx-7.5 mb-1 block text-[14px] font-medium text-[#989898] max-[640px]:text-[12px]">
                  학과
                </label>
                <div className="mx-7.5 mb-5 grid grid-cols-1 gap-3 max-[640px]:gap-1.5 sm:grid-cols-2">
                  <div className="relative">
                    <select
                      value={college}
                      onChange={(e) => {
                        setCollege(e.target.value);
                        setDepartment('');
                      }}
                      className="h-13 w-full min-w-0 appearance-none rounded-xl bg-[#F6F8FA] px-5 pr-10 text-[15px] text-[#2C2C2C] transition-all duration-150 outline-none active:scale-[0.99] max-[640px]:h-12 max-[640px]:py-2 max-[640px]:pr-8 max-[640px]:pl-3 max-[640px]:text-[13px]"
                    >
                      <option value="">단과대 선택</option>
                      {colleges.map((college) => (
                        <option key={college.id} value={college.id}>
                          {college.name}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[#989898]"
                    />
                  </div>

                  <div className="relative">
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      disabled={!college}
                      className="h-13 w-full min-w-0 appearance-none rounded-xl bg-[#F6F8FA] px-5 pr-10 text-[15px] text-[#2C2C2C] transition-all duration-150 outline-none active:scale-[0.99] disabled:text-[#B0B8C1] max-[640px]:h-12 max-[640px]:py-2 max-[640px]:pr-8 max-[640px]:pl-3 max-[640px]:text-[13px]"
                    >
                      <option value="">학과 선택</option>
                      {currentCollege?.departments.map((department) => (
                        <option key={department.value} value={department.value}>
                          {department.name}
                          {department.note ? ` ${department.note}` : ''}
                        </option>
                      ))}
                    </select>

                    <ChevronDown
                      size={18}
                      className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[#989898]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isRegistering}
                  className="group mx-auto mb-7 w-[25%] cursor-pointer rounded-xl bg-[#5E92F0] px-5 py-2.5 text-[16px] font-semibold text-white transition-all duration-150 hover:bg-[#5C86EB] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#B0B8C1]"
                >
                  <span className="inline-flex items-center justify-center">
                    {REGISTER_TEXT.REGISTER_BUTTON}
                    {isRegistering ? (
                      <Loader2 className="ml-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <span className="ml-0 inline-flex w-0 items-center justify-center overflow-hidden opacity-0 transition-all duration-200 group-hover:ml-1.5 group-hover:w-4 group-hover:opacity-100">
                        <ChevronRight
                          size={20}
                          className="-mr-2 shrink-0"
                          strokeWidth={2.5}
                        />
                      </span>
                    )}
                  </span>
                </button>
              </>
            )}
          </form>
        </Card>
      </section>
      <PolicyModal type={openedPolicy} onClose={() => setOpenedPolicy(null)} />
    </main>
  );
}
function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <span
      className={`flex size-5 shrink-0 items-center justify-center rounded-full border transition-all ${
        checked
          ? 'border-[#5E92F0] bg-[#5E92F0] text-white'
          : 'border-[#C8CED6] bg-white text-transparent'
      }`}
    >
      <Check size={13} strokeWidth={3} />
    </span>
  );
}
function PolicyButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center justify-between px-5 py-3.5 text-left text-[14px] text-[#6B7684] transition-colors hover:bg-[#F3F5F7] hover:text-[#2C2C2C]"
    >
      <span>{label}</span>

      <div className="flex items-center gap-1 text-[12px] text-[#989898]">
        <span>보기</span>
        <ChevronRight size={17} />
      </div>
    </button>
  );
}
