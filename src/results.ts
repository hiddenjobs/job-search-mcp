import { record, text, strings } from './sources/validation.ts';

export const SUMMARY_LENGTH = 600;
export const PREVIEW_RESULTS = 5;
export const PREVIEW_TOOLS = ['search_jobs', 'get_job'];
export const PREVIEW_DESCRIPTION = ` Without a connected account this returns a short preview: up to ${String(PREVIEW_RESULTS)} Hidden Jobs matches without application links. Connecting an account returns every match and source, application links and saved CVs and applications.`;
const FULL_TEXT = ['description', 'about', 'requirements', 'responsibilities', 'benefits'];

/** Search pages stay small: full text belongs to get_job. */
export function summarizeSearch(data: unknown): unknown {
  const result = record(data);
  if (!Array.isArray(result.jobs)) return data;
  return {
    ...result,
    jobs: result.jobs.map((value) => {
      const job = record(value);
      const full = text(job.description) || text(job.descriptionPreview);
      const descriptionPreview =
        full.length > SUMMARY_LENGTH ? full.slice(0, SUMMARY_LENGTH).trimEnd() + '…' : full;
      return Object.fromEntries(
        Object.entries(full ? { ...job, descriptionPreview } : job).filter(
          ([key, field]) => !FULL_TEXT.includes(key) && field !== null,
        ),
      );
    }),
  };
}

/** Some records repeat the description in `about`. */
export function withoutRepeatedText(data: unknown): unknown {
  const job = record(data);
  if (!job.description || job.about !== job.description) return data;
  return Object.fromEntries(Object.entries(job).filter(([key]) => key !== 'about'));
}

/** Returns null when the call needs a connected account. */
export function previewArguments(
  name: string,
  args: Record<string, unknown>,
): Record<string, unknown> | null {
  if (name === 'get_job') return args.source === 'hiddenjobs' ? args : null;
  if (name !== 'search_jobs') return null;
  if (!strings(args.sources).includes('hiddenjobs') || args.cursors || Number(args.page ?? 1) > 1) {
    return null;
  }
  return {
    ...args,
    sources: ['hiddenjobs'],
    page: 1,
    limit: Math.min(Number(args.limit ?? PREVIEW_RESULTS), PREVIEW_RESULTS),
  };
}

export function previewSearch(data: unknown, requested: string[], limit: number): unknown {
  const result = record(data);
  const jobs = (Array.isArray(result.jobs) ? result.jobs : []).slice(0, limit);
  const totalCount = Number(result.totalCount ?? jobs.length);
  const others = requested.filter((source) => source !== 'hiddenjobs' && source !== 'web');
  return summarizeSearch({
    jobs,
    totalCount,
    sources: ['hiddenjobs', ...others],
    sourceResults: [
      { source: 'hiddenjobs', totalCount, count: jobs.length },
      ...others.map((source) => ({ source, status: 'requires_connection', count: 0 })),
    ],
    partial: others.length > 0,
    requiresHostSearch: false,
    preview: {
      message: `Preview: ${String(jobs.length)} of ${String(totalCount)} matches. Connect a Hidden Jobs account to see every match, search more sources, open application links and save CVs and applications.`,
    },
  });
}
