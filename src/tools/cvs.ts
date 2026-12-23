import { define, id, key, page, revision, stringProperty, type ToolDefinition } from './schemas.ts';
export const cvsTools: ToolDefinition[] = [
  define(
    'list_cvs',
    'List CVs',
    "List the user's saved CVs and their immutable versions, optionally including archived ones.",
    {
      ...page,
      includeArchived: { type: 'boolean' },
    },
  ),
  define(
    'get_cv',
    'Get CV',
    'Return one CV with a page of its versions and the document ID of each. Document text is not included.',
    { cvId: id, ...page },
    ['cvId'],
  ),
  define(
    'save_cv',
    'Save CV',
    'Create a CV, or add an immutable version to an existing one, from a saved document. Existing versions are kept unchanged.',
    {
      cvId: id,
      name: stringProperty(),
      language: stringProperty(),
      focus: stringProperty(),
      documentId: id,
      expectedRevision: revision,
      requestId: key,
    },
    ['name', 'documentId', 'expectedRevision', 'requestId'],
    true,
  ),
  define(
    'update_cv',
    'Update CV',
    'Rename or archive a CV without modifying its versions.',
    {
      cvId: id,
      name: stringProperty(),
      archived: { type: 'boolean' },
      expectedRevision: revision,
      requestId: key,
    },
    ['cvId', 'expectedRevision', 'requestId'],
    true,
  ),
  define(
    'set_default_cv',
    'Set default CV',
    'Choose the default CV using the current candidate profile revision. Existing applications retain their selected version.',
    {
      cvId: id,
      expectedRevision: {
        ...revision,
        description:
          'Current candidate profile revision (data.revision), or 0 for a null profile. The CV revision is unrelated.',
      },
      requestId: key,
    },
    ['cvId', 'expectedRevision', 'requestId'],
    true,
  ),
  define(
    'select_application_cv',
    'Select application CV',
    'Select the exact base CV version for a draft application. Submitted applications retain their historical selection.',
    { applicationId: id, cvVersionId: id, expectedRevision: revision, requestId: key },
    ['applicationId', 'cvVersionId', 'expectedRevision', 'requestId'],
    true,
  ),
];
