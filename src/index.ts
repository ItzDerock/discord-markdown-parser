import SimpleMarkdown, { type ParserRule } from './simple-markdown';

export { SimpleMarkdown };

// import all the rules
import { guildNavigation } from './rules/discord/guildNavigation';
import { slashCommand } from './rules/discord/slashCommand';
import { gameMention } from './rules/discord/gameMention';
import { soundboard } from './rules/discord/soundboard';
import { everyone } from './rules/discord/everyone';
import { twemoji } from './rules/discord/twemoji';
import { channel } from './rules/discord/channel';
import { timestamp } from './rules/discord/time';
import { blockQuote } from './rules/blockQuote';
import { strikethrough } from './rules/strike';
import { codeBlock } from './rules/codeBlock';
import { emoji } from './rules/discord/emoji';
import { role } from './rules/discord/role';
import { autolink } from './rules/autolink';
import { here } from './rules/discord/here';
import { email, phone } from './rules/contact';
import { emoticon } from './rules/emoticon';
import { user } from './rules/discord/user';
import { spoiler } from './rules/spoiler';
import { heading } from './rules/heading';
import { subtext } from './rules/subtext';
import { escape } from './rules/escape';
import { list } from './rules/list';
import { extendedLink, link } from './rules/link';
import { text } from './rules/text';
import { url } from './rules/url';
import { em, looseEm } from './rules/em';
import { br } from './rules/br';

// rules normal users can use
const defaultRules = {
  blockQuote,
  codeBlock,
  newline: SimpleMarkdown.defaultRules.newline,
  escape,
  autolink,
  email,
  phone,
  url,
  link,
  em,
  looseEm,
  strong: SimpleMarkdown.defaultRules.strong,
  underline: SimpleMarkdown.defaultRules.u,
  strikethrough,
  inlineCode: SimpleMarkdown.defaultRules.inlineCode,
  text,
  emoticon,
  br,
  spoiler,
  heading,
  subtext,
  list,

  // discord specific
  user,
  channel,
  role,
  emoji,
  everyone,
  here,
  twemoji,
  timestamp,
  slashCommand,
  guildNavigation,
  soundboard,
  gameMention,
} satisfies Record<string, ParserRule>;

export const rules: Record<string, ParserRule> = defaultRules;

// for use in webhooks, embeds, etc
export const rulesExtended: Record<string, ParserRule> = {
  ...rules,
  link: extendedLink,
};

// build the parser
const parser = SimpleMarkdown.parserFor(rules);
const parserExtended = SimpleMarkdown.parserFor(rulesExtended);

// parse function
export function parse(input: string, type: 'normal' | 'extended' = 'normal') {
  if (type === 'normal') return parser(input, { inline: true });
  else return parserExtended(input, { inline: true });
}

export default parse;

// some types
export type RuleTypes = keyof typeof defaultRules;
export type RuleTypesExtended = RuleTypes;
export type { ASTNode, Parser, ParserRule, SingleASTNode, State } from './simple-markdown';
