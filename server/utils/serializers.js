/**
 * Serializers mapping Supabase snake_case rows to the camelCase + _id shape
 * expected by the React client.
 */

const mergeProfileColumns = (row) => {
  const base = {
    avatar: '',
    skills: [],
    ...(row.profile || {}),
  };
  if (row.first_name && !base.firstName) base.firstName = row.first_name;
  if (row.last_name && !base.lastName) base.lastName = row.last_name;
  if (row.phone && !base.phone) base.phone = row.phone;
  if (row.graduation_year && !base.graduationYear) base.graduationYear = row.graduation_year;
  if (row.department && !base.school) base.school = row.department;
  if (row.department && !base.department) base.department = row.department;
  if (row.branch && !base.branch) base.branch = row.branch;
  if (row.student_id && !base.studentId) base.studentId = row.student_id;
  if (row.current_company && !base.currentCompany) base.currentCompany = row.current_company;
  if (row.current_position && !base.jobTitle) base.jobTitle = row.current_position;
  if (row.location && !base.location) base.location = row.location;
  if (Array.isArray(row.skills) && row.skills.length && (!base.skills || !base.skills.length)) {
    base.skills = row.skills;
  }
  if (row.linkedin_url && !base.linkedin) base.linkedin = row.linkedin_url;
  if (row.portfolio_url && !base.github) base.github = row.portfolio_url;
  if (row.bio && !base.bio) base.bio = row.bio;
  return base;
};

const serializeUser = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    firebaseUid: row.firebase_uid || null,
    name: row.name,
    email: row.email,
    role: row.role,
    profile: mergeProfileColumns(row),
    isVerified: Boolean(row.is_verified),
    isActive: row.is_active !== false,
    lastLogin: row.last_login,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const serializeUserSummary = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    profile: mergeProfileColumns(row),
  };
};

const serializeJob = (row) => {
  if (!row) return null;
  const applications = Array.isArray(row.job_applications)
    ? row.job_applications.map((app) => ({
        _id: app.id,
        user: app.user ? serializeUserSummary(app.user) : app.user_id,
        appliedAt: app.applied_at,
        status: app.status,
      }))
    : [];

  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    company: row.company,
    location: row.location,
    type: row.type,
    experience: row.experience,
    salary: row.salary || {},
    description: row.description,
    requirements: row.requirements || [],
    responsibilities: row.responsibilities || [],
    skills: row.skills || [],
    applicationDeadline: row.application_deadline,
    applicationLink: row.application_link,
    postedBy: row.posted_by_user ? serializeUserSummary(row.posted_by_user) : row.posted_by,
    isActive: row.is_active !== false,
    applications,
    views: row.views || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const serializeMOU = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    description: row.description,
    partnerOrganization: row.partner_organization,
    startDate: row.start_date,
    endDate: row.end_date,
    documentUrl: row.document_url,
    category: row.category,
    status: row.status,
    contactPerson: row.contact_person || {},
    benefits: row.benefits || [],
    objectives: row.objectives || [],
    addedBy: row.added_by_user ? serializeUserSummary(row.added_by_user) : row.added_by,
    isActive: row.is_active !== false,
    views: row.views || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const serializeEvent = (row) => {
  if (!row) return null;
  const attendees = Array.isArray(row.event_attendees)
    ? row.event_attendees.map((att) => ({
        _id: att.id,
        user: att.user ? serializeUserSummary(att.user) : att.user_id,
        registeredAt: att.registered_at,
        attended: Boolean(att.attended),
      }))
    : [];

  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    description: row.description,
    date: row.date,
    time: row.time,
    duration: row.duration,
    location: row.location,
    type: row.type,
    mode: row.mode,
    maxParticipants: row.max_participants,
    currentParticipants: row.current_participants || 0,
    registrationDeadline: row.registration_deadline,
    registrationLink: row.registration_link,
    agenda: row.agenda || [],
    speakers: row.speakers || [],
    report: row.report,
    targetAudience: row.target_audience || ['all'],
    organizedBy: row.organized_by_user ? serializeUserSummary(row.organized_by_user) : row.organized_by,
    isActive: row.is_active !== false,
    isCompleted: Boolean(row.is_completed),
    attendees,
    images: row.images || [],
    tags: row.tags || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const serializeNotice = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    content: row.content,
    category: row.category,
    priority: row.priority,
    targetAudience: row.target_audience || ['all'],
    author: row.author_user ? serializeUserSummary(row.author_user) : row.author_id,
    attachments: row.attachments || [],
    publishDate: row.publish_date,
    expiryDate: row.expiry_date,
    isActive: row.is_active !== false,
    isPinned: Boolean(row.is_pinned),
    views: row.views || 0,
    tags: row.tags || [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const serializeMessage = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    sender: row.sender_user ? serializeUserSummary(row.sender_user) : row.sender_id,
    recipient: row.recipient_user ? serializeUserSummary(row.recipient_user) : row.recipient_id,
    subject: row.subject,
    content: row.content,
    isRead: Boolean(row.is_read),
    readAt: row.read_at,
    replyTo: row.reply_to_message
      ? {
          _id: row.reply_to_message.id,
          subject: row.reply_to_message.subject,
          content: row.reply_to_message.content,
          sender: row.reply_to_message.sender_id,
          recipient: row.reply_to_message.recipient_id,
        }
      : row.reply_to,
    attachments: row.attachments || [],
    priority: row.priority || 'medium',
    isDeleted: Boolean(row.is_deleted),
    deletedAt: row.deleted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const serializeNotification = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    message: row.message,
    type: row.type,
    recipient: row.recipient_user ? serializeUserSummary(row.recipient_user) : row.recipient_id,
    sender: row.sender_user ? serializeUserSummary(row.sender_user) : row.sender_id,
    relatedEntity: row.related_entity,
    relatedEntityId: row.related_entity_id,
    isRead: Boolean(row.is_read),
    readAt: row.read_at,
    priority: row.priority || 'medium',
    actionUrl: row.action_url,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

module.exports = {
  serializeUser,
  serializeUserSummary,
  serializeJob,
  serializeMOU,
  serializeEvent,
  serializeNotice,
  serializeMessage,
  serializeNotification,
};
