/** Tiny helpers shared by every API route. */

/** An error that carries the HTTP status to send back. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/** Shortcut: `throw fail(400, 'Missing member.')` */
export const fail = (status, message) => new HttpError(status, message)

/** Request body as an object. Vercel may give a parsed object or a raw string. */
export function parseBody(req) {
  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  return body || {}
}
