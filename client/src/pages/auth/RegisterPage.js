import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AuthShell from '../../components/AuthShell';
import { Button, Card, Input, Modal, Tabs, TagInput, Textarea } from '../../components/ui';

const ROLE_OPTIONS = [
  { value: 'student', label: 'Student' },
  { value: 'alumni', label: 'Alumni' },
];

const STEPS = [
  { number: 1, title: 'Account' },
  { number: 2, title: 'Academics' },
  { number: 3, title: 'Profile & Skills' },
];

/**
 * Multi-step member onboarding registration matching the minimalist UI system.
 * Registers Firebase + backend user via AuthContext.register and immediately
 * persists optional onboarding profile metadata via AuthContext.updateProfile.
 */
const RegisterPage = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialRole = searchParams.get('role') === 'alumni' ? 'alumni' : 'student';
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [step, setStep] = useState(1);
  const [skills, setSkills] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [policyModal, setPolicyModal] = useState(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    shouldUnregister: false,
    defaultValues: {
      role: initialRole,
      graduationYear: selectedRole === 'student' ? '2026' : '2020',
    },
  });

  const passwordValue = watch('password');

  const handleNextStep = async () => {
    const fieldsByStep = {
      1: ['firstName', 'lastName', 'email', 'password', 'confirmPassword'],
      2:
        selectedRole === 'student'
          ? ['graduationYear', 'department', 'degree']
          : ['graduationYear', 'department', 'degree', 'currentCompany', 'currentPosition'],
    };
    const valid = await trigger(fieldsByStep[step] || []);
    if (valid) {
      setStep((prev) => Math.min(3, prev + 1));
    }
  };

  const onSubmit = async (formData) => {
    setIsSubmitting(true);
    const firstName = formData.firstName?.trim() || '';
    const lastName = formData.lastName?.trim() || '';
    const fullName = [firstName, lastName].filter(Boolean).join(' ');
    const department = formData.department?.trim() || undefined;
    const degree = formData.degree?.trim() || undefined;
    const currentPosition =
      selectedRole === 'alumni' ? formData.currentPosition?.trim() || undefined : undefined;
    const portfolioUrl = formData.portfolio?.trim() || undefined;

    const payload = {
      name: fullName,
      firstName: firstName || undefined,
      lastName: lastName || undefined,
      email: formData.email?.trim(),
      password: formData.password,
      role: selectedRole,
      phone: formData.phone?.trim() || undefined,
      graduationYear: formData.graduationYear ? Number(formData.graduationYear) : undefined,
      department,
      school: department,
      degree,
      branch: degree,
      studentId: selectedRole === 'student' ? formData.studentId?.trim() || undefined : undefined,
      currentCompany:
        selectedRole === 'alumni' ? formData.currentCompany?.trim() || undefined : undefined,
      currentPosition,
      jobTitle: currentPosition,
      location: formData.location?.trim() || undefined,
      skills,
      linkedin: formData.linkedin?.trim() || undefined,
      portfolio: portfolioUrl,
      github: portfolioUrl,
      bio: formData.bio?.trim() || undefined,
    };

    const ok = await registerUser(payload);
    if (ok) {
      navigate('/dashboard');
    }
    setIsSubmitting(false);
  };

  return (
    <AuthShell maxWidthClass="max-w-xl">
      <Card padding="p-6 sm:p-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            New Member Registration
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-medium tracking-tight text-zinc-900 dark:text-zinc-100">
            Create your SPU portal account
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Complete the steps below to join students and alumni across Sardar Patel University.
          </p>
        </div>

        {/* Step Progress Indicator */}
        <div className="mt-6 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div className="grid grid-cols-3 gap-2">
            {STEPS.map((item) => {
              const isCompleted = step > item.number;
              const isCurrent = step === item.number;
              return (
                <div key={item.number} className="space-y-1.5">
                  <div
                    className={`h-1 w-full rounded-full transition-colors ${
                      isCompleted || isCurrent
                        ? 'bg-accent-600 dark:bg-accent-500'
                        : 'bg-zinc-200 dark:bg-zinc-800'
                    }`}
                  />
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold ${
                        isCompleted
                          ? 'bg-accent-600 text-white'
                          : isCurrent
                          ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                      }`}
                    >
                      {isCompleted ? <Check className="h-2.5 w-2.5" strokeWidth={2.5} /> : item.number}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        isCurrent || isCompleted
                          ? 'text-zinc-900 dark:text-zinc-100'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Step 1: Account & Role */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Registering as
                </span>
                <Tabs
                  items={ROLE_OPTIONS}
                  value={selectedRole}
                  onChange={setSelectedRole}
                  variant="segmented"
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="reg-firstName"
                  label="First name"
                  required
                  placeholder="Aarav"
                  error={errors.firstName?.message}
                  {...register('firstName', {
                    required: 'First name is required',
                    minLength: { value: 2, message: 'At least 2 characters' },
                  })}
                />
                <Input
                  id="reg-lastName"
                  label="Last name"
                  required
                  placeholder="Patel"
                  error={errors.lastName?.message}
                  {...register('lastName', {
                    required: 'Last name is required',
                    minLength: { value: 2, message: 'At least 2 characters' },
                  })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="reg-email"
                  type="email"
                  label="Email address"
                  required
                  placeholder="Enter your email address"
                  error={errors.email?.message}
                  {...register('email', {
                    required: 'Email address is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Enter a valid email address',
                    },
                  })}
                />
                <Input
                  id="reg-phone"
                  type="tel"
                  label="Phone (optional)"
                  placeholder="+91 98765 43210"
                  error={errors.phone?.message}
                  {...register('phone')}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Minimum 6 characters"
                      className={`input pr-10 ${errors.password ? 'input-error' : ''}`}
                      {...register('password', {
                        required: 'Password is required',
                        minLength: {
                          value: 6,
                          message: 'Minimum 6 characters required',
                        },
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                      ) : (
                        <Eye className="h-4 w-4" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reg-confirmPassword"
                    className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                  >
                    Confirm password <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="reg-confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Re-enter password"
                      className={`input pr-10 ${errors.confirmPassword ? 'input-error' : ''}`}
                      {...register('confirmPassword', {
                        required: 'Confirm your password',
                        validate: (val) =>
                          val === passwordValue || 'Passwords do not match',
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                      ) : (
                        <Eye className="h-4 w-4" strokeWidth={1.75} />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Academic & Career Profile */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="reg-graduationYear"
                  type="number"
                  label={selectedRole === 'student' ? 'Expected graduation year' : 'Batch / graduation year'}
                  required
                  placeholder="2025"
                  error={errors.graduationYear?.message}
                  {...register('graduationYear', {
                    required: 'Batch year is required',
                    min: { value: 1960, message: 'Enter year >= 1960' },
                    max: { value: 2035, message: 'Enter year <= 2035' },
                  })}
                />
                <Input
                  id="reg-department"
                  label="School / Department"
                  required
                  placeholder="Computer Science & Engineering"
                  error={errors.department?.message}
                  {...register('department', {
                    required: 'Department is required',
                  })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="reg-degree"
                  label="Branch / Degree"
                  required
                  placeholder="B.Tech / M.Sc / MCA"
                  error={errors.degree?.message}
                  {...register('degree', {
                    required: 'Degree or branch is required',
                  })}
                />
                {selectedRole === 'student' ? (
                  <Input
                    id="reg-studentId"
                    label="University ID / Enrollment (optional)"
                    placeholder="SPU-2023-0412"
                    {...register('studentId')}
                  />
                ) : (
                  <Input
                    id="reg-location"
                    label="Current city / location"
                    placeholder="Bengaluru, India"
                    {...register('location')}
                  />
                )}
              </div>

              {selectedRole === 'alumni' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    id="reg-currentCompany"
                    label="Current company / organization"
                    required
                    placeholder="Infosys / TCS / Independent"
                    error={errors.currentCompany?.message}
                    {...register('currentCompany', {
                      required: 'Current organization is required for alumni',
                    })}
                  />
                  <Input
                    id="reg-currentPosition"
                    label="Current role / title"
                    required
                    placeholder="Senior Software Engineer"
                    error={errors.currentPosition?.message}
                    {...register('currentPosition', {
                      required: 'Current title is required for alumni',
                    })}
                  />
                </div>
              )}
            </div>
          )}

          {/* Step 3: Skills, Links, Terms */}
          {step === 3 && (
            <div className="space-y-4">
              <TagInput
                label="Skills & interests"
                tags={skills}
                onChange={setSkills}
                placeholder="Type a skill (e.g. React, Python, VLSI) and press Enter"
                hint="Add up to 12 skills so mentors or recruiters can discover your profile."
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="reg-linkedin"
                  type="url"
                  label="LinkedIn URL (optional)"
                  placeholder="https://linkedin.com/in/username"
                  {...register('linkedin')}
                />
                <Input
                  id="reg-portfolio"
                  type="url"
                  label="Portfolio or GitHub URL (optional)"
                  placeholder="https://github.com/username"
                  {...register('portfolio')}
                />
              </div>

              <Textarea
                id="reg-bio"
                label="Short bio (optional)"
                rows={3}
                placeholder={
                  selectedRole === 'student'
                    ? 'Share your academic focus and mentorship goals...'
                    : 'Share your domain expertise and how you can help students...'
                }
                {...register('bio')}
              />

              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-3.5">
                <label className="flex items-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 rounded border-zinc-300 text-accent-600 focus:ring-accent-600"
                    {...register('terms', {
                      required: 'Please accept the Terms and Privacy Policy to continue',
                    })}
                  />
                  <span>
                    I confirm my details are accurate and agree to the{' '}
                    <button
                      type="button"
                      onClick={() => setPolicyModal('terms')}
                      className="font-medium text-accent-600 dark:text-accent-500 hover:underline"
                    >
                      Terms of Use
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => setPolicyModal('privacy')}
                      className="font-medium text-accent-600 dark:text-accent-500 hover:underline"
                    >
                      Privacy Policy
                    </button>
                    .
                  </span>
                </label>
                {errors.terms && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {errors.terms.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Wizard Navigation Buttons */}
          <div className="flex items-center justify-between gap-3 border-t border-zinc-200 dark:border-zinc-800 pt-5">
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
                onClick={() => setStep((prev) => Math.max(1, prev - 1))}
              >
                Back
              </Button>
            ) : (
              <Link
                to="/login"
                className="text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                Already registered? Sign in
              </Link>
            )}

            {step < 3 ? (
              <Button
                type="button"
                variant="primary"
                rightIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                onClick={handleNextStep}
              >
                Continue
              </Button>
            ) : (
              <Button type="submit" variant="primary" loading={isSubmitting}>
                Complete Registration
              </Button>
            )}
          </div>
        </form>
      </Card>

      <Modal
        isOpen={Boolean(policyModal)}
        onClose={() => setPolicyModal(null)}
        title={policyModal === 'terms' ? 'Terms of Use' : 'Privacy Policy'}
        size="sm"
      >
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          {policyModal === 'terms'
            ? 'By registering on Sardar Patel University Alumni Connect, you agree to provide accurate academic details, maintain respectful communication with students and alumni, and use job, MOU, and mentorship resources solely for educational and career advancement.'
            : 'Your academic record, skills, and career links are shared exclusively within authenticated members of SPU Alumni Connect to support mentorship, referrals, and campus initiatives.'}
        </p>
        <div className="mt-5 flex justify-end">
          <Button variant="primary" size="sm" onClick={() => setPolicyModal(null)}>
            Close
          </Button>
        </div>
      </Modal>
    </AuthShell>
  );
};

export default RegisterPage;
