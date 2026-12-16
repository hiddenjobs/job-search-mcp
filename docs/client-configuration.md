# Connect Hidden Jobs

```text
Name: Hidden Jobs
URL: https://hiddenjobs.dev/mcp
Authentication: OAuth
```

Add Hidden Jobs to your AI assistant, sign in with your Hidden Jobs account and approve the
connection.

## Try a search before signing in

Ask **“Search Hidden Jobs for three backend jobs and show the job titles.”** A preview can show
up to five Hidden Jobs matches without application links. A successful preview does not confirm
that your account is connected.

### Decide which job is worth your time

Try this in a client that supports previews. Replace Spain and backend with your own location
and field. You can compare roles before sharing a CV.

> I live in Spain and build backend services in Python. Search only Hidden Jobs for up to three
> remote backend roles available from Spain. Read each job description. Show me a table with
> location restrictions, one required skill and any published salary. Mark missing details as
> unknown. Flag conflicting location rules. Which role should I check first, and what question
> should I ask the recruiter? Don't access my files, save anything or apply.

For a client integration, call [search_jobs](tool-reference.md#search_jobs) with
`{"sources":["hiddenjobs"],"query":"backend","remoteLocation":"ES","limit":3}`.
For each match, pass its own `source` and `id` to [get_job](tool-reference.md#get_job).
For example, with a structured search result in JavaScript:

```js
const details = result.structuredContent.data.jobs.map(({ source, id }) => ({
  name: 'get_job',
  arguments: { source, idOrSlug: id },
}));
```

These are request parameters. Send each through `tools/call`. If there are no matches, ask
before widening the location filter.

Building an integration? [Run the preview check](development.md#check-a-hosted-connection)
to verify a search and its matching detail without a CV or a token.

After connecting, pick a role and [choose a saved CV](career-workspace.md). For example:

> Compare the second role with my saved CV “Backend English”, version 3. If you can't find
> that version, stop and ask me. Quote evidence for each match and list gaps. Draft one
> opening paragraph here using only verified experience. Wait for my review before saving
> anything or taking any other action.

## ChatGPT and graphical clients

Add a custom remote MCP server, enter the URL above and select OAuth. Complete sign-in in your
browser.

For Cursor, add this configuration to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "hidden-jobs": { "url": "https://hiddenjobs.dev/mcp" }
  }
}
```

See [Cursor configuration](https://cursor.com/guides/coding-agent-mcp) and
[ChatGPT connection guidance](https://developers.openai.com/api/docs/mcp).

## Claude Code

Install a current Claude Code CLI and run these commands in an interactive terminal from your
project directory.

```bash
claude mcp add --transport http hidden-jobs https://hiddenjobs.dev/mcp
claude mcp login hidden-jobs
```

Complete sign-in and approve access in your browser. If your Claude Code version does not provide
`mcp login`, start `claude`, enter `/mcp` and authenticate Hidden Jobs there. Check the server with
`claude mcp get hidden-jobs`. See [Claude Code documentation](https://code.claude.com/docs/en/mcp).

## Codex CLI

Install a current Codex CLI and run these commands in an interactive terminal.

```bash
codex mcp add hidden-jobs --url https://hiddenjobs.dev/mcp
codex mcp login hidden-jobs
```

Complete sign-in and approve access in your browser. Start `codex` and use `/mcp` to view available
servers. See [Codex documentation](https://learn.chatgpt.com/docs/extend/mcp?surface=cli).

## Use your career data

Your OAuth connection authorizes the career tools for your own account. You can start reading or
saving your profile, CVs and applications from the assistant after connecting. **Profile → Your
connections** shows the active applications using their registered OAuth names.

For example: **“Read the setup workflow and help me save my CV as Backend English.”** If a chat
attachment is not transferable by that client, upload it in Profile. The assistant can use
`get_workflow` even if the client does not show resource or prompt menus. See [skills](skills.md)
and [file transfer](career-workspace.md#cv-and-document-transfer).

The remote connection does not install `SKILL.md` files automatically. Install them separately only
when using your client's skill loader; prompts, resources and `get_workflow` provide the same
instructions through MCP.

## Try a search

“Search Hidden Jobs and Remote OK for TypeScript jobs in Europe, compare three offers and show
the source link for the best match.”

Your client can search and read job details after connecting. Retrieving an application link
for a Hidden Jobs offer requires account access. External provider links are free. Specify the sources to search, for example “Use Hidden Jobs and Jobicy.”

## Reconnect an existing account

If your assistant keeps asking you to sign in or returns `401`, try these steps.

1. Disconnect Hidden Jobs in the affected client. If the old connection still appears and sign-in
   keeps failing, remove that server entry from the client. Keep your Hidden Jobs account.
2. Add `https://hiddenjobs.dev/mcp` again with OAuth if you removed the entry. Sign in with the
   same account you used to save your CVs and approve access in the browser.
3. Ask your assistant **“Use Hidden Jobs to check whether I have saved CVs. Return only
   yes or no on success.”** This checks account access without changing your files. The tool may
   report no CVs. If you expected saved CVs, check which account you signed in with.

If the tool returns `402`, follow the account settings link in the response. Repeating sign-in
will not change account access.

## Troubleshooting

| Symptom                     | Action                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------- |
| Connection discovery fails  | Check the server URL and reconnect Hidden Jobs                                                 |
| Sign-in or approval expired | Restart the connection from your client                                                        |
| `401`                       | Reconnect your Hidden Jobs account                                                             |
| Application-link `402`      | Follow the account settings link returned by the tool                                          |
| `403 connection_required`   | Reconnect your Hidden Jobs account                                                             |
| `409 revision_conflict`     | Ask the assistant to reread the record before resolving the update                             |
| `429`                       | Wait before retrying; limit is 600 authenticated tool/private-resource requests/minute/account |

Keep credentials out of prompts, logs and source control. Account access from a terminal and a
graphical client follows the same connection process.
