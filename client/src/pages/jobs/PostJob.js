import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ArrowLeft, Save } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Card, Input, Select, TagInput, Textarea } from '../../components/ui';

const PostJob = () => {
  const navigate = useNavigate();
  const { api } = useAuth();
  const [loading, setLoading] = useState(false);
  const [skills, setSkills] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      type: 'full-time',
      experience: 'entry-level',
      'salary.currency': 'INR',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        skills: skills.join(', '),
      };
      await api.post('/jobs', payload);
      toast.success('Job posting published');
      navigate('/jobs/my-posted');
    } catch (error) {
      console.error('Failed to post job:', error);
      toast.error(error.response?.data?.message || 'Failed to publish job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/jobs')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          Back to Jobs
        </button>
        <h1 className="mt-2 page-title">Post Opportunity</h1>
        <p className="page-description">
          Share a job opening or internship with SPU students and graduates.
        </p>
      </div>

      <Card padding="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Job title"
              required
              placeholder="e.g. Backend Software Engineer"
              error={errors.title?.message}
              {...register('title', { required: 'Job title is required' })}
            />
            <Input
              label="Company"
              required
              placeholder="e.g. TCS / Razorpay"
              error={errors.company?.message}
              {...register('company', { required: 'Company name is required' })}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Location"
              required
              placeholder="e.g. Ahmedabad, India / Hybrid"
              error={errors.location?.message}
              {...register('location', { required: 'Location is required' })}
            />
            <Select
              label="Employment type"
              required
              error={errors.type?.message}
              {...register('type', { required: 'Job type is required' })}
            >
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="internship">Internship</option>
              <option value="contract">Contract</option>
              <option value="remote">Remote</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Experience level"
              required
              error={errors.experience?.message}
              {...register('experience', { required: 'Experience level is required' })}
            >
              <option value="entry-level">Entry level</option>
              <option value="mid-level">Mid level</option>
              <option value="senior-level">Senior level</option>
              <option value="executive">Executive</option>
            </Select>
            <Input
              label="Application deadline"
              type="date"
              required
              error={errors.applicationDeadline?.message}
              {...register('applicationDeadline', { required: 'Deadline is required' })}
            />
          </div>

          <Input
            label="External application link"
            type="url"
            required
            placeholder="https://company.com/careers/role"
            error={errors.applicationLink?.message}
            {...register('applicationLink', { required: 'Application link is required' })}
          />

          <Textarea
            label="Role description"
            required
            rows={5}
            placeholder="Outline role scope, team context, and expectations..."
            error={errors.description?.message}
            {...register('description', { required: 'Job description is required' })}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Textarea
              label="Requirements (one per line)"
              rows={4}
              placeholder="B.Tech / MCA in CS or IT&#10;Strong problem solving skills"
              {...register('requirements')}
            />
            <Textarea
              label="Responsibilities (one per line)"
              rows={4}
              placeholder="Build and ship production APIs&#10;Participate in code reviews"
              {...register('responsibilities')}
            />
          </div>

          <TagInput
            label="Required skills"
            tags={skills}
            onChange={setSkills}
            placeholder="Type a skill (e.g. Node.js, SQL) and press Enter"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input label="Min salary (optional)" type="number" placeholder="500000" {...register('salary.min')} />
            <Input label="Max salary (optional)" type="number" placeholder="900000" {...register('salary.max')} />
            <Select label="Currency" {...register('salary.currency')}>
              <option value="INR">INR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </Select>
          </div>

          <div className="flex justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-5">
            <Button type="button" variant="secondary" onClick={() => navigate('/jobs')}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              leftIcon={<Save className="h-3.5 w-3.5" />}
            >
              Publish Job
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default PostJob;
