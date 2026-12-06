import { hasPrdContent, parseOrRaw } from './prd-content';

describe('hasPrdContent (port of Java isNotEmptyDocument)', () => {
  it.each([
    ['null', null],
    ['blank', '   '],
    ['empty object', '{}'],
    ['not JSON', '{oops'],
    ['an array', '[1,2]'],
    ['only unknown keys', '{"foo":1}'],
    ['only null content', '{"title":null,"solution":null}'],
    ['camelCase concept (Java reads only concept_and_input)', '{"conceptAndInput":"x"}'],
    ['sections that is not an object', '{"sections":"x"}']
  ])('is empty for %s', (_, json) => {
    expect(hasPrdContent(json)).toBe(false);
  });

  it.each([
    ['a title', '{"title":"PRD"}'],
    ['concept_and_input', '{"concept_and_input":"Idea"}'],
    ['a flat section', '{"problemStatement":{"summary":"x"}}'],
    ['the sections envelope, even empty', '{"sections":{}}']
  ])('has content with %s', (_, json) => {
    expect(hasPrdContent(json)).toBe(true);
  });
});

describe('parseOrRaw', () => {
  it('parses JSON and falls back to the raw text', () => {
    expect(parseOrRaw('{"a":1}')).toEqual({ a: 1 });
    expect(parseOrRaw('not json')).toBe('not json');
  });
});
