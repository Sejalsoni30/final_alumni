/**
 * Public pre-login preview service.
 *
 * The backend intentionally requires authentication for /api/mou, /api/events,
 * and directory listings. Until public unauthenticated endpoints are exposed,
 * this single service layer supplies curated, clearly marked showcase content
 * for the pre-login landing experience so it can later be swapped to live API calls.
 */

export const HERO_COPY = {
  eyebrow: 'Sardar Patel University · Official Portal',
  headline: 'Where SPU students and alumni build lasting careers together.',
  subtitle:
    'One unified portal for mentorship, verified campus placements, industry MOUs, university events, and direct 1-on-1 conversations.',
};

export const ROLE_PREVIEWS = {
  student: {
    id: 'student',
    label: 'Student',
    badge: 'Current Learners',
    loginPath: '/login/student',
    ctaLabel: 'Student Login',
    summary:
      'Discover mentors from your department, apply to alumni-referred roles, and stay aligned with campus notices.',
    capabilities: [
      'Filter verified alumni by batch, branch, company, location, and skills',
      'Bookmark mentors, request guidance, and open direct 1-on-1 chat threads',
      'Track applications across Applied, Shortlisted, and Selected stages',
      'Explore active university MOUs, RSVP to seminars, and read official notices',
    ],
    previewMetric: { label: 'Recommended Mentors', value: '18 matches' },
    previewItems: [
      { title: 'Priya Patel · ’18 CE', meta: 'Senior SWE · Bengaluru', tag: 'Mentor' },
      { title: 'Backend Intern · TCS Digital', meta: 'Alumni Referral · Closes in 5d', tag: 'Shortlisted' },
      { title: 'Cloud Architecture Seminar', meta: 'Auditorium B · Thu 11:00 AM', tag: 'RSVP Open' },
    ],
  },
  alumni: {
    id: 'alumni',
    label: 'Alumni',
    badge: 'Graduates & Mentors',
    loginPath: '/login/alumni',
    ctaLabel: 'Alumni Login',
    summary:
      'Give back through structured mentorship, share curated job openings, and reconnect with fellow SPU graduates.',
    capabilities: [
      'Post, edit, and close full-time roles or internships directly for students',
      'Review applicant interest and guide candidates cleanly from one hub',
      'Accept or decline mentorship requests and continue 1-on-1 threaded chats',
      'Stay updated on university MOUs, department summits, and alumni reunions',
    ],
    previewMetric: { label: 'Mentorship Inbox', value: '3 pending' },
    previewItems: [
      { title: 'Aarav Shah · Final Year IT', meta: 'Requested resume & system design review', tag: 'Request' },
      { title: 'Product Analyst Opening', meta: '12 applicants · Active posting', tag: 'Hiring' },
      { title: 'Annual SPU Alumni Meet', meta: 'Vallabh Vidyanagar · Saturday', tag: 'Going' },
    ],
  },
  admin: {
    id: 'admin',
    label: 'Admin',
    badge: 'University Staff',
    loginPath: '/login/admin',
    ctaLabel: 'Admin Login',
    summary:
      'Maintain trust across the network with verification controls, MOU publishing, event scheduling, and analytics.',
    capabilities: [
      'Verify new registrations, manage roles, and audit account status cleanly',
      'Approve and moderate job listings posted across all departments',
      'Publish official university notices, academic MOUs, and campus events',
      'Monitor platform adoption, active placements, and engagement trends',
    ],
    previewMetric: { label: 'Pending Verifications', value: '6 accounts' },
    previewItems: [
      { title: 'Batch ’2020 Verification Queue', meta: 'Department of Computer Engineering', tag: 'Review' },
      { title: 'MoU · ISRO SAC Research Cell', meta: 'Active through 2027', tag: 'Published' },
      { title: 'Placement Drive Notice #42', meta: 'Sent to 1,240 students', tag: 'Notice' },
    ],
  },
};

export const CORE_PILLARS = [
  {
    key: 'roles',
    title: 'Three Dedicated Workspaces',
    description:
      'Tailored experiences for Students, Alumni, and University Staff backed by role-based access guards.',
  },
  {
    key: 'jobs-mous',
    title: 'Jobs & Industry MOUs',
    description:
      'Verified campus referrals paired with active university Memoranda of Understanding for research and training.',
  },
  {
    key: 'events-notices',
    title: 'Events & Official Notices',
    description:
      'One chronological stream for seminars, department workshops, reunions, and placement circulars.',
  },
  {
    key: 'chat',
    title: '1-on-1 Mentorship Chat',
    description:
      'Accept mentorship connections first, then collaborate in direct, clutter-free conversations.',
  },
];

export const FEATURED_MOUS = [
  {
    id: 'mock-mou-1',
    organization: 'Larsen & Toubro Technology Services',
    focus: 'Embedded Systems & Industrial IoT Lab',
    validity: 'Active · 2024 – 2027',
    benefit: 'Semester internships, capstone co-mentoring, and faculty workshops.',
  },
  {
    id: 'mock-mou-2',
    organization: 'eInfochips (An Arrow Company)',
    focus: 'VLSI Design & Verification Track',
    validity: 'Active · 2025 – 2028',
    benefit: 'Structured technical bootcamps and pre-placement interviews for final-year students.',
  },
  {
    id: 'mock-mou-3',
    organization: 'Gujarat Biotechnology Research Centre',
    focus: 'Applied Biosciences & Genomics',
    validity: 'Active · 2024 – 2026',
    benefit: 'Joint research fellowships and shared instrumentation access for PG scholars.',
  },
];

export const UPCOMING_EVENTS_PREVIEW = [
  {
    id: 'mock-evt-1',
    title: 'Alumni Career Roundtable: Transitioning from Campus to Product Teams',
    date: '14 Dec · 11:00 AM IST',
    mode: 'Hybrid · SPU Auditorium & Stream',
    category: 'Seminar',
  },
  {
    id: 'mock-evt-2',
    title: 'Vallabh Vidyanagar Winter Alumni Reunion & Department Open House',
    date: '22 Dec · 04:00 PM IST',
    mode: 'Main Campus Lawns',
    category: 'Reunion',
  },
  {
    id: 'mock-evt-3',
    title: 'Technical Portfolio & Open-Source Review Clinic',
    date: '09 Jan · 06:30 PM IST',
    mode: 'Live Webinar',
    category: 'Webinar',
  },
];

export const MENTORSHIP_STORIES = [
  {
    id: 'story-1',
    quote:
      'Two mock interviews with an ’17 alumnus completely changed how I structured system design answers and helped me land my first backend role.',
    student: 'Neha Desai',
    studentMeta: 'B.Tech CE, Class of 2025',
    mentor: 'Mentored by Karan Mehta (’17) · Staff Engineer',
  },
  {
    id: 'story-2',
    quote:
      'Reviewing final-year portfolios over 1-on-1 chat takes twenty minutes a week and lets us hire graduates who already understand production standards.',
    student: 'Rohan Joshi',
    studentMeta: 'Alumnus, Class of 2016',
    mentor: 'Engineering Lead & SPU Recruiting Partner',
  },
  {
    id: 'story-3',
    quote:
      'Having MOUs, department notices, and alumni referrals under a single portal cut student coordination time in half during placement season.',
    student: 'Dr. Kavita Trivedi',
    studentMeta: 'Faculty Coordinator',
    mentor: 'SPU Training & Placement Cell',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create your verified account',
    description:
      'Register as a Student or Alumni with your batch year, department, skills, and career links.',
  },
  {
    step: '02',
    title: 'Discover mentors, roles, and MOUs',
    description:
      'Filter the directory by domain, explore alumni-referred openings, or RSVP to upcoming campus events.',
  },
  {
    step: '03',
    title: 'Connect in 1-on-1 conversations',
    description:
      'Send focused mentorship requests, share guidance, and track opportunities from one calm workspace.',
  },
];

export const FAQ_ITEMS = [
  {
    id: 'faq-register',
    question: 'Who can register on SPU Alumni Connect?',
    answer:
      'Current Sardar Patel University students and SPU graduates can register directly via New Member Registration. Administrator accounts are provisioned and managed by university staff.',
  },
  {
    id: 'faq-verify',
    question: 'How does profile verification work?',
    answer:
      'Your academic batch, department, and optional student ID or LinkedIn URL are stored in your profile so administrators can verify authenticity and build trust across mentorship and job postings.',
  },
  {
    id: 'faq-jobs',
    question: 'Can alumni post internships and full-time jobs for students?',
    answer:
      'Yes. Verified alumni have full access to publish, edit, and close job or internship listings, view interested applicants, and share external or campus application instructions.',
  },
  {
    id: 'faq-chat',
    question: 'How do 1-on-1 mentorship chats start?',
    answer:
      'Students browse the Alumni Directory and send a mentorship connection request with a short note. Once the alumnus accepts the request, direct 1-on-1 messaging unlocks immediately.',
  },
  {
    id: 'faq-password',
    question: 'What if I forget my login password?',
    answer:
      'Select Forgot password on any login screen and enter your registered email address to receive a Firebase password reset link.',
  },
  {
    id: 'faq-mous',
    question: 'Where can I view active university MOUs and circulars?',
    answer:
      'Once signed in, navigate to MOUs or Notices from the left sidebar (or press Ctrl+K / Cmd+K anywhere) to search active partnerships and official circulars.',
  },
];

export const publicPreviewService = {
  getLandingData() {
    return {
      hero: HERO_COPY,
      roles: ROLE_PREVIEWS,
      pillars: CORE_PILLARS,
      mous: FEATURED_MOUS,
      events: UPCOMING_EVENTS_PREVIEW,
      stories: MENTORSHIP_STORIES,
      steps: HOW_IT_WORKS_STEPS,
      faqs: FAQ_ITEMS,
    };
  },
};

export default publicPreviewService;
