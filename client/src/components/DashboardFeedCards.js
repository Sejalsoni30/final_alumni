import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Briefcase, Calendar, BookOpen } from 'lucide-react';

export const RecentNotificationsCard = ({ notifications }) => (
  <div className="card">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">Recent Notifications</h2>
      <Link
        to="/notifications"
        className="text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
      >
        View all
      </Link>
    </div>
    <div className="space-y-2.5">
      {notifications.length > 0 ? (
        notifications.map((notification) => (
          <div
            key={notification._id}
            className="flex items-start space-x-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors"
          >
            <div
              className={`p-2 rounded-xl shrink-0 ${
                notification.type === 'job'
                  ? 'bg-green-100 dark:bg-green-900/40'
                  : notification.type === 'event'
                  ? 'bg-orange-100 dark:bg-orange-900/40'
                  : notification.type === 'notice'
                  ? 'bg-purple-100 dark:bg-purple-900/40'
                  : 'bg-blue-100 dark:bg-blue-900/40'
              }`}
            >
              {notification.type === 'job' ? (
                <Briefcase className="w-4 h-4 text-green-600 dark:text-green-300" />
              ) : notification.type === 'event' ? (
                <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-300" />
              ) : notification.type === 'notice' ? (
                <BookOpen className="w-4 h-4 text-purple-600 dark:text-purple-300" />
              ) : (
                <Bell className="w-4 h-4 text-blue-600 dark:text-blue-300" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {notification.title}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                {notification.message}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {new Date(notification.createdAt).toLocaleDateString()}
              </p>
            </div>
            {!notification.isRead && (
              <span className="mt-1.5 w-2 h-2 bg-primary-500 rounded-full shrink-0" />
            )}
          </div>
        ))
      ) : (
        <p className="text-slate-500 dark:text-slate-400 text-center py-6 text-sm">
          No recent notifications
        </p>
      )}
    </div>
  </div>
);

export const UpcomingEventsCard = ({ events }) => (
  <div className="card">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">Upcoming Events</h2>
      <Link
        to="/events"
        className="text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
      >
        View all
      </Link>
    </div>
    <div className="space-y-2.5">
      {events.length > 0 ? (
        events.map((event) => (
          <Link
            key={event._id}
            to={`/events/${event._id}`}
            className="flex items-start space-x-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/40 transition-colors group"
          >
            <div className="p-2 bg-orange-100 dark:bg-orange-900/40 rounded-xl shrink-0">
              <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-300" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400 truncate">
                {event.title}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {new Date(event.date).toLocaleDateString()} at {event.time}
              </p>
              <p className="text-xs text-slate-400 mt-1 truncate">
                {event.location} · {event.mode}
              </p>
            </div>
            <span
              className={`badge shrink-0 ${
                event.type === 'seminar'
                  ? 'badge-primary'
                  : event.type === 'workshop'
                  ? 'badge-success'
                  : 'badge-secondary'
              }`}
            >
              {event.type}
            </span>
          </Link>
        ))
      ) : (
        <p className="text-slate-500 dark:text-slate-400 text-center py-6 text-sm">
          No upcoming events
        </p>
      )}
    </div>
  </div>
);
