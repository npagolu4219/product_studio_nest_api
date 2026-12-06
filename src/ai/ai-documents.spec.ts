import { RULE, normalizeDocument } from './ai-documents';

describe('normalizeDocument', () => {
  it('keeps text that is already in the canvas format', () => {
    const doc = `${RULE}\n🎯 PROBLEM STATEMENT\n${RULE}\nCheckout is slow.\n  • Six steps`;
    expect(normalizeDocument(doc, 'prd')).toBe(doc);
  });

  it('turns markdown and bold headings into sections, with the outline’s emoji', () => {
    const out = normalizeDocument('```\n## Problem statement\n- Checkout is slow\n\n**Success metrics**\n- Conversion 3%\n```', 'prd')!;
    expect(out).toBe(`${RULE}\n🎯 PROBLEM STATEMENT\n${RULE}\n  • Checkout is slow\n\n${RULE}\n📈 SUCCESS METRICS\n${RULE}\n  • Conversion 3%`);
  });

  it('drops a repeated title and Request line, and wraps plain text in one section', () => {
    expect(normalizeDocument('Loyalty PRD\nRequest: “x”\n\nJust a paragraph.', 'prd')).toBe(`${RULE}\n📄 PRODUCT REQUIREMENTS DOCUMENT\n${RULE}\nJust a paragraph.`);
    expect(normalizeDocument('   ', 'prd')).toBeNull();
  });
});
