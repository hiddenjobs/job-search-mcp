import { remoteLocationSchema } from '../locations.ts';
import type { ToolDefinition } from './schemas.ts';
export const JOB_SOURCES = [
  'hiddenjobs',
  'jobicy',
  'weworkremotely',
  'remoteok',
  'himalayas',
  'itjobs',
];
export const SEARCH_SOURCES = [...JOB_SOURCES, 'web'];
const source = {
  type: 'string',
  enum: JOB_SOURCES,
  description: 'Source of the job exactly as given in the search result. There is no default.',
};
export const jobTools: ToolDefinition[] = [
  {
    name: 'search_jobs',
    title: 'Search jobs',
    description:
      'Search remote job listings in the selected sources: hiddenjobs, jobicy, weworkremotely, remoteok, himalayas, itjobs and web. Returns job summaries with a descriptionPreview and one sourceResults entry per source with its status, errors, coverage and continuation cursor. limit sets the page size per source; page applies to Hidden Jobs and cursors to the external feeds. The web source runs no server-side search: it returns a requires_host_search request with the query and filters, and web listings have no job IDs. External offers include their source links.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        sources: {
          type: 'array',
          minItems: 1,
          maxItems: SEARCH_SOURCES.length,
          uniqueItems: true,
          items: { type: 'string', enum: SEARCH_SOURCES },
          description:
            'Sources to query; at least one. The full set is hiddenjobs, jobicy, weworkremotely, remoteok, himalayas, itjobs and web. web returns a request for the client to search itself; it is not a provider API.',
        },
        cursors: {
          type: 'object',
          additionalProperties: false,
          properties: Object.fromEntries(
            JOB_SOURCES.filter((name) => name !== 'hiddenjobs').map((name) => [
              name,
              { type: 'string', maxLength: 2048 },
            ]),
          ),
          description:
            'nextCursor values of a previous sourceResults, keyed by source, for the same filters. page applies to Hidden Jobs.',
        },
        category: { type: 'string' },
        employmentType: { type: 'string' },
        jobType: { type: 'string' },
        remoteLocation: remoteLocationSchema,
        page: { type: 'integer', minimum: 1, default: 1 },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
      },
      required: ['sources'],
      additionalProperties: false,
    },
    securitySchemes: [{ type: 'oauth2', scopes: ['email'] }],
    annotations: {
      title: 'Search jobs',
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: true,
    },
  },
  {
    name: 'get_job',
    title: 'Read job details',
    description:
      'Return the details of one job, identified by the source and id of a search result. External details are rechecked through the public provider API or feed. Hidden Jobs original application URLs are not included.',
    inputSchema: {
      type: 'object',
      properties: { idOrSlug: { type: 'string', maxLength: 2000 }, source },
      required: ['idOrSlug', 'source'],
      additionalProperties: false,
    },
    securitySchemes: [{ type: 'oauth2', scopes: ['email'] }],
    annotations: {
      title: 'Read job details',
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: true,
    },
  },
  {
    name: 'open_application_link',
    title: 'Open application link',
    description:
      "Return the application address of one job, identified by source and id. External offers give the provider's source link and Hidden Jobs offers the original application URL. Reading it does not submit an application.",
    inputSchema: {
      type: 'object',
      properties: { idOrSlug: { type: 'string', maxLength: 2000 }, source },
      required: ['idOrSlug', 'source'],
      additionalProperties: false,
    },
    securitySchemes: [{ type: 'oauth2', scopes: ['email'] }],
    annotations: {
      title: 'Open application link',
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: true,
    },
  },
];

export const companyTool: ToolDefinition = {
  name: 'get_company',
  title: 'Read company context',
  description:
    'Read anonymous industry, company size, founding year and verification date for a job. Employer identity is withheld.',
  inputSchema: {
    type: 'object',
    properties: { idOrSlug: { type: 'string', maxLength: 200 } },
    required: ['idOrSlug'],
    additionalProperties: false,
  },
  securitySchemes: [{ type: 'oauth2', scopes: ['email'] }],
  annotations: {
    title: 'Read company context',
    readOnlyHint: true,
    destructiveHint: false,
    openWorldHint: true,
  },
};
