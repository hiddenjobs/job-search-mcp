import { define, id } from '../tools/schemas.ts';
import { UPLOAD_HTML } from './panel.generated.ts';

export const UPLOAD_URI = 'ui://hiddenjobs/upload-cv-v3.html';
export const isUploadResource = (uri: string) =>
  uri === UPLOAD_URI ||
  uri === 'ui://hiddenjobs/upload-cv-v2.html' ||
  uri === 'ui://hiddenjobs/upload-cv-v1.html';
export const UPLOAD_MIME = 'text/html;profile=mcp-app';
export const uploadCvTool = {
  ...define(
    'upload_cv',
    'Upload CV',
    'Create a short-lived upload panel, plus an uploadUrl for terminal clients, where the user selects an original PDF or DOCX and confirms saving it as a new CV. Nothing is saved until the user confirms, and file bytes are not sent through the conversation.',
    { name: { type: 'string', maxLength: 200 } },
    [],
    true,
  ),
  _meta: { ui: { resourceUri: UPLOAD_URI }, 'ui/resourceUri': UPLOAD_URI },
};

export const cvUploadStatusTool = define(
  'get_cv_upload',
  'Get CV upload status',
  'Return the status of a CV upload session and, once saved, the CV and version. Only the account that created the session can read it.',
  { sessionId: id },
  ['sessionId'],
);

export function uploadPanelResource(origins: string[], standalone = false) {
  const approved = [
    ...new Set(
      [...origins, 'https://hiddenjobs.dev'].map((origin) => {
        const url = new URL(origin);
        if (url.protocol !== 'https:' || url.origin !== origin)
          throw new Error('Invalid upload origin');
        return url.origin;
      }),
    ),
  ];
  const config = JSON.stringify({ origins: approved, standalone }).replaceAll('<', '\\u003c');
  return {
    contents: [
      {
        uri: UPLOAD_URI,
        mimeType: UPLOAD_MIME,
        text: UPLOAD_HTML.replace('__UPLOAD_CONFIG__', () => config),
        _meta: { ui: { prefersBorder: true, csp: { connectDomains: approved } } },
      },
    ],
  };
}
