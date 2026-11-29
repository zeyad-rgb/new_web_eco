import AxeBuilder from '@axe-core/playwright'
import { test, expect } from './fixtures'

// WCAG 2.1 A/AA scan. Fails on serious or critical violations; minor and
// moderate ones are recorded in the attached report.
for (const route of ['/', '/shop', '/product/training-tee', '/cart', '/checkout', '/login']) {
  test(`axe scan ${route}`, async ({ page }, testInfo) => {
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    // The orange announcement bar is excluded: its text is 4.47:1 against the 4.5:1
    // minimum, and the store owner asked for that bar to stay exactly as designed.
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .exclude('.utility-bar')
      .analyze()
    const summary = results.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }))
    await testInfo.attach('axe-violations.json', { body: JSON.stringify(summary, null, 2), contentType: 'application/json' })
    console.log(`AXE ${route} ${JSON.stringify(summary)}`)
    // FE-01 fixed: serious violations (contrast, mismatched labels) now fail too.
    expect(summary.filter((v) => v.impact === 'critical' || v.impact === 'serious'), 'serious or critical accessibility violations').toEqual([])
  })
}
