import React from 'react';
import { Users } from 'lucide-react';
import RoleLoginView from '../../components/RoleLoginView';

const StudentLogin = () => (
  <RoleLoginView
    role="student"
    title="Student Login"
    subtitle="Sign in to access your student dashboard"
    emailPlaceholder="Enter your email address"
    icon={Users}
    accent={{
      topBar: 'from-blue-500 via-indigo-500 to-cyan-400',
      iconWrap: 'bg-blue-50 text-blue-700 ring-blue-200',
      submit: 'bg-gradient-to-r from-blue-600 to-indigo-600 shadow-blue-600/25 hover:from-blue-700 hover:to-indigo-700 focus-visible:ring-blue-500',
      link: 'text-blue-600',
      check: 'text-blue-600',
    }}
    registerLabel="Register as Student"
    featuresTitle="Student Dashboard Features"
    features={[
      'Browse alumni directory and connect with professionals',
      'View and apply for job opportunities posted by alumni',
      'Access university MOUs and partnership information',
      'Receive notifications about events and opportunities',
      'Message alumni for career guidance and networking',
    ]}
  />
);

export default StudentLogin;
