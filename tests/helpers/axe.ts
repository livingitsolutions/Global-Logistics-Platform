import axe from 'axe-core';

/**
 * Runs axe-core against a container. Colour-contrast is disabled because
 * jsdom does not compute styles; contrast is verified in the browser e2e
 * suite instead.
 */
export async function axeViolations(container: Element): Promise<string[]> {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  return results.violations.map((violation) => `${violation.id}: ${violation.help} (${String(violation.nodes.length)} nodes)`);
}
