import { define, stringProperty, type ToolDefinition } from './schemas.ts';
export const workflowTool = define(
  'get_workflow',
  'Get workflow',
  'Return the Hidden Jobs guide for one career task. name is one of: alerts, setup, expand, search, match, apply, review, export, interview, upskill, outcome, email-sync, report, add-template, reset.',
  { name: stringProperty() },
  ['name'],
);
export const accountTools: ToolDefinition[] = [
  define(
    'get_application_report',
    'Get application report',
    'Return application counts by state and recent activity.',
  ),
  define(
    'export_user_data',
    'Export user data',
    'Export private career metadata with short-lived links to the original files.',
  ),
  define(
    'reset_user_data',
    'Reset user data',
    'Preview the career data a reset would delete and return the account page where the user can confirm it. This tool deletes nothing and changes no settings.',
    {},
    [],
    false,
    false,
  ),
];
