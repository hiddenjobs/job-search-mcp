import { createRestMcpHandler } from '../src/index.ts';
import { createMcpHandler } from '../src/server.ts';
import { assert, rpc, readRpc } from './helpers.ts';

const noNetwork: typeof fetch = () => {
  throw new Error('Discovery must not call REST');
};
Deno.test('discovery preserves the public capabilities and the career feature flag', async () => {
  for (const careerEnabled of [true, false]) {
    const handler = createRestMcpHandler({ careerEnabled, fetcher: noNetwork });
    const initialized = await readRpc(await handler(rpc('initialize')));
    assert.equal(initialized.result.protocolVersion, '2025-06-18');
    assert(initialized.result.instructions.includes('Open web search (web)'));
    assert(initialized.result.instructions.includes('Search all available sources by default'));
    assert(
      !initialized.result.instructions.includes('Would you like me to search Hidden Jobs only'),
    );
    assert.equal(initialized.result.instructions.includes('list_cvs'), careerEnabled);
    assert.equal(initialized.result.instructions.includes('save_cv'), careerEnabled);
    assert.equal(
      initialized.result.capabilities.resources?.subscribe,
      careerEnabled ? false : undefined,
    );
    const listed = await readRpc(await handler(rpc('tools/list')));
    assert.equal(listed.result.tools.length, careerEnabled ? 43 : 9);
    for (const tool of listed.result.tools) {
      assert(tool.title.trim().length > 0 && !tool.title.includes('_'), tool.name);
      for (const hint of ['readOnlyHint', 'destructiveHint', 'openWorldHint']) {
        assert.equal(typeof tool.annotations[hint], 'boolean', `${tool.name}.${hint}`);
      }
      assert.equal(tool.annotations.title, tool.title, tool.name);
      assert(
        !(tool.annotations.readOnlyHint && tool.annotations.destructiveHint),
        `${tool.name} cannot be both read-only and destructive`,
      );
      // Descriptions state what a tool does; usage guidance lives in instructions and workflows.
      const others = listed.result.tools.filter((other) => other.name !== tool.name);
      for (const other of others) {
        assert(
          !new RegExp(`\\b${other.name}\\b`).test(JSON.stringify(tool)),
          `${tool.name} refers to ${other.name}`,
        );
      }
      assert(
        !/\b(never|always|do not|you must|offer to|proactively)\b/i.test(
          JSON.stringify(tool.description),
        ),
        `${tool.name} instructs the model`,
      );
    }
    assert(
      listed.result.tools.every(
        (tool) => (tool.securitySchemes[0] as { type: string }).type === 'oauth2',
      ),
    );
  }
});
Deno.test(
  'malformed JSON, envelopes and parameters return protocol errors without REST calls',
  async () => {
    const handler = createRestMcpHandler({ fetcher: noNetwork });
    for (const [body, code] of [
      ['{', -32700],
      ['null', -32600],
      ['[]', -32600],
      ['{}', -32600],
      [JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: 'invalid' }), -32602],
    ] as const) {
      const result = await handler(
        new Request('https://hiddenjobs.dev/mcp', { method: 'POST', body }),
      );
      assert.equal((await readRpc(result)).error.code, code, body);
    }
    assert.equal((await readRpc(await handler(rpc('unknown')))).error.code, -32601);
  },
);
Deno.test(
  'transport enforces methods and byte limits and acknowledges notifications and ping',
  async () => {
    const handler = createRestMcpHandler({ fetcher: noNetwork });
    for (const [method, status] of [
      ['GET', 405],
      ['OPTIONS', 204],
    ] as const) {
      const response = await handler(new Request('https://hiddenjobs.dev/mcp', { method }));
      assert.equal(response.status, status);
      assert.equal(response.headers.get('Allow'), 'POST, OPTIONS');
    }
    const tooLarge = new Request('https://hiddenjobs.dev/mcp', {
      method: 'POST',
      body: 'é'.repeat(8193),
    });
    assert.equal((await handler(tooLarge)).status, 413);
    assert.equal((await handler(rpc('notifications/initialized'))).status, 202);
    assert.deepEqual((await readRpc(await handler(rpc('ping')))).result, {});
  },
);

Deno.test(
  'discovery lists private resource templates and rejects unknown tools and URIs',
  async () => {
    const handler = createRestMcpHandler({ fetcher: noNetwork });
    const result = await readRpc(await handler(rpc('resources/templates/list')));
    assert.deepEqual(
      result.result.resourceTemplates.map((r: { uriTemplate: string }) => r.uriTemplate),
      [
        'hiddenjobs://me/profile',
        'hiddenjobs://me/cvs/{id}',
        'hiddenjobs://me/applications/{id}',
        'hiddenjobs://me/documents/{id}',
      ],
    );
    const prompts = await readRpc(await handler(rpc('prompts/list')));
    assert.equal(prompts.result.prompts.length, 15);
    assert.equal(
      (await readRpc(await handler(rpc('tools/call', { name: 'unknown' })))).error.code,
      -32602,
    );
    assert.equal(
      (await readRpc(await handler(rpc('resources/read', { uri: 'hiddenjobs://me/unknown' }))))
        .error.code,
      -32002,
    );
    const tooLarge = new Request('https://hiddenjobs.dev/mcp', {
      method: 'POST',
      headers: { 'Content-Length': '16385' },
      body: '{}',
    });
    assert.equal((await handler(tooLarge)).status, 413);
  },
);

Deno.test('unexpected execution failures are sanitized before reaching the assistant', async () => {
  const handler = createMcpHandler({
    execute: () => {
      throw new Error('PRIVATE');
    },
  });
  const result = await readRpc(
    await handler(
      rpc('tools/call', { name: 'search_jobs', arguments: { sources: ['hiddenjobs'] } }),
    ),
  );
  assert.equal(result.result.structuredContent.status, 503);
  assert(!JSON.stringify(result).includes('PRIVATE'));
});

const longJob = {
  id: 'one',
  title: 'Backend Engineer',
  description: 'x'.repeat(900),
  about: 'x'.repeat(900),
  benefits: null,
  source: 'hiddenjobs',
};

Deno.test('search results are summaries without repeated full text', async () => {
  const handler = createMcpHandler({ execute: () => Promise.resolve({ jobs: [longJob] }) });
  const result = await readRpc(
    await handler(
      rpc('tools/call', { name: 'search_jobs', arguments: { sources: ['hiddenjobs'] } }, 'a.b.c'),
    ),
  );
  const [job] = result.result.structuredContent.data.jobs as Record<string, string>[];
  assert.equal(job.descriptionPreview.length, 601);
  assert(!('description' in job) && !('about' in job) && !('benefits' in job));
});

Deno.test('preview serves capped Hidden Jobs reads without an account', async () => {
  const calls: Record<string, unknown>[] = [];
  const handler = createMcpHandler({
    execute: () => Promise.reject(new Error('account path')),
    preview: (_name, args) => {
      calls.push(args);
      return Promise.resolve({ jobs: Array(8).fill(longJob), totalCount: 40 });
    },
  });
  const call = (name: string, args: unknown, token = '') =>
    handler(rpc('tools/call', { name, arguments: args }, token));
  const response = await call('search_jobs', { sources: ['hiddenjobs', 'jobicy', 'web'] });
  assert.equal(response.status, 200);
  const data = (await readRpc(response)).result.structuredContent.data;
  assert.equal((data.jobs as unknown[]).length, 5);
  assert.equal(data.totalCount, 40);
  assert.deepEqual(data.sources, ['hiddenjobs', 'jobicy']);
  assert.deepEqual(calls[0], { sources: ['hiddenjobs'], page: 1, limit: 5 });

  for (const [name, args] of [
    ['search_jobs', { sources: ['hiddenjobs'], page: 2 }],
    ['search_jobs', { sources: ['jobicy'] }],
    ['open_application_link', { source: 'hiddenjobs', idOrSlug: 'one' }],
    ['list_cvs', {}],
  ] as const) {
    assert.equal((await call(name, args)).status, 401, name);
  }
  const invalid = await call('search_jobs', { sources: ['hiddenjobs'] }, 'not-a-token');
  assert.equal(invalid.status, 401);
  assert.equal(calls.length, 1);

  const listed = await readRpc(await handler(rpc('tools/list')));
  const open = listed.result.tools.filter((tool) =>
    (tool.securitySchemes as { type: string }[]).some((scheme) => scheme.type === 'noauth'),
  );
  assert.deepEqual(
    open.map((tool) => tool.name),
    ['search_jobs', 'get_job'],
  );
});
