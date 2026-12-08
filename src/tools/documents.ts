import { define, id, key, page, stringProperty, type ToolDefinition } from './schemas.ts';
export const DOCUMENT_KINDS = ['cv', 'cover_letter', 'interview', 'template', 'report', 'other'];
export const documentTools: ToolDefinition[] = [
  define(
    'list_documents',
    'List documents',
    'List private document metadata, optionally by kind.',
    {
      ...page,
      kind: { type: 'string', enum: DOCUMENT_KINDS },
    },
  ),
  define(
    'get_document',
    'Get document',
    'Return metadata and a bounded text excerpt of one private document.',
    {
      documentId: id,
      offset: { type: 'integer', minimum: 0 },
      length: { type: 'integer', minimum: 1, maximum: 12000 },
    },
    ['documentId'],
  ),
  define(
    'get_document_download_url',
    'Get document download url',
    'Return a private download link for one document, valid for 60 seconds.',
    { documentId: id },
    ['documentId'],
  ),
  define(
    'save_document',
    'Save document',
    'Save text as a new immutable private document of the given kind. A cv document is not part of the CV library until it is saved as a CV version.',
    {
      title: stringProperty(),
      kind: { type: 'string', enum: DOCUMENT_KINDS },
      content: stringProperty(),
      workflow: stringProperty(),
      workflowVersion: stringProperty(),
      requestId: key,
    },
    ['title', 'kind', 'content', 'requestId'],
    true,
  ),
  define(
    'delete_document',
    'Delete document',
    'Delete an unreferenced document and its files. Documents referenced by CV versions or applications cannot be deleted individually.',
    { documentId: id, requestId: key },
    ['documentId', 'requestId'],
    true,
    true,
  ),
  define(
    'render_document',
    'Render document',
    'Generate a PDF from a saved text document, using a safe text layout or the layout settings of a saved template. It does not add a CV library version.',
    { documentId: id, templateId: id, requestId: key },
    ['documentId', 'requestId'],
    true,
  ),
  define(
    'check_document',
    'Check document',
    'Check text extraction, length, page count and basic layout limits. This is not a guarantee of ATS acceptance.',
    { documentId: id },
    ['documentId'],
  ),
];
