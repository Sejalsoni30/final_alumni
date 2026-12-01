import React from 'react';
import { Shield } from 'lucide-react';
import RoleLoginView from '../../components/RoleLoginView';

const AdminLogin = () => (
  <RoleLoginView
    role="admin"
    title="Admin Login"
    subtitle="Sign in to access admin dashboard"
    emailLabel="Admin Email"
    passwordLabel="Admin Password"
    emailPlaceholder="Enter admin email address"
    passwordPlaceholder="Enter admin password"
    icon={Shield}
    accent={{
      topBar: 'from-violet-500 via-purple-500 to-fuchsia-400',
      iconWrap: 'bg-violet-50 text-violet-700 ring-violet-200',
      submit: 'bg-gradient-to-r from-violet-600 to-purple-600 shadow-violet-600/25 hover:from-violet-700 hover:to-purple-700 focus-visible:ring-violet-500',
      link: 'text-violet-700',
      check: 'text-violet-600',
    }}
    showRegisterPrompt={false}
    adminNote="Security Notice: Admin access is restricted to authorized personnel only. All admin activities are logged and monitored."
    featuresTitle="Admin Dashboard Features"
    features={[
      'Manage students, alumni, and admin accounts',
      'Oversee job postings and applications',
      'Create and manage university MOUs',
      'Post events and notices for all users',
      'View analytics and system reports',
    ]}
  />
);

export default AdminLogin;
