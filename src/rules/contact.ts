import SimpleMarkdown, { type ParserRule } from '../simple-markdown';
import { EmailRegex, PhoneRegex } from '../utils/regex';

// Both are links in angle brackets, so they use the same node type as other autolinks.
const contactNode = (content: string, target: string) => ({
  type: 'autolink',
  content: [{ type: 'text', content }],
  target,
});

export const email: ParserRule = {
  order: SimpleMarkdown.defaultRules.mailto.order,
  match: (source) => EmailRegex.exec(source),
  parse: ([, address]) => contactNode(address, address.startsWith('mailto:') ? address : `mailto:${address}`),
};

export const phone: ParserRule = {
  order: SimpleMarkdown.defaultRules.mailto.order,
  match: (source) => PhoneRegex.exec(source),
  parse: ([, number]) => {
    const target = number.replace(/[ /]+/g, '-');
    return contactNode(number, /^(?:tel|sms):/.test(target) ? target : `tel:${target}`);
  },
};
