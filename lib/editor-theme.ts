// Dark editor colours: One Dark, with comments, variables and keywords brightened so every
// colour has at least 4.5:1 contrast (WCAG AA) — including on the highlighted current line.

import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorView } from '@codemirror/view';
import { oneDarkTheme } from '@codemirror/theme-one-dark';
import { tags as t } from '@lezer/highlight';

const c = {
  violet: '#d38ae6', // keywords (One Dark: #c678dd)
  coral: '#f07e87', // names, variables (One Dark: #e06c75)
  comment: '#a3abba', // comments (One Dark: #7d8799)
  malibu: '#61afef',
  whiskey: '#d19a66',
  ivory: '#abb2bf',
  chalky: '#e5c07b',
  cyan: '#56b6c2',
  sage: '#98c379',
  invalid: '#ffffff',
};

const style = HighlightStyle.define([
  { tag: t.keyword, color: c.violet },
  { tag: [t.name, t.deleted, t.character, t.propertyName, t.macroName], color: c.coral },
  { tag: [t.function(t.variableName), t.labelName], color: c.malibu },
  { tag: [t.color, t.constant(t.name), t.standard(t.name)], color: c.whiskey },
  { tag: [t.definition(t.name), t.separator], color: c.ivory },
  { tag: [t.typeName, t.className, t.number, t.changed, t.annotation, t.modifier, t.self, t.namespace], color: c.chalky },
  { tag: [t.operator, t.operatorKeyword, t.url, t.escape, t.regexp, t.link, t.special(t.string)], color: c.cyan },
  { tag: [t.meta, t.comment], color: c.comment },
  { tag: t.strong, fontWeight: 'bold' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strikethrough, textDecoration: 'line-through' },
  { tag: t.link, color: c.comment, textDecoration: 'underline' },
  { tag: t.heading, fontWeight: 'bold', color: c.coral },
  { tag: [t.atom, t.bool, t.special(t.variableName)], color: c.whiskey },
  { tag: [t.processingInstruction, t.string, t.inserted], color: c.sage },
  { tag: t.invalid, color: c.invalid },
]);

export const infyDark = [oneDarkTheme, syntaxHighlighting(style)];

// Light editor colours: the CodeMirror default style, with the two weak colours darkened
// (special strings/escapes #e40 -> #b83200, invalid #f00 -> #cc0000). Line-number colours are in site.css.
const lightStyle = HighlightStyle.define([
  { tag: t.meta, color: '#404740' },
  { tag: t.link, textDecoration: 'underline' },
  { tag: t.heading, textDecoration: 'underline', fontWeight: 'bold' },
  { tag: t.emphasis, fontStyle: 'italic' },
  { tag: t.strong, fontWeight: 'bold' },
  { tag: t.strikethrough, textDecoration: 'line-through' },
  { tag: t.keyword, color: '#708' },
  { tag: [t.atom, t.bool, t.url, t.contentSeparator, t.labelName], color: '#219' },
  { tag: [t.literal, t.inserted], color: '#164' },
  { tag: [t.string, t.deleted], color: '#a11' },
  { tag: [t.regexp, t.escape, t.special(t.string)], color: '#b83200' },
  { tag: t.definition(t.variableName), color: '#00f' },
  { tag: t.local(t.variableName), color: '#30a' },
  { tag: [t.typeName, t.namespace], color: '#085' },
  { tag: t.className, color: '#167' },
  { tag: [t.special(t.variableName), t.macroName], color: '#256' },
  { tag: t.definition(t.propertyName), color: '#00c' },
  { tag: t.comment, color: '#940' },
  { tag: t.invalid, color: '#cc0000' },
]);

export const infyLight = [EditorView.theme({ '&': { backgroundColor: '#fff' } }, { dark: false }), syntaxHighlighting(lightStyle)];
