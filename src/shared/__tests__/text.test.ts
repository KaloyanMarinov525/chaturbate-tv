import { collapseWhitespace, decodeHtmlEntities, stripHtmlTags, toDisplayText } from '../text';

describe('decodeHtmlEntities', () => {
  it('decodes named entities case-insensitively', () => {
    expect(decodeHtmlEntities('Tom &amp; Jerry &LT;3 &quot;hi&quot;')).toBe('Tom & Jerry <3 "hi"');
  });

  it('decodes decimal and hexadecimal numeric entities', () => {
    expect(decodeHtmlEntities('it&#39;s &#x1F525; time')).toBe("it's 🔥 time");
  });

  it('leaves unknown or invalid entities untouched', () => {
    expect(decodeHtmlEntities('&bogus; &#0; &#x110000;')).toBe('&bogus; &#0; &#x110000;');
  });
});

describe('stripHtmlTags', () => {
  it('replaces tags with spaces', () => {
    expect(stripHtmlTags('<b>bold</b>text')).toBe(' bold text');
  });
});

describe('collapseWhitespace', () => {
  it('collapses runs of whitespace and trims', () => {
    expect(collapseWhitespace('  a \n\t b   c ')).toBe('a b c');
  });
});

describe('toDisplayText', () => {
  it('strips tags, decodes entities and collapses whitespace', () => {
    expect(toDisplayText('  <i>Goal</i>:\n  50 tokens &amp; more  ')).toBe(
      'Goal : 50 tokens & more',
    );
  });
});
