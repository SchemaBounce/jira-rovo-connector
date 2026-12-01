// Turns whatever invokeRemote returns into a message for the admin. Kept apart
// from the React file so it can be tested without Forge.
export function describeLinkResult(response) {
  const status = typeof response?.status === 'number' ? response.status : response?.ok ? 200 : 0;
  let body = response?.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = undefined;
    }
  }
  if (status >= 200 && status < 300 && body?.linked) {
    return { ok: true, message: 'This Jira site is linked. Assign a work item to the SchemaBounce agent to try it.' };
  }
  if (typeof body?.message === 'string' && body.message) {
    return { ok: false, message: body.message };
  }
  return { ok: false, message: 'SchemaBounce did not accept the code. Create a new link code and try again.' };
}

// A code is typed by a person: letters, digits and dashes only.
export function cleanCode(value) {
  return String(value ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .slice(0, 40);
}
