import React from 'react';
import { Briefcase } from 'lucide-react';
import RoleLoginView from '../../components/RoleLoginView';

const AlumniLogin = () => (
  <RoleLoginView
    role="alumni"
    title="Alumni Login"
    subtitle="Sign in to access your alumni dashboard"
    emailPlaceholder="Enter your email address"
    icon={Briefcase}
    accent={{
      topBar: 'from-emerald-500 via-teal-500 to-green-400',
      iconWrap: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
      submit: 'bg-gradient-to-r from-emerald-600 to-teal-600 shadow-emerald-600/25 hover:from-emerald-700 hover:to-teal-700 focus-visible:ring-emerald-500',
      link: 'text-emerald-700',
      check: 'text-emerald-600',
    }}
    registerLabel="Register as Alumni"
    featuresTitle="Alumni Dashboard Features"
    features={[
      'Connect with current students and fellow alumni',
      'Post job opportunities for students and alumni',
      'View university MOUs and partnership information',
      'Send and receive messages from students',
      'Participate in alumni events and networking',
    ]}
  />
);

export default AlumniLogin;
