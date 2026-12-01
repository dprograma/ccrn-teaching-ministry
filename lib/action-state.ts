/**
 * Shared return type for admin Server Actions used with useActionState.
 *
 * Next.js redacts a thrown Error's message in production when it crosses
 * the Server Action boundary (only a generic digest reaches the client) —
 * so an expected, user-facing validation problem must be *returned*, not
 * thrown, for the admin to actually see what went wrong. A thrown error
 * is still the right tool for a genuinely unexpected failure, which the
 * nearest error.tsx boundary will catch with a generic safe message.
 */
export type ActionState = { error?: string } | undefined;
