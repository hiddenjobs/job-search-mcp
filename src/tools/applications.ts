import { define, id, obj, key, page, revision, type ToolDefinition } from './schemas.ts';
export const STATUSES = [
  'saved',
  'preparing',
  'prepared',
  'applied',
  'interview',
  'offer',
  'rejected',
  'withdrawn',
];
export const externalApplicationJob = {
  type: 'object',
  description:
    'A job outside the Hidden Jobs catalogue. Provider offers take source and the exact opaque id of the search result. Web offers take source web, the public HTTPS url and the title; other fields are optional.',
  properties: {
    source: {
      type: 'string',
      enum: ['jobicy', 'weworkremotely', 'remoteok', 'himalayas', 'itjobs', 'web'],
    },
    id: { type: 'string', minLength: 1, maxLength: 2000 },
    url: { type: 'string', minLength: 1, maxLength: 4096 },
    title: { type: 'string', minLength: 1, maxLength: 300 },
    company: { type: 'string', minLength: 1, maxLength: 200 },
    location: { type: 'string', minLength: 1, maxLength: 300 },
    description: { type: 'string', minLength: 1, maxLength: 12000 },
  },
  required: ['source'],
  additionalProperties: false,
};
export const applicationsTools: ToolDefinition[] = [
  define(
    'list_applications',
    'List applications',
    'List saved applications, optionally by status. The status prepared means documents are ready but nothing was submitted.',
    {
      ...page,
      status: { type: 'string', enum: STATUSES },
    },
  ),
  define(
    'get_application',
    'Get application',
    'Read one application and a page of its history.',
    {
      applicationId: id,
      ...page,
    },
    ['applicationId'],
  ),
  define(
    'save_application',
    'Save application',
    'Create a draft application record for a job from any source, linked to one exact saved CV version. Takes exactly one of jobId (Hidden Jobs) or externalJob. data.applicationUrl can hold the public HTTPS application form address. Nothing is sent to an employer.',
    { jobId: id, externalJob: externalApplicationJob, cvVersionId: id, data: obj, requestId: key },
    ['cvVersionId', 'requestId'],
    true,
  ),
  define(
    'update_application',
    'Update application',
    'Update the status, notes, next steps or final document references of one application, given its current revision. The status applied means the application was submitted. data.applicationUrl can hold the public HTTPS application form address.',
    {
      applicationId: id,
      status: { type: 'string', enum: STATUSES },
      data: obj,
      cvDocumentId: id,
      coverLetterDocumentId: id,
      interviewDocumentId: id,
      expectedRevision: revision,
      requestId: key,
    },
    ['applicationId', 'expectedRevision', 'requestId'],
    true,
  ),
];
