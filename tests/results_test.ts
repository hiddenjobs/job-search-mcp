import {
  previewArguments,
  previewSearch,
  summarizeSearch,
  withoutRepeatedText,
} from '../src/results.ts';
import { normalize } from '../src/sources/jobs.ts';
import { assert } from './helpers.ts';

Deno.test('summaries and preview arguments cover short, missing and non-search data', () => {
  assert.equal(summarizeSearch(null), null);
  assert.deepEqual(
    summarizeSearch({ jobs: [{ id: 'a', descriptionPreview: 'short', team: null }] }),
    {
      jobs: [{ id: 'a', descriptionPreview: 'short' }],
    },
  );
  assert.deepEqual(withoutRepeatedText({ description: 'a', about: 'a' }), { description: 'a' });
  assert.deepEqual(withoutRepeatedText({ description: 'a', about: 'b' }), {
    description: 'a',
    about: 'b',
  });
  assert.deepEqual(withoutRepeatedText({ id: 'a' }), { id: 'a' });
  assert.equal(previewArguments('get_job', { source: 'jobicy' }), null);
  assert.deepEqual(previewArguments('get_job', { source: 'hiddenjobs' }), { source: 'hiddenjobs' });
  assert.equal(previewArguments('save_cv', {}), null);
  assert.equal(previewArguments('search_jobs', { sources: ['hiddenjobs'], cursors: {} }), null);
  assert.equal(previewArguments('search_jobs', { sources: ['hiddenjobs'], limit: 2 })?.limit, 2);
  const empty = previewSearch(null, ['hiddenjobs'], 5) as Record<string, unknown>;
  assert.equal(empty.totalCount, 0);
  assert.equal(empty.partial, false);
});

Deno.test('provider text is repaired before it reaches a client', () => {
  const job = normalize('remoteok', {
    id: 'one',
    position: 'Engineer &amp; Lead',
    description: 'Weâ\u0080\u0099re hiring&hellip; &unknown;',
    url: 'https://remoteok.com/remote-jobs/one',
  });
  assert.equal(job?.title, 'Engineer & Lead');
  assert.equal(job.description, 'We’re hiring… &unknown;');
});
