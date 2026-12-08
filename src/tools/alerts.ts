import { remoteLocations } from '../locations.ts';
import { define, id, type ToolDefinition } from './schemas.ts';

export const alertFilters = {
  category: [
    'All',
    'Frontend',
    'Backend',
    'Full Stack',
    'DevOps',
    'Mobile',
    'Data Scientist',
    'Data Analyst',
    'Data Engineer',
    'MLOps',
    'AI Engineer',
    'Design',
    'Video',
    'Support',
    'Project Management',
    'Other',
  ],
  employmentType: ['All', 'Full-time', 'Part-time', 'Intern', 'Other'],
  jobType: ['All', 'Permanent', 'Freelance'],
  remoteLocation: remoteLocations,
};
const expectedVersion = {
  type: 'integer',
  minimum: 0,
  description:
    'Current config.version of the account alerts, 0 before the first alert. A stale value is rejected.',
};
const fields = {
  name: { type: 'string', minLength: 1, maxLength: 80 },
  query: { type: 'string', minLength: 0, maxLength: 120 },
  frequency: { type: 'string', enum: ['daily', 'weekly'] },
  enabled: { type: 'boolean' },
  ...Object.fromEntries(
    Object.entries(alertFilters).map(([name, values]) => [
      name,
      {
        type: 'array',
        minItems: 1,
        maxItems: values.length,
        items: { type: 'string', enum: values },
        description:
          'Match any selected value within this filter. All removes the filter; different filters combine with AND.',
      },
    ]),
  ),
};
export const alertTools: ToolDefinition[] = [
  define(
    'get_job_alerts',
    'Get job alerts',
    'Read the connected account’s email alerts, global pause state, config.version, account access status and allowed filter values. These are the same alerts as the dashboard.',
  ),
  define(
    'create_job_alert',
    'Create job alert',
    "Create an email job alert, up to five per account. Requires a confirmed account email. Omitted filters match All; query defaults to empty and enabled to true. The account's global pause state is kept.",
    { ...fields, expectedVersion },
    ['name', 'frequency', 'expectedVersion'],
    true,
  ),
  define(
    'update_job_alert',
    'Update job alert',
    'Change the name, query, filters, daily or weekly frequency or enabled state of one email alert. Only supplied fields change. Requires a confirmed account email.',
    { alertId: id, ...fields, expectedVersion },
    ['alertId', 'expectedVersion'],
    true,
  ),
  define(
    'delete_job_alert',
    'Delete job alert',
    'Delete one saved email alert by its ID, given the current config.version. Works without Access; other alerts are unchanged.',
    { alertId: id, expectedVersion },
    ['alertId', 'expectedVersion'],
    true,
    true,
  ),
  define(
    'pause_job_alerts',
    'Pause job alerts',
    'Stop all email alerts immediately without deleting saved searches. Available without Access or confirmed email. Does not send a test email.',
    {},
    [],
    true,
  ),
  define(
    'resume_job_alerts',
    'Resume job alerts',
    "Reactivate paused email alerts, keeping each alert's enabled state. Requires a confirmed account email and the current config.version.",
    { expectedVersion },
    ['expectedVersion'],
    true,
  ),
];
