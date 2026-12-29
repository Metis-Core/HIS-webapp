import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Input from './input';
import PasswordInput from './password-input';

// There is no DOM environment, so this covers the first render; the toggle itself is one useState.
describe('PasswordInput', () => {
  const html = renderToStaticMarkup(
    createElement(PasswordInput, { label: 'New password', name: 'new-password', autoComplete: 'new-password' }),
  );

  it('starts hidden, with the label linked to the box and autofill kept', () => {
    expect(html).toContain('type="password"');
    expect(html).toContain('for="new-password"');
    expect(html).toContain('id="new-password"');
    expect(html).toContain('autoComplete="new-password"');
  });

  it('has a labelled eye button after the box', () => {
    expect(html).toMatch(/<\/?input[^>]*>\s*<button type="button"[^>]*aria-label="Show password"/);
    expect(html).not.toContain('aria-pressed');
  });

  it('switches off spelling aids', () => {
    expect(html).toContain('spellCheck="false"');
    expect(html).toContain('autoCapitalize="off"');
    expect(html).toContain('autoCorrect="off"');
  });

  it('is what Input renders for type="password"', () => {
    const viaInput = renderToStaticMarkup(createElement(Input, { label: 'Password', type: 'password' }));
    expect(viaInput).toContain('aria-label="Show password"');
    expect(renderToStaticMarkup(createElement(Input, { label: 'Email', type: 'email' }))).not.toContain('<button');
  });
});
