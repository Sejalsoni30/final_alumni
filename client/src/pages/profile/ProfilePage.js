import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Camera, Edit2, Save, X } from 'lucide-react';
import { useAuth, resolveAssetUrl } from '../../contexts/AuthContext';
import { Avatar, Badge, Button, Card, Input, TagInput, Textarea } from '../../components/ui';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [skills, setSkills] = useState([]);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (!user) return;
    reset({
      name: user.name || '',
      email: user.email || '',
      phone: user.profile?.phone || '',
      bio: user.profile?.bio || '',
      location: user.profile?.location || '',
      linkedin: user.profile?.linkedin || '',
      github: user.profile?.github || '',
      graduationYear: user.profile?.graduationYear || '',
      branch: user.profile?.branch || '',
      school: user.profile?.school || '',
      currentCompany: user.profile?.currentCompany || '',
      jobTitle: user.profile?.jobTitle || '',
    });
    setSkills(user.profile?.skills || []);
    setAvatarPreview(resolveAssetUrl(user.profile?.avatar));
    setAvatarFile(null);
  }, [user, reset]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setAvatarPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name || '');
      formData.append('phone', data.phone || '');
      formData.append('bio', data.bio || '');
      formData.append('location', data.location || '');
      formData.append('linkedin', data.linkedin || '');
      formData.append('github', data.github || '');
      formData.append('graduationYear', data.graduationYear || '');
      formData.append('branch', data.branch || '');
      formData.append('school', data.school || '');
      formData.append('currentCompany', data.currentCompany || '');
      formData.append('jobTitle', data.jobTitle || '');
      formData.append('skills', skills.join(', '));
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const ok = await updateProfile(formData);
      if (ok) setEditing(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Account
          </p>
          <h1 className="mt-1 page-title">My Profile</h1>
          <p className="page-description">
            Manage your academic record, skills, and links shared across the SPU community.
          </p>
        </div>

        {!editing ? (
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Edit2 className="h-3.5 w-3.5" />}
            onClick={() => setEditing(true)}
          >
            Edit Profile
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<X className="h-3.5 w-3.5" />}
            onClick={() => setEditing(false)}
          >
            Cancel
          </Button>
        )}
      </div>

      <Card padding="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Avatar + Summary */}
          <div className="flex flex-col gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6 sm:flex-row sm:items-center">
            <div className="relative inline-block w-fit">
              <Avatar src={avatarPreview} name={user?.name} size="xl" />
              {editing && (
                <label
                  htmlFor="avatar-upload"
                  className="absolute -bottom-1 -right-1 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 shadow-subtle hover:bg-zinc-50"
                  title="Upload new photo"
                >
                  <Camera className="h-4 w-4" strokeWidth={1.75} />
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAvatarChange}
                  />
                </label>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {user?.name}
                </h2>
                <Badge variant="neutral" className="capitalize">
                  {user?.role}
                </Badge>
              </div>
              <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                {user?.profile?.branch || 'Sardar Patel University'}
                {user?.profile?.graduationYear ? ` · Class of ${user.profile.graduationYear}` : ''}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              disabled={!editing}
              error={errors.name?.message}
              {...register('name', { required: 'Full name is required' })}
            />
            <Input label="Phone number" disabled={!editing} {...register('phone')} />
            <Input label="Location" disabled={!editing} placeholder="City, Country" {...register('location')} />
            <Input label="Batch / Graduation year" type="number" disabled={!editing} {...register('graduationYear')} />
            <Input label="School / Department" disabled={!editing} {...register('school')} />
            <Input label="Branch / Degree" disabled={!editing} {...register('branch')} />
            <Input label="LinkedIn URL" type="url" disabled={!editing} {...register('linkedin')} />
            <Input label="Portfolio / GitHub URL" type="url" disabled={!editing} {...register('github')} />
            {user?.role === 'alumni' && (
              <>
                <Input label="Current company" disabled={!editing} {...register('currentCompany')} />
                <Input label="Current title" disabled={!editing} {...register('jobTitle')} />
              </>
            )}
          </div>

          <div>
            {editing ? (
              <TagInput
                label="Skills"
                tags={skills}
                onChange={setSkills}
                placeholder="Add a skill and press Enter"
              />
            ) : (
              <div>
                <p className="mb-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Skills
                </p>
                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s) => (
                      <Badge key={s} variant="neutral">
                        {s}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400">No skills added yet.</p>
                )}
              </div>
            )}
          </div>

          <Textarea
            label="Bio"
            rows={3}
            disabled={!editing}
            placeholder="Share your background, goals, or mentorship focus..."
            {...register('bio')}
          />

          {editing && (
            <div className="flex justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-5">
              <Button type="button" variant="secondary" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                leftIcon={<Save className="h-3.5 w-3.5" />}
              >
                Save profile
              </Button>
            </div>
          )}
        </form>
      </Card>
    </div>
  );
};

export default ProfilePage;
