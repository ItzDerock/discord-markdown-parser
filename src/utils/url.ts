// The protocols Discord allows links to use.
const ALLOWED_PROTOCOLS = ['http:', 'https:', 'discord:', 'tel:', 'sms:', 'mailto:'];

// Invisible and control characters, which Discord does not allow in links.
const HIDDEN_CHARACTERS = /\p{Cf}|\p{Zl}|\p{Zp}|[^\P{Cc}\n]|[^\P{Zs} ]|[͏឴឵ᅠㅤﾠ]/gu;

export const removeHiddenCharacters = (text: string): string => text.replace(HIDDEN_CHARACTERS, '');

/**
 * Checks if Discord would turn the given target into a link.
 * Otherwise, it shows the link as plain text.
 */
export function isAllowedTarget(target: string): boolean {
  if (removeHiddenCharacters(target) !== target) return false;

  try {
    const { protocol, hostname } = new URL(target);
    if (protocol !== 'http:' && protocol !== 'https:') return ALLOWED_PROTOCOLS.includes(protocol);

    // `new URL()` also accepts `https:/example.com` and encoded hosts, but Discord does not
    const [, separator, host] = target.split('/');
    return hostname !== '' && separator === '' && host !== undefined && decodeURIComponent(host) === host;
  } catch {
    return false;
  }
}

/**
 * Creates the node content for a link that shows its own target, or a text node if the target is not allowed.
 * Like on Discord, credentials are not shown, since `https://discord.com@example.com` leads to example.com.
 */
export function createUrlNode(target: string) {
  if (!isAllowedTarget(target)) return { type: 'text', content: target };

  const text = target.replace(/^(https?:\/\/)[^/?#\\]*@/i, '$1');
  return { content: [{ type: 'text', content: text }], target };
}
