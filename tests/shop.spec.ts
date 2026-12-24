import { expect, test } from '@playwright/test'

test.use({ reducedMotion: 'reduce' })

test.beforeEach(async ({ page }) => {
  await page.goto('./')
  await page.locator('html[data-ready]').waitFor()
})

test('Edit quantities, restore the bag and remove the last item', async ({ page }) => {
  const drawer = page.getByRole('dialog')
  const headerBag = page.locator('header .bag-button')
  const increase = drawer.getByRole('button', { name: 'Increase quantity' })
  const decrease = drawer.getByRole('button', { name: 'Decrease quantity' })
  await expect(page.locator('#shop .shop-name')).toHaveText([
    'Trappy plush',
    'Zippy plush',
    'Trappy coloring book',
    'Explorer T-shirt',
  ])
  await page.getByRole('button', { name: /Trappy plush/ }).click()
  await expect(decrease).toBeDisabled()
  await increase.click()
  await drawer.getByRole('button', { name: 'Add to bag · $56' }).click()
  await expect(drawer).toHaveAccessibleName('Your bag (2)')
  await increase.click()
  await expect(drawer.locator('.shop-total')).toContainText('$84 USD')
  await decrease.click()
  await page.reload()
  await expect(headerBag).toHaveAccessibleName('Bag (2)')
  await headerBag.click()
  await expect(drawer.locator('.shop-total')).toContainText('$56 USD')
  await expect(drawer.getByRole('group', { name: 'Trappy plush' })).toHaveText('2')
  await drawer.getByRole('button', { name: 'Remove Trappy plush' }).click()
  await expect(drawer.getByText('Your bag is empty')).toBeVisible()
  await expect(drawer.getByRole('button', { name: 'Checkout' })).toHaveCount(0)
  await drawer.getByRole('button', { name: 'Order history' }).click()
  await expect(drawer.getByText('No demo orders yet')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(headerBag).toHaveAccessibleName('Bag (0)')
})

test('Keep shirt sizes separate and merge repeated selections on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  const drawer = page.getByRole('dialog')
  const shirt = page.getByRole('button', { name: /Explorer T-shirt/ })
  const lines = drawer.getByRole('listitem')
  for (const size of ['M', '2XL', '2XL']) {
    await shirt.click()
    await expect(drawer.getByRole('radio')).toHaveCount(6)
    await expect(drawer.getByRole('radio', { name: 'M', exact: true })).toBeChecked()
    await drawer.getByRole('radio', { name: size, exact: true }).check()
    await drawer.getByRole('button', { name: 'Add to bag · $24' }).click()
    await drawer.getByRole('button', { name: 'Keep shopping' }).click()
  }
  await page.getByRole('button', { name: /Trappy coloring book/ }).click()
  await drawer.getByRole('button', { name: 'Add to bag · $12' }).click()
  await expect(drawer).toHaveAccessibleName('Your bag (4)')
  await expect(lines).toHaveCount(3)
  await expect(lines.filter({ hasText: 'Explorer T-shirt · M' })).toContainText('$24')
  await expect(lines.filter({ hasText: 'Explorer T-shirt · 2XL' })).toContainText('$48')
  await expect(drawer.locator('.shop-total')).toContainText('$84 USD')
  await drawer.getByRole('button', { name: 'Checkout' }).click()
  await expect(drawer.getByRole('radio', { name: /Pickup at Bellwater Pier/ })).toBeChecked()
  await expect(drawer.locator('.shop-total')).toContainText('$84 USD')
  await drawer.getByRole('radio', { name: /Ferry to Lillypad Junction/ }).check()
  await expect(drawer.locator('.shop-total')).toContainText('$88 USD')
  await expect(drawer.getByText(/No payment or real delivery/)).toBeVisible()
  const place = drawer.getByRole('button', { name: 'Place demo order' })
  await expect(place).toBeInViewport({ ratio: 1 })
  await place.click()
  await expect(drawer.getByText('Demo order placed!')).toBeVisible()
  const receipt = drawer.locator('.shop-confirm strong')
  await expect(receipt).toHaveText(/^#TJ-[A-Z0-9]+$/)
  const id = await receipt.innerText()
  await page.reload()
  await expect(page.locator('.shop-bag')).toHaveText('Your bag (0)')
  await page.locator('.shop-nav').getByRole('button', { name: 'Order history' }).click()
  await drawer.getByRole('button', { name: new RegExp(id) }).click()
  await expect(receipt).toHaveText(id)
  await expect(drawer.getByText('Ferry to Lillypad Junction')).toBeVisible()
  await expect(lines).toHaveCount(3)
  await expect(lines.filter({ hasText: 'Explorer T-shirt · 2XL' })).toContainText('2 × $24')
  await expect(drawer.locator('.shop-total')).toContainText('$88 USD')
  await expect(drawer.getByRole('button', { name: 'Place demo order' })).toHaveCount(0)
})

const translations = [
  [
    'es-MX',
    'Peluche de Zippy',
    'Finalizar compra',
    'Confirmar pedido de prueba',
    '¡Pedido de prueba confirmado!',
  ],
  ['pt-BR', 'Pelúcia do Zippy', 'Finalizar compra', 'Fazer pedido de teste', 'Pedido de teste confirmado!'],
  [
    'fil',
    'Zippy na plushie',
    'Mag-checkout',
    'Kumpirmahin ang demo order',
    'Kumpirmado na ang demo order!',
  ],
  [
    'fr',
    'Peluche Zippy',
    'Passer commande',
    'Confirmer la commande fictive',
    'Commande fictive confirmée !',
  ],
]

for (const [locale, product, checkout, submit, confirmation] of translations) {
  test(`Keep the bag and complete a free pickup in ${locale}`, async ({ page }) => {
    const drawer = page.getByRole('dialog')
    await page.getByRole('button', { name: /Zippy plush/ }).click()
    await drawer.getByRole('button', { name: 'Add to bag · $26' }).click()
    await drawer.getByRole('button', { name: 'Close' }).click()
    await page.locator('header .language > button').click()
    await page.locator(`header .language-list button[lang="${locale}"]`).click()
    await expect(page.locator('#shop .shop-grid').getByText(product)).toBeVisible()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await page.locator('header .bag-button').click()
    await expect(drawer.getByText(product)).toBeVisible()
    await drawer.getByRole('button', { name: checkout }).click()
    await expect(drawer.locator('.shop-total')).toContainText(/26\D+USD/)
    await drawer.getByRole('button', { name: submit }).click()
    await expect(drawer.getByRole('heading', { name: confirmation })).toBeVisible()
    await expect(drawer.getByText(product)).toBeVisible()
    await expect(drawer.locator('.shop-total')).toContainText(/26\D+USD/)
  })
}
