import { expect, test } from '@playwright/test'
import { locales, copy } from '../app/copy'
import { story } from '../app/story'

test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await page.locator('html[data-ready]').waitFor()
})

test('Navigate the carousel, watch, change audio, and open a character', async ({ page }) => {
  await expect(page.locator('video')).toHaveCount(0)
  await page.locator('.rail-controls .circle').last().click()
  await expect(page.locator('.rail-controls .circle').first()).toBeEnabled()
  await page.locator('.all-link').click()
  await expect(page.locator('.expanded .episode')).toHaveCount(6)
  await page.locator('.episode').first().click()
  const movie = page.locator('video')
  await expect
    .poll(() => movie.evaluate((el) => (el as HTMLVideoElement).currentTime), { timeout: 15000 })
    .toBeGreaterThan(0)
  await page.locator('.audio-select select').selectOption('fr')
  await expect(movie).toHaveAttribute('src', /1-fr.mp4$/)
  await expect(page.locator('.player-info h2')).toHaveText('Deux chacun')
  await page.locator('.player-nav .action').click()
  await expect(movie).toHaveAttribute('src', /2-fr.mp4$/)
  await page.keyboard.press('Escape')
  await expect(movie).toHaveCount(0)
  await page.locator('.people button').last().click()
  await expect(page.locator('.cast h2')).toHaveText('Ena')
  await page.locator('.cast .action').click()
  await expect(movie).toHaveAttribute('src', /4-fr.mp4$/)
  await page.locator('.close').click()
  await expect(page.locator('dialog[open]')).toHaveCount(0)
})

test('Load Hindi captions for the English soundtrack on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.locator('.menu-toggle').click()
  await page.locator('header a[href="#episodes"]').click()
  await expect(page.locator('.menu-toggle')).toHaveAttribute('aria-expanded', 'false')
  await page.locator('.episode').last().click()
  await page.locator('.audio-select select').selectOption('hi')
  await expect(page.locator('video')).toHaveAttribute('src', /6-hi.mp4$/)
  await expect
    .poll(
      () => page.locator('video').evaluate((el) => (el as HTMLVideoElement).textTracks[0]?.cues?.length),
      { timeout: 12000 },
    )
    .toBe(30)
  await expect
    .poll(() => page.locator('video').evaluate((el) => (el as HTMLVideoElement).textTracks[0].mode))
    .toBe('showing')
  await expect(page.locator('.player-nav .action')).toBeInViewport({ ratio: 1 })
  await page.locator('.player-nav .circle').click()
  await expect(page.locator('video')).toHaveAttribute('src', /5-en.mp4$/)
  await expect(page.locator('option[value="hi"]')).toHaveCount(0)
})

test('Bookmark the story and restore the language', async ({ page }) => {
  await page.locator('.language > button').click()
  await page.locator('.language-list [lang="pt-BR"]').click()
  await page.locator('.actions .secondary').click()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.reader h2')).toHaveText(story['pt-BR'][1].title)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await page.locator('.story-intro button').click()
  await expect(page.locator('.reader h2')).toHaveText(story['pt-BR'][1].title)
  await page.locator('.pages button').last().click()
  await page.locator('.turn .action').click()
  await page.locator('.actions .secondary').click()
  await expect(page.locator('.reader h2')).toHaveText(story['pt-BR'][0].title)
})

test('Select every language on a narrow phone and open each book page', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 360, height: 780 })
  for (const lang of locales) {
    await page.locator('.language > button').click()
    await page.locator('.language-list button[lang="' + lang + '"]').click()
    await expect(page.locator('.episode strong')).toHaveText(copy[lang].titles)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
    await page.locator('.actions .secondary').click()
    for (const chapter of story[lang]) {
      await expect(page.locator('.reader h2')).toHaveText(chapter.title)
      await expect(page.locator('.leaf p')).toHaveText(chapter.text)
      await page.locator('.reader img').evaluate((img) => (img as HTMLImageElement).decode())
      await page.locator('.turn .action').click()
    }
    await expect(page.locator('.reader')).toHaveCount(0)
  }
})
