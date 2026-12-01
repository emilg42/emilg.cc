/**
 * Colors for code blocks, in the site's palette. Code blocks stay dark in
 * both themes, like a terminal.
 */
export default {
  name: 'emilg',
  type: 'dark',
  colors: {
    'editor.background': '#16171c',
    'editor.foreground': '#c8ccd8',
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#636b82', fontStyle: 'italic' } },
    { scope: ['keyword', 'storage', 'storage.type', 'storage.modifier'], settings: { foreground: '#41a0ae' } },
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: '#8892b0' } },
    { scope: ['string', 'string.quoted', 'markup.inline.raw'], settings: { foreground: '#8fcb76' } },
    { scope: ['constant.numeric', 'constant.language', 'constant.character', 'constant.other'], settings: { foreground: '#3ec995' } },
    { scope: ['entity.name.function', 'support.function', 'meta.function-call.generic'], settings: { foreground: '#6aa9dd' } },
    { scope: ['entity.name.type', 'support.type', 'entity.name.class', 'storage.type.built-in'], settings: { foreground: '#7fd1c7' } },
    { scope: ['variable.other.member', 'variable.other.property', 'support.variable'], settings: { foreground: '#b6c2dd' } },
    { scope: ['meta.preprocessor', 'keyword.control.directive', 'punctuation.definition.directive'], settings: { foreground: '#6aa9dd' } },
    { scope: ['variable.parameter', 'variable.other.readwrite'], settings: { foreground: '#e5e8f0' } },
  ],
};
