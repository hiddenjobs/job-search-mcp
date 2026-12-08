import { define, obj, revision, key, type ToolDefinition } from './schemas.ts';
export const profileTools: ToolDefinition[] = [
  define(
    'get_candidate_profile',
    'Get candidate profile',
    "Read the connected user's confirmed profile and preferences.",
  ),
  define(
    'save_candidate_profile',
    'Save candidate profile',
    'Save candidate profile facts and preferences. Unknown facts can be left out.',
    { profile: obj, expectedRevision: revision, requestId: key },
    ['profile', 'expectedRevision', 'requestId'],
    true,
  ),
];
