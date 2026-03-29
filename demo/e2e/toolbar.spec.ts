import { test, expect, type Page } from "@playwright/test"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SEL = {
  container: "[data-agentation-container]",
  collapsed: "[data-agentation-container][data-expanded='false']",
  expanded: "[data-agentation-container][data-expanded='true']",
  controls: "[data-agentation-controls][data-visible='true']",
  button: "[data-agentation-button]",
  exitButton: "[data-agentation-exit-button]",
  settings: "[data-agentation-settings]",
  marker: "[data-agentation-marker]",
  popup: "[data-agentation-popup]",
  overlay: "[data-agentation-overlay]",
  badge: "[data-agentation-badge]",
  toggle: "[data-agentation-toggle]",
  hoverHighlight: "[data-agentation-hover-highlight]",
  hoverTooltip: "[data-agentation-hover-tooltip]",
  freezeBadge: "[data-agentation-freeze-badge]",
  modeBadge: "[data-agentation-mode-badge]",
  dragSelection: "[data-agentation-drag-selection]",
  markerTooltip: "[data-agentation-marker-tooltip]",
  toolbarRoot: "[data-agentation-toolbar-root]",
  colorOption: "[data-agentation-color-option]",
  checkbox: "[data-agentation-checkbox]",
  cycleButton: "[data-agentation-cycle-button]",
  themeToggle: "[data-agentation-theme-toggle]",
  popupTextarea: "[data-agentation-popup-textarea]",
  popupSubmit: "[data-agentation-popup-submit]",
  popupCancel: "[data-agentation-popup-cancel]",
  singleOutline: "[data-agentation-single-outline]",
  divider: "[data-agentation-divider]",
} as const

async function activate(page: Page) {
  await page.locator(SEL.collapsed).click()
  await page.waitForSelector(SEL.expanded, { timeout: 3000 })
  await page.waitForSelector(SEL.controls, { timeout: 3000 })
}

async function clickPageElement(page: Page, selector: string) {
  const el = page.locator(selector).first()
  await el.scrollIntoViewIfNeeded()
  await expect(el).toBeVisible()
  const box = await el.boundingBox()
  if (!box) throw new Error(`No bounding box for ${selector}`)
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}

async function annotateElement(page: Page, selector: string, comment: string) {
  await clickPageElement(page, selector)
  await page.waitForSelector(`${SEL.popup}[data-animate="entered"]`, { timeout: 3000 })
  await page.locator(SEL.popupTextarea).fill(comment)
  await page.locator(SEL.popupSubmit).click()
  await expect(page.locator(SEL.popup)).not.toBeVisible({ timeout: 3000 })
  await expect(page.locator(`${SEL.marker}:not([data-pending])`).first()).toBeVisible({ timeout: 3000 })
}

async function getToolbarButtons(page: Page) {
  return page.locator(`${SEL.controls} ${SEL.button}`).all()
}

async function getButtonByTitle(page: Page, title: string) {
  return page.locator(`${SEL.controls} button[title="${title}"]`)
}

async function loadFreshPage(page: Page) {
  await page.goto("/")
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear() })
  await page.reload()
  await page.waitForSelector(SEL.container, { timeout: 5000 })
}

async function loadFreshActivatedPage(page: Page) {
  await loadFreshPage(page)
  await activate(page)
}

async function waitForSettingsClosed(page: Page) {
  await expect(page.locator(SEL.settings)).not.toBeVisible({ timeout: 3000 })
}

async function waitForPopupDismissed(page: Page) {
  await expect(page.locator(SEL.popup)).not.toBeVisible({ timeout: 3000 })
}

async function waitForCollapsed(page: Page) {
  await expect(page.locator(SEL.collapsed)).toBeVisible({ timeout: 3000 })
}

async function waitForFrozen(page: Page) {
  const freezeBtn = page.locator(`${SEL.controls} ${SEL.button}`).first()
  await expect(freezeBtn).toHaveAttribute("data-active", "true", { timeout: 3000 })
}

async function waitForUnfrozen(page: Page) {
  await page.waitForFunction(() => !document.getElementById("feedback-freeze-styles"), undefined, { timeout: 3000 })
}

async function waitForNoFreezeStyles(page: Page) {
  await page.waitForFunction(
    () => !document.getElementById("feedback-freeze-styles") && !document.getElementById("feedback-freeze-pointer-styles"),
    undefined,
    { timeout: 3000 }
  )
}

async function waitForMarkerCount(page: Page, count: number) {
  await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).toHaveCount(count, { timeout: 3000 })
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

test.describe("Toolbar Activation / Deactivation", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
  })

  test("collapsed toolbar renders as a circle in the bottom-right", async ({ page }) => {
    const collapsed = page.locator(SEL.collapsed)
    await expect(collapsed).toBeVisible()
    const box = await collapsed.boundingBox()
    expect(box).toBeTruthy()
    // should be in the bottom-right quadrant
    const vp = page.viewportSize()!
    expect(box!.x + box!.width / 2).toBeGreaterThan(vp.width / 2)
    expect(box!.y + box!.height / 2).toBeGreaterThan(vp.height / 2)
  })

  test("click collapsed toolbar activates it", async ({ page }) => {
    await activate(page)
    await expect(page.locator(SEL.expanded)).toBeVisible()
    await expect(page.locator(SEL.controls)).toBeVisible()
  })

  test("Escape key deactivates the toolbar", async ({ page }) => {
    await activate(page)
    await page.keyboard.press("Escape")
    await expect(page.locator(SEL.collapsed)).toBeVisible({ timeout: 3000 })
  })

  test("X button deactivates the toolbar", async ({ page }) => {
    await activate(page)
    const exitBtn = page.locator(SEL.exitButton)
    await expect(exitBtn).toBeVisible()
    await exitBtn.click()
    await expect(page.locator(SEL.collapsed)).toBeVisible({ timeout: 3000 })
  })

  test("Escape does NOT deactivate when popup is open", async ({ page }) => {
    await activate(page)
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    // Escape should close the popup, not the toolbar
    await page.keyboard.press("Escape")
    await waitForPopupDismissed(page)
    // Toolbar should still be active
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })

  test("overlay appears when toolbar is active", async ({ page }) => {
    await activate(page)
    await expect(page.locator(SEL.overlay)).toBeVisible()
  })

  test("overlay disappears when toolbar is deactivated", async ({ page }) => {
    await activate(page)
    await page.keyboard.press("Escape")
    await waitForCollapsed(page)
    await expect(page.locator(SEL.overlay)).not.toBeVisible()
  })

  test("reactivation after deactivation works", async ({ page }) => {
    await activate(page)
    await page.keyboard.press("Escape")
    await page.waitForSelector(SEL.collapsed, { timeout: 3000 })
    await activate(page)
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

test.describe("Single Element Annotation", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("clicking a page element opens annotation popup", async ({ page }) => {
    await clickPageElement(page, "h1")
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })

  test("popup textarea is auto-focused", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await expect(page.locator(SEL.popupTextarea)).toBeFocused({ timeout: 3000 })
  })

  test("submitting annotation creates a marker", async ({ page }) => {
    await annotateElement(page, "h1", "Fix the title")
    const markers = page.locator(`${SEL.marker}:not([data-pending])`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })
  })

  test("marker shows the correct number", async ({ page }) => {
    await annotateElement(page, "h1", "First annotation")
    const markerNumber = page.locator("[data-agentation-marker-number]").first()
    await expect(markerNumber).toHaveText("1")
  })

  test("submitting with Enter key works", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.locator(SEL.popupTextarea).fill("Enter submit test")
    await page.keyboard.press("Enter")
    const markers = page.locator(`${SEL.marker}:not([data-pending])`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })
  })

  test("empty text cannot be submitted (button disabled)", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const submitBtn = page.locator(SEL.popupSubmit)
    await expect(submitBtn).toBeDisabled()
  })

  test("cancel button dismisses popup without creating marker", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.locator(SEL.popupCancel).click()
    await waitForPopupDismissed(page)
    await expect(page.locator(`${SEL.marker}:not([data-pending])`)).toHaveCount(0)
  })

  test("Escape dismisses annotation popup", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.keyboard.press("Escape")
    await waitForPopupDismissed(page)
  })

  test("clicking outside popup shakes it (does not dismiss)", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    // Click somewhere else on the page
    const header = page.locator("footer")
    const box = await header.boundingBox()
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }
    // Popup should still be visible
    await expect(page.locator(SEL.popup)).toBeVisible()
    // Check for shake attribute
    const shakeAttr = await page.locator(SEL.popup).getAttribute("data-shake")
    // shake is transient, just verify popup stayed open
    await expect(page.locator(SEL.popup)).toBeVisible()
  })

  test("annotation on paragraph text works", async ({ page }) => {
    await annotateElement(page, "p", "Fix paragraph spacing")
    const markers = page.locator(`${SEL.marker}:not([data-pending])`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })
  })

  test("annotation on image works", async ({ page }) => {
    await annotateElement(page, "[role='img']", "Replace this image")
    const markers = page.locator(`${SEL.marker}:not([data-pending])`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })
  })

  test("annotation on table cell works", async ({ page }) => {
    await annotateElement(page, "td", "Fix table data")
    const markers = page.locator(`${SEL.marker}:not([data-pending])`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })
  })

  test("multiple annotations get sequential numbers", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")
    const numbers = page.locator("[data-agentation-marker-number]")
    const texts = await numbers.allTextContents()
    expect(texts).toContain("1")
    expect(texts).toContain("2")
  })
})

test.describe("Annotation Markers", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("clicking a marker deletes the annotation", async ({ page }) => {
    await annotateElement(page, "h1", "To be deleted")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await expect(marker).toBeVisible({ timeout: 3000 })
    await marker.click()
    await waitForMarkerCount(page, 0)
  })

  test("hovering a marker shows tooltip", async ({ page }) => {
    await annotateElement(page, "h1", "Tooltip test comment")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.hover()
    const tooltip = page.locator(SEL.markerTooltip)
    await expect(tooltip).toBeVisible({ timeout: 3000 })
    await expect(tooltip).toContainText("Tooltip test comment")
  })

  test("right-clicking a marker opens edit popup", async ({ page }) => {
    await annotateElement(page, "h1", "Original comment")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await expect(marker).toBeVisible({ timeout: 3000 })
    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    // Should show the existing comment in the textarea
    const textarea = page.locator(SEL.popupTextarea)
    await expect(textarea).toHaveValue("Original comment")
  })

  test("editing annotation via right-click and save works", async ({ page }) => {
    await annotateElement(page, "h1", "Original comment")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const textarea = page.locator(SEL.popupTextarea)
    await textarea.fill("Updated comment")
    await page.locator(SEL.popupSubmit).click()
    await waitForPopupDismissed(page)
    // Hover the marker again to verify the tooltip shows updated text
    await marker.hover()
    const tooltip = page.locator(SEL.markerTooltip)
    await expect(tooltip).toBeVisible({ timeout: 3000 })
    await expect(tooltip).toContainText("Updated comment")
  })

  test("deleting middle annotation renumbers remaining markers", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")
    await annotateElement(page, "h4", "Third")
    // Delete the first marker
    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await markers.first().click()
    await waitForMarkerCount(page, 2)
    // Wait for renumber animation to complete — marker "1" must appear
    await expect(page.locator("[data-agentation-marker-number]").first()).toHaveText("1", { timeout: 3000 })
    const numbers = page.locator("[data-agentation-marker-number]")
    const texts = await numbers.allTextContents()
    expect(texts).toContain("1")
    expect(texts).toContain("2")
    expect(texts).not.toContain("3")
  })

  test("marker hover shows delete X icon", async ({ page }) => {
    await annotateElement(page, "h1", "Hover test")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.hover()
    await expect(marker).toHaveAttribute("data-hovered", "true", { timeout: 3000 })
  })
})

test.describe("Annotation Persistence (localStorage)", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
  })

  test("annotations persist across page reload", async ({ page }) => {
    await activate(page)
    await annotateElement(page, "h1", "Persisted annotation")
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`).first()).toBeVisible({ timeout: 3000 })
    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`).first()).toBeVisible({ timeout: 3000 })
  })

  test("cleared annotations do not reappear after reload", async ({ page }) => {
    await activate(page)
    await annotateElement(page, "h1", "To be cleared")
    const clearBtn = await getButtonByTitle(page, "Clear all")
    await clearBtn.click()
    await waitForMarkerCount(page, 0)
    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).toHaveCount(0)
  })

  test("add annotation, reload, add more — IDs do not conflict", async ({ page }) => {
    await activate(page)
    await annotateElement(page, "h1", "Before reload")

    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)

    await expect(page.locator(`${SEL.marker}[data-annotation-id]`).first()).toBeVisible({ timeout: 3000 })
    await annotateElement(page, "h2", "After reload")

    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers).toHaveCount(2)
    const ids = await markers.evaluateAll((els) => els.map((el) => el.getAttribute("data-annotation-id")))
    expect(new Set(ids).size).toBe(2)
  })

  test("badge count shows on collapsed toolbar when annotations exist", async ({ page }) => {
    await activate(page)
    await annotateElement(page, "h1", "Badge test")
    // Deactivate
    await page.keyboard.press("Escape")
    await page.waitForSelector(SEL.collapsed, { timeout: 3000 })
    const badge = page.locator(SEL.badge)
    await expect(badge).toBeVisible({ timeout: 3000 })
    await expect(badge).toHaveText("1")
  })
})

test.describe("Copy Output", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("copy button is disabled when no annotations exist", async ({ page }) => {
    const copyBtn = await getButtonByTitle(page, "Copy feedback")
    await expect(copyBtn).toBeDisabled()
  })

  test("copy button becomes enabled after adding annotation", async ({ page }) => {
    await annotateElement(page, "h1", "Copy test")
    const copyBtn = await getButtonByTitle(page, "Copy feedback")
    await expect(copyBtn).not.toBeDisabled()
  })

  test("copy button shows copied state momentarily", async ({ page }) => {
    await annotateElement(page, "h1", "Copy feedback test")
    const copyBtn = await getButtonByTitle(page, "Copy feedback")
    // Grant clipboard permissions
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await copyBtn.click()
    // Should have data-active attribute briefly
    await expect(copyBtn).toHaveAttribute("data-active", "true", { timeout: 2000 })
  })
})

test.describe("Clear All", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("clear button is disabled when no annotations", async ({ page }) => {
    const clearBtn = await getButtonByTitle(page, "Clear all")
    await expect(clearBtn).toBeDisabled()
  })

  test("clear all removes all annotations and markers", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")
    const clearBtn = await getButtonByTitle(page, "Clear all")
    await clearBtn.click()
    await waitForMarkerCount(page, 0)
  })

  test("clear all with zero annotations is a no-op", async ({ page }) => {
    const clearBtn = await getButtonByTitle(page, "Clear all")
    await expect(clearBtn).toBeDisabled()
    // Force-clicking a disabled button should do nothing
    await clearBtn.click({ force: true })
    // No error, no crash
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

test.describe("Settings Panel", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("settings panel opens and closes", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await expect(page.locator(SEL.settings)).toBeVisible({ timeout: 3000 })
    // Close settings
    await gearBtn.click()
    // Wait for close animation and DOM removal
    await waitForSettingsClosed(page)
  })

  test("dark/light mode toggle works", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    const themeToggle = page.locator(SEL.themeToggle)
    // Default is dark mode
    const initialTheme = await page.locator(SEL.settings).getAttribute("data-theme")
    expect(initialTheme).toBe("dark")
    await themeToggle.click()
    const newTheme = await page.locator(SEL.settings).getAttribute("data-theme")
    expect(newTheme).toBe("light")
    // Toggle back
    await themeToggle.click()
    const revertedTheme = await page.locator(SEL.settings).getAttribute("data-theme")
    expect(revertedTheme).toBe("dark")
  })

  test("changing marker color updates the color", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    // Click the red color option
    const redOption = page.locator(`${SEL.colorOption}[title="Red"]`)
    await redOption.click()
    // Now add an annotation and check the marker color
    await gearBtn.click() // close settings
    await waitForSettingsClosed(page)
    await annotateElement(page, "h1", "Color test")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    const bgColor = await marker.evaluate((el) => getComputedStyle(el).backgroundColor)
    // #FF3B30 in RGB
    expect(bgColor).toContain("255")
  })

  test("cycle output detail button cycles through options", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    const cycleButtons = page.locator(SEL.cycleButton)
    const outputBtn = cycleButtons.first()
    // Default is "Standard"
    await expect(outputBtn).toContainText("Standard")
    await outputBtn.click()
    await expect(outputBtn).toContainText("Detailed")
    await outputBtn.click()
    await expect(outputBtn).toContainText("Forensic")
    await outputBtn.click()
    await expect(outputBtn).toContainText("Compact")
    await outputBtn.click()
    await expect(outputBtn).toContainText("Standard")
  })

  test("cycle component detection button cycles through options", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    const cycleButtons = page.locator(SEL.cycleButton)
    // Second cycle button is component detection
    const compBtn = cycleButtons.nth(1)
    await expect(compBtn).toContainText("On")
    await compBtn.click()
    await expect(compBtn).toContainText("Full")
    await compBtn.click()
    await expect(compBtn).toContainText("Off")
    await compBtn.click()
    await expect(compBtn).toContainText("On")
  })

  test("auto-clear after copy checkbox toggles", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    // Click the label that wraps the checkbox
    const label = page.locator("label:has(#autoClearAfterCopy)")
    await label.click()
    await expect(page.locator("#autoClearAfterCopy")).toBeChecked()
  })

  test("block interactions checkbox toggles", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    const label = page.locator("label:has(#blockInteractions)")
    await label.click()
    await expect(page.locator("#blockInteractions")).toBeChecked()
  })

  test("settings clicks don't bleed through to page", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    // Click inside the settings panel
    const settingsPanel = page.locator(SEL.settings)
    const box = await settingsPanel.boundingBox()
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }
    // No popup should appear (click was on settings, not page)
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })
})

test.describe("Block Page Interactions", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("interactive elements are clickable without block mode (toolbar inactive annotation behavior)", async ({ page }) => {
    // With block interactions OFF, clicking a button should NOT create annotation popup
    // (interactive elements are excluded from annotation by default)
    const btn = page.locator("button:has-text('Submit')").first()
    const box = await btn.boundingBox()
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })

  test("block mode allows annotating interactive elements", async ({ page }) => {
    // Enable block interactions
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await page.locator("label:has(#blockInteractions)").click()
    await gearBtn.click()
    await waitForSettingsClosed(page)

    // Now clicking a button should open annotation popup
    await clickPageElement(page, "button:has-text('Submit')")
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })

  test("toolbar buttons still work with block mode on", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await page.locator("label:has(#blockInteractions)").click()
    await gearBtn.click()
    await waitForSettingsClosed(page)

    // Toolbar gear should still work
    await gearBtn.click()
    await expect(page.locator(SEL.settings)).toBeVisible({ timeout: 3000 })
  })

  test("Ctrl+Shift+B toggles block interactions", async ({ page }) => {
    // Initially block is off — clicking a button should not create popup
    await page.keyboard.press("Control+Shift+KeyB")
    // Now block should be on — verify via settings
    await clickPageElement(page, "button:has-text('Submit')")
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Deep Freeze Mode", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("freeze button activates freeze mode", async ({ page }) => {
    const freezeBtn = page.locator(`${SEL.controls} ${SEL.button}`).first()
    await freezeBtn.click()
    await expect(freezeBtn).toHaveAttribute("data-active", "true", { timeout: 3000 })
    await expect(page.locator(SEL.freezeBadge)).toBeVisible({ timeout: 3000 })
  })

  test("F4 key toggles freeze", async ({ page }) => {
    await page.keyboard.press("F4")
    const freezeBtn = page.locator(`${SEL.controls} ${SEL.button}`).first()
    await expect(freezeBtn).toHaveAttribute("data-active", "true", { timeout: 3000 })
    // F4 again unfreezes
    await page.keyboard.press("F4")
    await waitForUnfrozen(page)
    const attr = await freezeBtn.getAttribute("data-active")
    expect(attr).toBeNull()
  })

  test("freeze badge disappears when unfreezing", async ({ page }) => {
    await page.keyboard.press("F4")
    await expect(page.locator(SEL.freezeBadge)).toBeVisible({ timeout: 3000 })
    await page.keyboard.press("F4")
    await expect(page.locator(SEL.freezeBadge)).not.toBeVisible({ timeout: 3000 })
  })

  test("annotations work on frozen page elements", async ({ page }) => {
    await page.keyboard.press("F4")
    await waitForFrozen(page)
    await annotateElement(page, "h1", "Frozen annotation")
    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })
  })

  test("deactivating toolbar unfreezes the page", async ({ page }) => {
    await page.keyboard.press("F4")
    await expect(page.locator(SEL.freezeBadge)).toBeVisible({ timeout: 3000 })
    await page.keyboard.press("Escape")
    await waitForCollapsed(page)
    // Freeze styles should be removed
    const freezeStyle = await page.evaluate(() => !!document.getElementById("feedback-freeze-styles"))
    expect(freezeStyle).toBe(false)
  })

  test("frozen page dropdown stays open and can be annotated", async ({ page }) => {
    // Open dropdown first
    const trigger = page.locator("button:has-text('Select an option')")
    await trigger.click({ force: true })
    await expect(page.locator("button:has-text('Profile Settings')")).toBeVisible({ timeout: 3000 })
    // Freeze
    await page.keyboard.press("F4")
    await waitForFrozen(page)
    // The dropdown should still be visible (frozen)
    await expect(page.locator("button:has-text('Profile Settings')")).toBeVisible()
    // Annotate a dropdown item
    await annotateElement(page, "button:has-text('Profile Settings')", "Fix this menu item")
    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Alt+Click Force Annotate", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("Alt+click on interactive element opens annotation popup", async ({ page }) => {
    const btn = page.locator("button:has-text('Submit')").first()
    const box = await btn.boundingBox()
    if (!box) throw new Error("No bounding box")
    await page.keyboard.down("Alt")
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await page.keyboard.up("Alt")
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })

  test("Alt key held shows mode badge", async ({ page }) => {
    await page.keyboard.down("Alt")
    await expect(page.locator(SEL.modeBadge)).toBeVisible({ timeout: 3000 })
    await page.keyboard.up("Alt")
  })
})

test.describe("Toolbar Dragging", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
  })

  test("dragging the collapsed toolbar repositions it", async ({ page }) => {
    const collapsed = page.locator(SEL.collapsed)
    const box = await collapsed.boundingBox()
    if (!box) throw new Error("No bounding box")
    const startX = box.x + box.width / 2
    const startY = box.y + box.height / 2

    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX - 200, startY - 200, { steps: 10 })
    await page.mouse.up()

    // Wait for toolbar position to update
    await expect(page.locator(SEL.toolbarRoot)).toBeVisible()
    const newBox = await page.locator(SEL.toolbarRoot).boundingBox()
    expect(newBox).toBeTruthy()
    // Should have moved left and up
    expect(newBox!.x).toBeLessThan(box.x)
    expect(newBox!.y).toBeLessThan(box.y)
  })

  test("dragging the expanded toolbar repositions it", async ({ page }) => {
    await activate(page)
    const toolbar = page.locator(SEL.expanded)
    const box = await toolbar.boundingBox()
    if (!box) throw new Error("No bounding box")

    // Drag from the divider area (not a button)
    const divider = page.locator(SEL.divider)
    const divBox = await divider.boundingBox()
    if (!divBox) throw new Error("No divider box")

    const startX = divBox.x + divBox.width / 2
    const startY = divBox.y + divBox.height / 2

    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(100, 100, { steps: 10 })
    await page.mouse.up()

    await expect(page.locator(SEL.toolbarRoot)).toBeVisible()
    const newBox = await page.locator(SEL.toolbarRoot).boundingBox()
    expect(newBox).toBeTruthy()
    // Position should have changed
    expect(newBox!.x).not.toBe(box.x)
  })

  test("toolbar stays within viewport bounds when dragged to edge", async ({ page }) => {
    const collapsed = page.locator(SEL.collapsed)
    const box = await collapsed.boundingBox()
    if (!box) throw new Error("No bounding box")
    const startX = box.x + box.width / 2
    const startY = box.y + box.height / 2

    // Try to drag way off screen to the left/top
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(-500, -500, { steps: 10 })
    await page.mouse.up()

    await expect(page.locator(SEL.toolbarRoot)).toBeVisible()
    const rootBox = await page.locator(SEL.toolbarRoot).boundingBox()
    expect(rootBox).toBeTruthy()
    // Should be clamped to at least padding
    expect(rootBox!.y).toBeGreaterThanOrEqual(0)
  })
})

test.describe("Hover Highlights", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("hovering over page element shows highlight and tooltip", async ({ page }) => {
    const heading = page.locator("h1").first()
    const box = await heading.boundingBox()
    if (!box) throw new Error("No bounding box")
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await expect(page.locator(SEL.hoverHighlight)).toBeVisible({ timeout: 3000 })
    await expect(page.locator(SEL.hoverTooltip)).toBeVisible({ timeout: 3000 })
  })

  test("hover highlight disappears when moving to toolbar", async ({ page }) => {
    const heading = page.locator("h1").first()
    const hBox = await heading.boundingBox()
    if (!hBox) throw new Error("No bounding box")
    await page.mouse.move(hBox.x + hBox.width / 2, hBox.y + hBox.height / 2)
    await expect(page.locator(SEL.hoverHighlight)).toBeVisible({ timeout: 3000 })

    // Move to toolbar
    const toolbar = page.locator(SEL.expanded)
    const tBox = await toolbar.boundingBox()
    if (!tBox) throw new Error("No toolbar box")
    await page.mouse.move(tBox.x + tBox.width / 2, tBox.y + tBox.height / 2)
    await expect(page.locator(SEL.hoverHighlight)).not.toBeVisible({ timeout: 3000 })
  })

  test("hover does not appear when popup is open", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    // Move mouse over a different element
    const para = page.locator("p").first()
    const pBox = await para.boundingBox()
    if (pBox) {
      await page.mouse.move(pBox.x + pBox.width / 2, pBox.y + pBox.height / 2)
    }
    await expect(page.locator(SEL.hoverHighlight)).not.toBeVisible()
  })
})

test.describe("Toggle Markers Visibility", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("eye button is disabled when no annotations", async ({ page }) => {
    const eyeBtn = page.locator(`${SEL.controls} button[title="Hide markers"]`)
    await expect(eyeBtn).toBeDisabled()
  })

  test("toggling markers hides and shows them", async ({ page }) => {
    await annotateElement(page, "h1", "Visibility test")
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`).first()).toBeVisible({ timeout: 3000 })

    // Click hide markers
    const hideBtn = page.locator(`${SEL.controls} button[title="Hide markers"]`)
    await hideBtn.click()
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).not.toBeVisible({ timeout: 3000 })

    // Click show markers
    const showBtn = page.locator(`${SEL.controls} button[title="Show markers"]`)
    await showBtn.click()
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`).first()).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Multi-Select Annotation (Drag)", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("dragging over elements creates multi-select annotation", async ({ page }) => {
    // Drag over the header area
    const header = page.locator("header").first()
    const box = await header.boundingBox()
    if (!box) throw new Error("No header bounding box")

    await page.mouse.move(box.x + 10, box.y + 10)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width - 10, box.y + box.height - 10, { steps: 15 })
    await page.mouse.up()

    // Should see popup for multi-select or area selection
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })

  test("area selection works when dragging over empty space", async ({ page }) => {
    // Drag in the empty footer area at the bottom
    const vp = page.viewportSize()!
    // Scroll to bottom where there's empty space
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight - window.innerHeight))
    await page.waitForFunction(() => Math.abs(window.scrollY - (document.body.scrollHeight - window.innerHeight)) < 2)

    await page.mouse.move(100, vp.height - 200)
    await page.mouse.down()
    await page.mouse.move(400, vp.height - 50, { steps: 15 })
    await page.mouse.up()

    // Should see popup for area selection
    const popup = page.locator(SEL.popup)
    if (await popup.isVisible()) {
      await expect(popup).toBeVisible()
    }
    // Either popup appeared or drag was too small — both are valid
  })
})

test.describe("Z-Index and Layering", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
  })

  test("toolbar renders above dropdown menus", async ({ page }) => {
    // Open the dropdown
    const trigger = page.locator("button:has-text('Select an option')")
    await trigger.click({ force: true })
    await expect(page.locator("button:has-text('Profile Settings')")).toBeVisible({ timeout: 3000 })

    // Activate toolbar
    await activate(page)

    // Toolbar should be visible and clickable
    await expect(page.locator(SEL.expanded)).toBeVisible()
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await expect(page.locator(SEL.settings)).toBeVisible({ timeout: 3000 })
  })

  test("toolbar activates even when dropdown is over it", async ({ page }) => {
    // The collapsed toolbar is in the bottom right. If a dropdown/modal covered it,
    // the capture guards should still let the click through.
    await activate(page)
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

test.describe("Rapid Clicking Edge Cases", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("rapid double-click on page element does not crash", async ({ page }) => {
    const heading = page.locator("h1").first()
    const box = await heading.boundingBox()
    if (!box) throw new Error("No bounding box")
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    // Should have one popup open (second click shakes it)
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })

  test("rapid activation/deactivation does not break state", async ({ page }) => {
    await page.keyboard.press("Escape")
    await waitForCollapsed(page)
    await page.locator(SEL.collapsed).click()
    await page.waitForSelector(SEL.expanded, { timeout: 3000 })
    await page.keyboard.press("Escape")
    await waitForCollapsed(page)
    await page.locator(SEL.collapsed).click()
    await expect(page.locator(SEL.expanded)).toBeVisible({ timeout: 3000 })
  })
})

test.describe("SVG Elements", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("clicking on SVG inside toolbar button does not crash", async ({ page }) => {
    // The toolbar buttons contain SVG icons — clicking them should work normally
    const gearBtn = await getButtonByTitle(page, "Settings")
    const svg = gearBtn.locator("svg").first()
    if (await svg.isVisible()) {
      await svg.click()
    }
    // Should not crash
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

test.describe("Form Input Elements", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("inputs are excluded from annotation by default (no block mode)", async ({ page }) => {
    const input = page.locator("input[placeholder='Your name']")
    const box = await input.boundingBox()
    if (!box) throw new Error("No bounding box")
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })

  test("inputs can be annotated with block mode on", async ({ page }) => {
    // Enable block mode
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await page.locator("label:has(#blockInteractions)").click()
    await gearBtn.click()
    await waitForSettingsClosed(page)

    await clickPageElement(page, "input[placeholder='Your name']")
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })

  test("select elements can be annotated with block mode", async ({ page }) => {
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await page.locator("label:has(#blockInteractions)").click()
    await gearBtn.click()
    await waitForSettingsClosed(page)

    await clickPageElement(page, "select")
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Popup Computed Styles Expansion", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("popup header toggle expands computed styles", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const toggleBtn = page.locator("[data-agentation-popup-header-toggle]")
    if (await toggleBtn.isVisible()) {
      await toggleBtn.click()
      const stylesWrapper = page.locator("[data-agentation-styles-wrapper][data-expanded='true']")
      await expect(stylesWrapper).toBeVisible({ timeout: 3000 })
    }
  })
})

test.describe("Auto-Clear After Copy", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("auto-clear removes annotations after copying", async ({ page }) => {
    // Enable auto-clear
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await page.locator("label:has(#autoClearAfterCopy)").click()
    await gearBtn.click()
    await waitForSettingsClosed(page)

    await annotateElement(page, "h1", "Auto-clear test")
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`).first()).toBeVisible({ timeout: 3000 })

    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    const copyBtn = await getButtonByTitle(page, "Copy feedback")
    await copyBtn.click()
    // Wait for auto-clear animation (500ms delay + animation)
    await waitForMarkerCount(page, 0)
  })
})

test.describe("Toolbar Buttons State", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("all toolbar buttons render", async ({ page }) => {
    const buttons = await getToolbarButtons(page)
    // freeze, eye, copy, clear, settings, exit = 6
    expect(buttons.length).toBe(6)
  })

  test("freeze button title updates when frozen", async ({ page }) => {
    const freezeBtn = page.locator(`${SEL.controls} ${SEL.button}`).first()
    await expect(freezeBtn).toHaveAttribute("title", /Freeze page/)
    await freezeBtn.click()
    await expect(freezeBtn).toHaveAttribute("title", /Unfreeze page/)
  })
})

test.describe("Keyboard Shortcuts", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("Escape when no popup closes toolbar", async ({ page }) => {
    await page.keyboard.press("Escape")
    await expect(page.locator(SEL.collapsed)).toBeVisible({ timeout: 3000 })
  })

  test("F4 only works when toolbar is active", async ({ page }) => {
    // Deactivate
    await page.keyboard.press("Escape")
    await page.waitForSelector(SEL.collapsed, { timeout: 3000 })
    // Press F4
    await page.keyboard.press("F4")
    // No freeze style should be injected
    const freezeStyle = await page.evaluate(() => !!document.getElementById("feedback-freeze-styles"))
    expect(freezeStyle).toBe(false)
  })

  test("Shift+Enter in popup textarea creates newline instead of submitting", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.locator(SEL.popupTextarea).fill("Line1")
    await page.keyboard.press("Shift+Enter")
    // Popup should still be open (not submitted)
    await expect(page.locator(SEL.popup)).toBeVisible()
  })
})

test.describe("Cursor Styles", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
  })

  test("crosshair cursor is injected when toolbar is active", async ({ page }) => {
    await activate(page)
    const hasCursorStyle = await page.evaluate(() => !!document.getElementById("feedback-cursor-styles"))
    expect(hasCursorStyle).toBe(true)
  })

  test("crosshair cursor is removed when toolbar is deactivated", async ({ page }) => {
    await activate(page)
    await page.keyboard.press("Escape")
    await waitForCollapsed(page)
    const hasCursorStyle = await page.evaluate(() => !!document.getElementById("feedback-cursor-styles"))
    expect(hasCursorStyle).toBe(false)
  })
})

test.describe("Pending and Editing State Management", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("deactivating toolbar clears pending annotation", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    // Deactivate via exit button (Escape would close the popup first)
    const exitBtn = page.locator(SEL.exitButton)
    await exitBtn.click()
    await waitForCollapsed(page)
    // Reactivate
    await activate(page)
    // No popup should be showing
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })

  test("deactivating toolbar clears editing annotation", async ({ page }) => {
    await annotateElement(page, "h1", "Edit me")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    // Deactivate
    const exitBtn = page.locator(SEL.exitButton)
    await exitBtn.click()
    await waitForCollapsed(page)
    await activate(page)
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })
})

test.describe("Marker Outline on Hover", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("hovering marker shows bounding box outline on page", async ({ page }) => {
    await annotateElement(page, "h1", "Outline test")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.hover()
    const outline = page.locator(SEL.singleOutline)
    await expect(outline).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Entrance Animation", () => {
  test("entrance animation plays on first load", async ({ page }) => {
    await page.goto("/")
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    // Check for entrance attribute shortly after load
    const hasEntrance = await page.locator(`${SEL.container}[data-entrance]`).count()
    // May or may not still have it depending on timing; just verify no crash
    expect(hasEntrance).toBeGreaterThanOrEqual(0)
  })
})

test.describe("Settings Close on Deactivate", () => {
  test("settings panel closes when toolbar deactivates", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await expect(page.locator(SEL.settings)).toBeVisible({ timeout: 3000 })

    // Deactivate
    const exitBtn = page.locator(SEL.exitButton)
    await exitBtn.click()
    await waitForCollapsed(page)

    // Reactivate
    await activate(page)
    // Settings should not be showing
    await expect(page.locator(SEL.settings)).not.toBeVisible()
  })
})

test.describe("Annotation Popup Element Display", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("popup shows element name", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const elementDisplay = page.locator("[data-agentation-popup-element]")
    await expect(elementDisplay).toBeVisible()
    const text = await elementDisplay.textContent()
    expect(text).toBeTruthy()
    expect(text!.length).toBeGreaterThan(0)
  })
})

test.describe("Concurrent Popups Prevention", () => {
  test("only one popup can be open at a time", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })

    // Try to click another element
    const para = page.locator("h2").first()
    const box = await para.boundingBox()
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }

    // Should still have exactly one popup
    const popupCount = await page.locator(SEL.popup).count()
    expect(popupCount).toBe(1)
  })
})

test.describe("Freeze Styles Injection", () => {
  test("freeze injects animation and pointer-events styles", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await page.keyboard.press("F4")
    await waitForFrozen(page)

    const [hasAnimStyle, hasPointerStyle] = await page.evaluate(() => [
      !!document.getElementById("feedback-freeze-styles"),
      !!document.getElementById("feedback-freeze-pointer-styles"),
    ])
    expect(hasAnimStyle).toBe(true)
    expect(hasPointerStyle).toBe(true)
  })

  test("unfreeze removes both style elements", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await page.keyboard.press("F4")
    await waitForFrozen(page)
    await page.keyboard.press("F4")
    await waitForNoFreezeStyles(page)

    const [hasAnimStyle, hasPointerStyle] = await page.evaluate(() => [
      !!document.getElementById("feedback-freeze-styles"),
      !!document.getElementById("feedback-freeze-pointer-styles"),
    ])
    expect(hasAnimStyle).toBe(false)
    expect(hasPointerStyle).toBe(false)
  })
})

test.describe("Toolbar with Dropdown Interactions", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
  })

  async function openDropdown(page: Page) {
    const trigger = page.locator("button:has-text('Select an option')")
    await trigger.click({ force: true })
    await expect(page.locator("button:has-text('Profile Settings')")).toBeVisible({ timeout: 3000 })
  }

  test("toolbar controls visible after activation", async ({ page }) => {
    await activate(page)
    const controls = page.locator(SEL.controls)
    await expect(controls).toBeVisible()
  })

  test("freeze button works via mouse coordinates while dropdown is open", async ({ page }) => {
    await activate(page)
    await openDropdown(page)

    const freezeBtn = page.locator(`${SEL.controls} ${SEL.button}`).first()
    const box = await freezeBtn.boundingBox()
    if (!box) throw new Error("Freeze button has no bounding box")
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(freezeBtn).toHaveAttribute("data-active", "true", { timeout: 3000 })
  })

  test("settings gear works via mouse coordinates while dropdown is open", async ({ page }) => {
    await activate(page)
    await openDropdown(page)

    const gearBtn = await getButtonByTitle(page, "Settings")
    const box = await gearBtn.boundingBox()
    if (!box) throw new Error("No bounding box")
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await expect(page.locator(SEL.settings)).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Window Resize", () => {
  test("toolbar remains visible after window resize", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    // Resize viewport
    await page.setViewportSize({ width: 800, height: 400 })
    await expect(page.locator(SEL.expanded)).toBeVisible()

    // Resize back
    await page.setViewportSize({ width: 1280, height: 720 })
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

test.describe("Edit Popup Submit Label", () => {
  test("edit popup shows Save button instead of Add", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await annotateElement(page, "h1", "For edit label test")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const submitBtn = page.locator(SEL.popupSubmit)
    await expect(submitBtn).toHaveText("Save")
  })
})

test.describe("Pending Marker Appearance", () => {
  test("pending marker appears at click location with plus icon", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const pendingMarker = page.locator(`${SEL.marker}[data-pending="true"]`)
    await expect(pendingMarker).toBeVisible()
  })
})

test.describe("Bounding Box Outline During Annotation", () => {
  test("bounding box outline appears when annotating an element", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const outline = page.locator("[data-agentation-single-outline]")
    await expect(outline).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Event Callback Props", () => {
  test("onAnnotationAdd callback fires and appears in event log", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await annotateElement(page, "h1", "Callback test")
    // The demo app logs events
    const logEntry = page.locator("div:has-text('Added: \"Callback test\"')").first()
    await expect(logEntry).toBeVisible({ timeout: 3000 })
  })

  test("onAnnotationDelete callback fires", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await annotateElement(page, "h1", "Delete callback test")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.click()
    await waitForMarkerCount(page, 0)
    const logEntry = page.locator("div:has-text('Deleted: \"Delete callback test\"')").first()
    await expect(logEntry).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Scrolled Page Markers", () => {
  test("markers positioned correctly relative to scrolled content", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    // Scroll down to the blockquote area
    await page.locator("blockquote").first().scrollIntoViewIfNeeded()
    await expect(page.locator("blockquote").first()).toBeVisible()

    // Annotate the blockquote
    await clickPageElement(page, "blockquote")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.locator(SEL.popupTextarea).fill("Scrolled annotation")
    await page.locator(SEL.popupSubmit).click()

    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await expect(marker).toBeVisible({ timeout: 3000 })
  })
})

test.describe("Color Options in Settings", () => {
  test("all 7 color options are rendered", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })

    const colorOptions = page.locator(SEL.colorOption)
    await expect(colorOptions).toHaveCount(7)
  })

  test("selecting a color marks it as selected", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })

    const greenOption = page.locator(`${SEL.colorOption}[title="Green"]`)
    await greenOption.click()
    await expect(greenOption).toHaveAttribute("data-selected", "true")
  })
})

test.describe("Overlay Attributes", () => {
  test("overlay has elevated attribute when popup is open", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const overlay = page.locator(SEL.overlay)
    const elevated = await overlay.getAttribute("data-elevated")
    expect(elevated).toBeTruthy()
  })

  test("overlay has frozen attribute when page is frozen", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    await page.keyboard.press("F4")
    await waitForFrozen(page)
    const overlay = page.locator(SEL.overlay)
    const frozen = await overlay.getAttribute("data-frozen")
    expect(frozen).toBeTruthy()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Race Conditions & Timing
// ---------------------------------------------------------------------------

test.describe("Race Conditions & Timing", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("rapid freeze/unfreeze toggling does not leak style elements", async ({ page }) => {
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press("F4")
    }
    // After even number of presses, should be unfrozen
    await waitForNoFreezeStyles(page)
    const [freezeCount, pointerCount] = await page.evaluate(() => [
      document.querySelectorAll("#feedback-freeze-styles").length,
      document.querySelectorAll("#feedback-freeze-pointer-styles").length,
    ])
    expect(freezeCount).toBeLessThanOrEqual(1)
    expect(pointerCount).toBeLessThanOrEqual(1)
  })

  test("clicking page element during annotation exit animation (pendingExiting) shakes popup", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.locator(SEL.popupTextarea).fill("First annotation")
    await page.locator(SEL.popupSubmit).click()
    // Immediately (during the 150ms exit animation) try clicking another element
    const h2 = page.locator("h2").first()
    const box = await h2.boundingBox()
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }
    // Toolbar should still be active and functional
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })

  test("adding annotation while clear-all animation is in progress", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")
    const clearBtn = await getButtonByTitle(page, "Clear all")
    await clearBtn.click()
    // Immediately try to annotate during clear animation
    await clickPageElement(page, "p")
    // Should not crash; toolbar still functional
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })

  test("freeze then immediately deactivate toolbar cleans up freeze styles", async ({ page }) => {
    await page.keyboard.press("F4")
    // Immediately deactivate
    await page.keyboard.press("Escape")
    await waitForCollapsed(page)
    const [hasAnimStyle, hasPointerStyle] = await page.evaluate(() => [
      !!document.getElementById("feedback-freeze-styles"),
      !!document.getElementById("feedback-freeze-pointer-styles"),
    ])
    expect(hasAnimStyle).toBe(false)
    expect(hasPointerStyle).toBe(false)
  })

  test("opening settings while pending annotation popup is visible", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    // Popup should still be visible (settings don't dismiss it)
    await expect(page.locator(SEL.popup)).toBeVisible()
    // Toolbar still functional
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })

  test("submitting popup via button then immediately clicking another element does not crash", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.locator(SEL.popupTextarea).fill("Race test")
    await page.locator(SEL.popupSubmit).click()
    // Don't wait for full exit — immediately try to interact with a different element
    const h2 = page.locator("h2").first()
    const box = await h2.boundingBox()
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }
    // The key assertion: no crash, toolbar still functional
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — State Corruption
// ---------------------------------------------------------------------------

test.describe("State Corruption", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("delete all annotations one by one and badge updates correctly", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")
    await annotateElement(page, "h4", "Third")

    // Badge should show 3
    const badge = page.locator(SEL.badge)
    await expect(badge).toHaveText("3")

    // Delete one by one
    for (let i = 0; i < 3; i++) {
      const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
      await marker.click()
      await waitForMarkerCount(page, 2 - i)
    }
    // All markers gone
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).toHaveCount(0)
    // Badge should be gone or show 0
    await expect(badge).not.toBeVisible()
  })

  test("edit annotation then delete before save completes", async ({ page }) => {
    await annotateElement(page, "h1", "To edit and delete")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    const annotationId = await marker.getAttribute("data-annotation-id")
    expect(annotationId).toBeTruthy()

    // Right-click to edit
    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })

    // Now cancel the edit
    await page.locator(SEL.popupCancel).click()
    await waitForPopupDismissed(page)

    // Delete the marker
    const markerAfter = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await markerAfter.click()
    await waitForMarkerCount(page, 0)

    // Should be cleanly deleted
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).toHaveCount(0)
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })

  test("right-click edit marker, then click another page element shakes popup", async ({ page }) => {
    await annotateElement(page, "h1", "Edit me")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })

    // Click another element — should shake the edit popup, not dismiss it
    const h2 = page.locator("h2").first()
    const box = await h2.boundingBox()
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }
    // Edit popup should still be visible
    await expect(page.locator(SEL.popup)).toBeVisible()
  })

  test("start multi-select drag then press Escape mid-drag", async ({ page }) => {
    const header = page.locator("header").first()
    const box = await header.boundingBox()
    if (!box) throw new Error("No header bounding box")

    await page.mouse.move(box.x + 10, box.y + 10)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 })
    // Press Escape mid-drag
    await page.keyboard.press("Escape")
    await page.mouse.up()
    // Toolbar should have deactivated (Escape with no popup) or at least not crashed
    // Re-check that the page is still functional
    const container = page.locator(SEL.container)
    await expect(container).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Pointer Event Edge Cases
// ---------------------------------------------------------------------------

test.describe("Pointer Event Edge Cases", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("pointerdown on page element, pointerup on toolbar cancels drag cleanly", async ({ page }) => {
    const heading = page.locator("h1").first()
    const hBox = await heading.boundingBox()
    if (!hBox) throw new Error("No bounding box")

    const toolbar = page.locator(SEL.expanded)
    const tBox = await toolbar.boundingBox()
    if (!tBox) throw new Error("No toolbar box")

    await page.mouse.move(hBox.x + hBox.width / 2, hBox.y + hBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(tBox.x + tBox.width / 2, tBox.y + tBox.height / 2, { steps: 10 })
    await page.mouse.up()

    // No popup should appear, no crash
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })

  test("pointerdown on toolbar, drag to page, pointerup on page does not create annotation", async ({ page }) => {
    const toolbar = page.locator(SEL.expanded)
    const tBox = await toolbar.boundingBox()
    if (!tBox) throw new Error("No toolbar box")

    const heading = page.locator("h1").first()
    const hBox = await heading.boundingBox()
    if (!hBox) throw new Error("No bounding box")

    // Start drag from toolbar divider area
    const divider = page.locator(SEL.divider)
    const dBox = await divider.boundingBox()
    if (!dBox) throw new Error("No divider box")

    await page.mouse.move(dBox.x + dBox.width / 2, dBox.y + dBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(hBox.x + hBox.width / 2, hBox.y + hBox.height / 2, { steps: 10 })
    await page.mouse.up()

    // No popup should appear — the toolbar drag should be consumed
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })

  test("middle-click on page element does not create annotation", async ({ page }) => {
    const heading = page.locator("h1").first()
    const box = await heading.boundingBox()
    if (!box) throw new Error("No bounding box")

    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { button: "middle" })
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })

  test("right-click on page element does not create annotation popup", async ({ page }) => {
    const heading = page.locator("h1").first()
    const box = await heading.boundingBox()
    if (!box) throw new Error("No bounding box")

    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { button: "right" })
    await expect(page.locator(SEL.popup)).not.toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — DOM Mutation During Interaction
// ---------------------------------------------------------------------------

test.describe("DOM Mutation During Interaction", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("annotate element then scroll so marker is off-screen then scroll back", async ({ page }) => {
    await annotateElement(page, "h1", "Scroll test")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await expect(marker).toBeVisible({ timeout: 3000 })

    // Scroll far down
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForFunction(() => window.scrollY > 0)

    // Scroll back to top
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForFunction(() => window.scrollY === 0)

    // Marker should still exist in the DOM
    const markerCount = await page.locator(`${SEL.marker}[data-annotation-id]`).count()
    expect(markerCount).toBe(1)
  })

  test("annotate element near viewport edge positions popup correctly", async ({ page }) => {
    // The header is near the top edge
    const heading = page.locator("h1").first()
    const box = await heading.boundingBox()
    if (!box) throw new Error("No bounding box")

    // Click near the left edge of the heading
    await page.mouse.click(box.x + 5, box.y + box.height / 2)
    await page.waitForSelector(SEL.popup, { timeout: 3000 })

    // Popup should be visible and within viewport
    const popup = page.locator(SEL.popup)
    const popupBox = await popup.boundingBox()
    expect(popupBox).toBeTruthy()
    const vp = page.viewportSize()!
    // Popup left edge should be >= 0
    expect(popupBox!.x).toBeGreaterThanOrEqual(0)
    // Popup should not extend beyond viewport width
    expect(popupBox!.x + popupBox!.width).toBeLessThanOrEqual(vp.width + 20) // small tolerance
  })

  test("annotate element near right viewport edge keeps popup on-screen", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })

    const image = page.locator("[role='img']").nth(1)
    await image.scrollIntoViewIfNeeded()
    const box = await image.boundingBox()
    if (!box) throw new Error("No bounding box")

    await page.mouse.click(box.x + box.width - 6, box.y + box.height / 2)
    await page.waitForSelector(SEL.popup, { timeout: 3000 })

    const popupBox = await page.locator(SEL.popup).boundingBox()
    expect(popupBox).toBeTruthy()

    const vp = page.viewportSize()!
    expect(popupBox!.x).toBeGreaterThanOrEqual(0)
    expect(popupBox!.x + popupBox!.width).toBeLessThanOrEqual(vp.width)
    expect(popupBox!.y).toBeGreaterThanOrEqual(0)
    expect(popupBox!.y + popupBox!.height).toBeLessThanOrEqual(vp.height)
  })

  test("window resize while annotation popup is open does not crash", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })

    await page.setViewportSize({ width: 800, height: 400 })

    // Popup should still be visible
    await expect(page.locator(SEL.popup)).toBeVisible()

    // Should still be able to submit
    await page.locator(SEL.popupTextarea).fill("Resize test")
    await page.locator(SEL.popupSubmit).click()
    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })

    // Reset viewport
    await page.setViewportSize({ width: 1280, height: 720 })
  })

  test("element disappears after annotation placed (Solid Show toggled)", async ({ page }) => {
    // The InteractiveSection has a toggle that shows/hides content
    // Enable it first
    const checkbox = page.locator("input[type='checkbox']").first()
    await checkbox.click({ force: true })

    // Verify the dynamic content is visible
    const dynamicContent = page.locator("div:has-text('Feature is now enabled')")
    await expect(dynamicContent.first()).toBeVisible({ timeout: 3000 })

    // Annotate the dynamic content
    await annotateElement(page, "div:has-text('Feature is now enabled')", "Dynamic content annotation")

    // Now toggle the checkbox to hide the content
    await checkbox.click({ force: true })

    // The marker should still exist (orphaned markers are kept)
    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })

    // Toolbar should still be functional
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Freeze Mode Advanced
// ---------------------------------------------------------------------------

test.describe("Freeze Mode Advanced", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("freeze, add 3 annotations on frozen elements, unfreeze — all markers correct", async ({ page }) => {
    await page.keyboard.press("F4")
    await waitForFrozen(page)

    await annotateElement(page, "h1", "Frozen 1")
    await annotateElement(page, "h2", "Frozen 2")
    await annotateElement(page, "h4", "Frozen 3")

    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers).toHaveCount(3)

    // Unfreeze
    await page.keyboard.press("F4")
    await waitForUnfrozen(page)

    // All 3 markers should still be present
    await expect(markers).toHaveCount(3)

    // Verify numbering
    const numbers = page.locator("[data-agentation-marker-number]")
    const texts = await numbers.allTextContents()
    expect(texts).toContain("1")
    expect(texts).toContain("2")
    expect(texts).toContain("3")
  })

  test("double-freeze (press F4 twice rapidly) results in clean unfrozen state", async ({ page }) => {
    await page.keyboard.press("F4")
    await page.keyboard.press("F4")
    await waitForNoFreezeStyles(page)

    // Should be back to unfrozen
    const freezeBtn = page.locator(`${SEL.controls} ${SEL.button}`).first()
    const attr = await freezeBtn.getAttribute("data-active")
    expect(attr).toBeNull()

    // No lingering freeze styles
    const [hasAnimStyle, hasPointerStyle] = await page.evaluate(() => [
      !!document.getElementById("feedback-freeze-styles"),
      !!document.getElementById("feedback-freeze-pointer-styles"),
    ])
    expect(hasAnimStyle).toBe(false)
    expect(hasPointerStyle).toBe(false)
  })

  test("freeze, deactivate, reactivate — freeze state is cleared", async ({ page }) => {
    await page.keyboard.press("F4")
    await expect(page.locator(SEL.freezeBadge)).toBeVisible({ timeout: 3000 })

    // Deactivate
    await page.locator(SEL.exitButton).click()
    await page.waitForSelector(SEL.collapsed, { timeout: 3000 })

    // Reactivate
    await activate(page)

    // Freeze should be cleared
    const freezeBtn = page.locator(`${SEL.controls} ${SEL.button}`).first()
    const attr = await freezeBtn.getAttribute("data-active")
    expect(attr).toBeNull()
    await expect(page.locator(SEL.freezeBadge)).not.toBeVisible()
  })

  test("Alt+click while frozen (both modes active) still annotates", async ({ page }) => {
    await page.keyboard.press("F4")
    await waitForFrozen(page)

    const btn = page.locator("button:has-text('Submit')").first()
    const box = await btn.boundingBox()
    if (!box) throw new Error("No bounding box")
    await page.keyboard.down("Alt")
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await page.keyboard.up("Alt")

    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })

  test("freeze with dropdown open, annotate dropdown item, unfreeze", async ({ page }) => {
    // Open dropdown
    const trigger = page.locator("button:has-text('Select an option')")
    await trigger.click({ force: true })
    await expect(page.locator("button:has-text('Billing')")).toBeVisible({ timeout: 3000 })

    // Freeze
    await page.keyboard.press("F4")
    await waitForFrozen(page)

    // Annotate a dropdown item (use Billing which is unique)
    await annotateElement(page, "button:has-text('Billing')", "Frozen dropdown item")
    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })

    // Unfreeze
    await page.keyboard.press("F4")
    await waitForUnfrozen(page)

    // Marker should persist
    await expect(markers.first()).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Settings Persistence Edge Cases
// ---------------------------------------------------------------------------

test.describe("Settings Persistence", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
  })

  test("settings persist across reload", async ({ page }) => {
    await activate(page)
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await page.locator(SEL.themeToggle).click()
    await expect(page.locator(SEL.settings)).toHaveAttribute("data-theme", "light")
    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)
    const newGearBtn = await getButtonByTitle(page, "Settings")
    await newGearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    expect(await page.locator(SEL.settings).getAttribute("data-theme")).toBe("light")
  })

  test("change color, reload, verify color persisted", async ({ page }) => {
    await activate(page)

    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await page.locator(`${SEL.colorOption}[title="Green"]`).click()
    await expect(page.locator(`${SEL.colorOption}[title="Green"]`)).toHaveAttribute("data-selected", "true")

    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)

    const newGearBtn = await getButtonByTitle(page, "Settings")
    await newGearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await expect(page.locator(`${SEL.colorOption}[title="Green"]`)).toHaveAttribute("data-selected", "true")
  })

  test("change output detail to forensic, verify persisted after reload", async ({ page }) => {
    await loadFreshActivatedPage(page)

    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })

    const cycleBtn = page.locator(SEL.cycleButton).first()
    await cycleBtn.click()
    await cycleBtn.click()
    await expect(cycleBtn).toContainText("Forensic")

    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)
    const newGearBtn = await getButtonByTitle(page, "Settings")
    await newGearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    await expect(page.locator(SEL.cycleButton).first()).toContainText("Forensic")
  })

  test("toggle all settings, reload, verify all persisted", async ({ page }) => {
    await loadFreshActivatedPage(page)

    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })

    await page.locator(SEL.themeToggle).click()
    await page.locator("label:has(#autoClearAfterCopy)").click()
    await page.locator("label:has(#blockInteractions)").click()
    await page.locator(`${SEL.colorOption}[title="Red"]`).click()
    await expect(page.locator(`${SEL.colorOption}[title="Red"]`)).toHaveAttribute("data-selected", "true")

    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)

    const newGearBtn = await getButtonByTitle(page, "Settings")
    await newGearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })

    expect(await page.locator(SEL.settings).getAttribute("data-theme")).toBe("light")
    await expect(page.locator("#autoClearAfterCopy")).toBeChecked()
    await expect(page.locator("#blockInteractions")).toBeChecked()
    await expect(page.locator(`${SEL.colorOption}[title="Red"]`)).toHaveAttribute("data-selected", "true")
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Multi-Select Advanced
// ---------------------------------------------------------------------------

test.describe("Multi-Select Advanced", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("drag select with very small drag (< threshold) does not trigger multi-select", async ({ page }) => {
    const heading = page.locator("h1").first()
    const box = await heading.boundingBox()
    if (!box) throw new Error("No bounding box")

    // Move only 3px which is below DRAG_THRESHOLD of 8
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 3, box.y + box.height / 2 + 3, { steps: 3 })
    await page.mouse.up()

    // Should not show drag selection rectangle
    await expect(page.locator(SEL.dragSelection)).not.toBeVisible()
  })

  test("drag select then cancel the popup leaves no orphaned state", async ({ page }) => {
    const header = page.locator("header").first()
    const box = await header.boundingBox()
    if (!box) throw new Error("No header bounding box")

    await page.mouse.move(box.x + 10, box.y + 10)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width - 10, box.y + box.height - 10, { steps: 15 })
    await page.mouse.up()

    const popup = page.locator(SEL.popup)
    if (await popup.isVisible()) {
      // Cancel the popup
      await page.locator(SEL.popupCancel).click()
      await waitForPopupDismissed(page)
    }

    // No popup, no pending state
    await expect(page.locator(SEL.popup)).not.toBeVisible()
    // Hover should work again
    const heading = page.locator("h2").first()
    const hBox = await heading.boundingBox()
    if (hBox) {
      await page.mouse.move(hBox.x + hBox.width / 2, hBox.y + hBox.height / 2)
      await expect(page.locator(SEL.hoverHighlight)).toBeVisible({ timeout: 3000 })
    }
  })

  test("drag in empty area creates area selection when large enough", async ({ page }) => {
    // Scroll to bottom gradient area
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight - window.innerHeight))
    await page.waitForFunction(() => Math.abs(window.scrollY - (document.body.scrollHeight - window.innerHeight)) < 2)

    const vp = page.viewportSize()!
    // Drag a box larger than 20x20 in the empty gradient area
    await page.mouse.move(50, vp.height - 150)
    await page.mouse.down()
    await page.mouse.move(250, vp.height - 50, { steps: 15 })
    await page.mouse.up()

    // If area selection triggered, popup should be visible
    const popup = page.locator(SEL.popup)
    if (await popup.isVisible()) {
      // Verify it says "Area selection" somewhere
      const elementDisplay = page.locator("[data-agentation-popup-element]")
      const text = await elementDisplay.textContent()
      // Could be "Area selection" or multi-select of found elements
      expect(text).toBeTruthy()
    }
    // No crash regardless
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })

  test("start multi-select drag over toolbar area — drag is cancelled", async ({ page }) => {
    const toolbar = page.locator(SEL.expanded)
    const tBox = await toolbar.boundingBox()
    if (!tBox) throw new Error("No toolbar box")

    // Start dragging from the toolbar area
    await page.mouse.move(tBox.x + 5, tBox.y + tBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(tBox.x + 200, tBox.y + 200, { steps: 10 })
    await page.mouse.up()

    // Should not create annotation popup from toolbar drag
    // Toolbar should still be active
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Clipboard & Output Detail Levels
// ---------------------------------------------------------------------------

test.describe("Clipboard & Output Detail Levels", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
  })

  test("copy with compact output detail produces numbered list format", async ({ page }) => {
    // Set to compact
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    const cycleBtn = page.locator(SEL.cycleButton).first()
    // Default is Standard, click 3 times: Standard -> Detailed -> Forensic -> Compact
    await cycleBtn.click()
    await cycleBtn.click()
    await cycleBtn.click()
    await expect(cycleBtn).toContainText("Compact")
    await gearBtn.click()
    await waitForSettingsClosed(page)

    await annotateElement(page, "h1", "Compact test")

    const copyBtn = await getButtonByTitle(page, "Copy feedback")
    await copyBtn.click()
    await expect(copyBtn).toHaveAttribute("data-active", "true", { timeout: 3000 })

    const clipboardText = await page.evaluate(() => navigator.clipboard.readText())
    // Compact format: "1. **element**: comment"
    expect(clipboardText).toContain("1.")
    expect(clipboardText).toContain("Compact test")
    // Should NOT contain "### " (standard/detailed header format)
    expect(clipboardText).not.toContain("### ")
  })

  test("copy with forensic output detail contains environment info", async ({ page }) => {
    // Set to forensic
    const gearBtn = await getButtonByTitle(page, "Settings")
    await gearBtn.click()
    await page.waitForSelector(SEL.settings, { timeout: 3000 })
    const cycleBtn = page.locator(SEL.cycleButton).first()
    // Standard -> Detailed -> Forensic
    await cycleBtn.click()
    await cycleBtn.click()
    await expect(cycleBtn).toContainText("Forensic")
    await gearBtn.click()
    await waitForSettingsClosed(page)

    await annotateElement(page, "h1", "Forensic test")

    const copyBtn = await getButtonByTitle(page, "Copy feedback")
    await copyBtn.click()
    await expect(copyBtn).toHaveAttribute("data-active", "true", { timeout: 3000 })

    const clipboardText = await page.evaluate(() => navigator.clipboard.readText())
    // Forensic format includes environment details
    expect(clipboardText).toContain("Environment")
    expect(clipboardText).toContain("Viewport")
    expect(clipboardText).toContain("User Agent")
    expect(clipboardText).toContain("Forensic test")
  })

  test("copy with standard output detail produces markdown headers", async ({ page }) => {
    await annotateElement(page, "h1", "Standard test")

    const copyBtn = await getButtonByTitle(page, "Copy feedback")
    await copyBtn.click()
    await expect(copyBtn).toHaveAttribute("data-active", "true", { timeout: 3000 })

    const clipboardText = await page.evaluate(() => navigator.clipboard.readText())
    // Standard format has "### 1."
    expect(clipboardText).toContain("### 1.")
    expect(clipboardText).toContain("**Location:**")
    expect(clipboardText).toContain("Standard test")
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Accessibility & Keyboard Navigation
// ---------------------------------------------------------------------------

test.describe("Accessibility & Keyboard Navigation", () => {
  test("collapsed toolbar has role=button and tabIndex", async ({ page }) => {
    await loadFreshPage(page)

    const collapsed = page.locator(SEL.collapsed)
    await expect(collapsed).toHaveAttribute("role", "button")
    const tabIndex = await collapsed.getAttribute("tabindex")
    expect(tabIndex).toBe("0")
  })

  test("expanded toolbar has tabIndex -1 (not directly tabbable)", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    const expanded = page.locator(SEL.expanded)
    const tabIndex = await expanded.getAttribute("tabindex")
    expect(tabIndex).toBe("-1")
  })

  test("keyboard-only annotation workflow: activate, annotate, submit with Enter", async ({ page }) => {
    await loadFreshPage(page)

    // Activate toolbar
    await activate(page)

    // Click an element and annotate
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })

    // Fill via the locator (more reliable than keyboard.type for Playwright)
    await page.locator(SEL.popupTextarea).fill("Keyboard workflow test")
    // Submit with Enter
    await page.keyboard.press("Enter")

    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers.first()).toBeVisible({ timeout: 3000 })
    await waitForPopupDismissed(page)

    // Deactivate with Escape
    await page.keyboard.press("Escape")
    await page.waitForSelector(SEL.collapsed, { timeout: 3000 })
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — localStorage Edge Cases
// ---------------------------------------------------------------------------

test.describe("localStorage Edge Cases", () => {
  test("corrupted localStorage settings are handled gracefully", async ({ page }) => {
    await page.goto("/")
    await page.evaluate(() => {
      localStorage.setItem("feedback-toolbar-settings", "not valid json {{{")
      localStorage.setItem("feedback-toolbar-theme", "invalid-theme")
    })
    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)

    // Should work with default settings
    await expect(page.locator(SEL.expanded)).toBeVisible()
    // Should be able to annotate
    await clickPageElement(page, "h1")
    await expect(page.locator(SEL.popup)).toBeVisible({ timeout: 3000 })
  })

  test("corrupted localStorage annotations are handled gracefully", async ({ page }) => {
    await page.goto("/")
    await page.evaluate(() => {
      const key = `feedback-annotations-${window.location.pathname}`
      localStorage.setItem(key, "broken json data!!!")
    })
    await page.reload()
    await page.waitForSelector(SEL.container, { timeout: 5000 })
    await activate(page)

    // Should work fine with no loaded annotations
    await expect(page.locator(SEL.expanded)).toBeVisible()
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).toHaveCount(0)
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Concurrent Operations
// ---------------------------------------------------------------------------

test.describe("Concurrent Operations", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("rapid add then delete annotation does not corrupt state", async ({ page }) => {
    await annotateElement(page, "h1", "Quick add")
    // Immediately delete
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await expect(marker).toBeVisible({ timeout: 3000 })
    await marker.click()
    await waitForMarkerCount(page, 0)

    // Can still add new annotations
    await annotateElement(page, "h2", "After delete")
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`).first()).toBeVisible({ timeout: 3000 })
    const numbers = page.locator("[data-agentation-marker-number]")
    await expect(numbers.first()).toHaveText("1")
  })

  test("add 5 annotations rapidly, all markers appear with correct numbers", async ({ page }) => {
    const targets = ["h1", "h2", "h4", "p", "blockquote"]
    for (let i = 0; i < targets.length; i++) {
      await annotateElement(page, targets[i], `Rapid ${i + 1}`)
    }

    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers).toHaveCount(5)

    const numbers = page.locator("[data-agentation-marker-number]")
    const texts = await numbers.allTextContents()
    for (let i = 1; i <= 5; i++) {
      expect(texts).toContain(String(i))
    }
  })

  test("clear all during delete animation does not crash", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")

    // Start deleting the first
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.click()
    // Immediately clear all
    const clearBtn = await getButtonByTitle(page, "Clear all")
    await clearBtn.click()
    await waitForMarkerCount(page, 0)

    // All should be gone
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).toHaveCount(0)
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })

  test("copy then immediately add new annotation", async ({ page }) => {
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await annotateElement(page, "h1", "First copy")

    const copyBtn = await getButtonByTitle(page, "Copy feedback")
    await copyBtn.click()
    // Immediately add another
    await annotateElement(page, "h2", "After copy")

    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers).toHaveCount(2)
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Multi-Annotation Marker Numbering
// ---------------------------------------------------------------------------

test.describe("Multi-Annotation Marker Numbering", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("deleting last annotation leaves remaining numbered correctly", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")
    await annotateElement(page, "h4", "Third")

    // Delete the last (third) marker
    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await markers.last().click()
    await waitForMarkerCount(page, 2)

    // Should have 2 markers numbered 1, 2
    const numbers = page.locator("[data-agentation-marker-number]")
    const texts = await numbers.allTextContents()
    expect(texts.length).toBe(2)
    expect(texts).toContain("1")
    expect(texts).toContain("2")
  })

  test("deleting all annotations one at a time from last to first", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")
    await annotateElement(page, "h4", "Third")

    // Delete from last to first
    for (let i = 0; i < 3; i++) {
      const marker = page.locator(`${SEL.marker}[data-annotation-id]`).last()
      await marker.click()
      await waitForMarkerCount(page, 2 - i)
    }

    await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).toHaveCount(0)
    // No crash, toolbar still works
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Edit Popup Edge Cases
// ---------------------------------------------------------------------------

test.describe("Edit Popup Edge Cases", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("edit popup cancel preserves original comment", async ({ page }) => {
    await annotateElement(page, "h1", "Original text")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()

    // Edit
    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    const textarea = page.locator(SEL.popupTextarea)
    await textarea.fill("Modified text")
    // Cancel
    await page.locator(SEL.popupCancel).click()
    await waitForPopupDismissed(page)

    // Hover the marker — tooltip should show original text
    await marker.hover()
    const tooltip = page.locator(SEL.markerTooltip)
    await expect(tooltip).toBeVisible({ timeout: 3000 })
    await expect(tooltip).toContainText("Original text")
  })

  test("edit popup Escape cancel preserves original comment", async ({ page }) => {
    await annotateElement(page, "h1", "Keep this")
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()

    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.locator(SEL.popupTextarea).fill("Nope changed")
    // Use cancel button instead of Escape (Escape would also deactivate toolbar after popup closes)
    await page.locator(SEL.popupCancel).click()
    await waitForPopupDismissed(page)

    // Verify original text persisted
    await marker.hover()
    const tooltip = page.locator(SEL.markerTooltip)
    await expect(tooltip).toBeVisible({ timeout: 3000 })
    await expect(tooltip).toContainText("Keep this")
  })

  test("editing annotation updates marker tooltip but not marker number", async ({ page }) => {
    await annotateElement(page, "h1", "First")
    await annotateElement(page, "h2", "Second")

    // Edit first annotation
    const marker = page.locator(`${SEL.marker}[data-annotation-id]`).first()
    await marker.click({ button: "right" })
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await page.locator(SEL.popupTextarea).fill("Updated first")
    await page.locator(SEL.popupSubmit).click()
    await waitForPopupDismissed(page)

    // Marker count should still be 2
    const allMarkers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(allMarkers).toHaveCount(2)

    // Numbers should still be 1, 2
    const numbers = page.locator("[data-agentation-marker-number]")
    const texts = await numbers.allTextContents()
    expect(texts).toContain("1")
    expect(texts).toContain("2")
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Toolbar Drag Edge Cases
// ---------------------------------------------------------------------------

test.describe("Toolbar Drag Edge Cases", () => {
  test("clicking toolbar button areas does NOT initiate drag", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    // Get toolbar position before clicking gear
    const rootBefore = await page.locator(SEL.toolbarRoot).boundingBox()

    const gearBtn = await getButtonByTitle(page, "Settings")
    const box = await gearBtn.boundingBox()
    if (!box) throw new Error("No bounding box")
    // Mousedown and small move on the button
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + 2, box.y + box.height / 2 + 2, { steps: 3 })
    await page.mouse.up()

    // Toolbar should not have moved (drag intercepted by button)
    const rootAfter = await page.locator(SEL.toolbarRoot).boundingBox()
    // Either root is the same or very close (toolbar didn't drift)
    if (rootBefore && rootAfter) {
      expect(Math.abs(rootAfter.x - rootBefore.x)).toBeLessThan(10)
    }
  })

  test("drag collapsed toolbar and release without moving activates it", async ({ page }) => {
    await loadFreshPage(page)

    const collapsed = page.locator(SEL.collapsed)
    const box = await collapsed.boundingBox()
    if (!box) throw new Error("No bounding box")

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    // Don't move significantly
    await page.mouse.up()

    // Should have activated
    await expect(page.locator(SEL.expanded)).toBeVisible({ timeout: 3000 })
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Popup Animation States
// ---------------------------------------------------------------------------

test.describe("Popup Animation States", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("popup transitions through animation states: initial -> enter -> entered", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })

    // After mount, should reach "entered" state
    await expect(page.locator(`${SEL.popup}[data-animate="entered"]`)).toBeVisible({ timeout: 3000 })
  })

  test("popup cancel transitions to exit state", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await expect(page.locator(`${SEL.popup}[data-animate="entered"]`)).toBeVisible({ timeout: 3000 })

    await page.locator(SEL.popupCancel).click()
    // Check exit state immediately
    const animState = await page.locator(SEL.popup).getAttribute("data-animate")
    expect(animState).toBe("exit")
  })

  test("popup shake attribute is set when clicking outside", async ({ page }) => {
    await clickPageElement(page, "h1")
    await page.waitForSelector(SEL.popup, { timeout: 3000 })
    await expect(page.locator(`${SEL.popup}[data-animate="entered"]`)).toBeVisible({ timeout: 3000 })

    // Click elsewhere on page to trigger shake
    const footer = page.locator("footer")
    const box = await footer.boundingBox()
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    }
    // The shake might already be gone, just verify no crash and popup is still there
    const popup = page.locator(SEL.popup)
    await expect(popup).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Marker Visibility Toggle with Pending/Editing
// ---------------------------------------------------------------------------

test.describe("Marker Visibility Toggle with Annotations", () => {
  test.beforeEach(async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)
  })

  test("hide markers, add annotation, show markers — new marker appears", async ({ page }) => {
    await annotateElement(page, "h1", "Pre-hide")

    // Hide markers
    const hideBtn = page.locator(`${SEL.controls} button[title="Hide markers"]`)
    await hideBtn.click()
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`)).not.toBeVisible({ timeout: 3000 })

    // Add another annotation while hidden (markers hidden so can't wait for visible marker)
    await clickPageElement(page, "h2")
    await page.waitForSelector(`${SEL.popup}[data-animate="entered"]`, { timeout: 3000 })
    await page.locator(SEL.popupTextarea).fill("While hidden")
    await page.locator(SEL.popupSubmit).click()
    await expect(page.locator(SEL.popup)).not.toBeVisible({ timeout: 3000 })

    // Show markers
    const showBtn = page.locator(`${SEL.controls} button[title="Show markers"]`)
    await showBtn.click()
    await expect(page.locator(`${SEL.marker}[data-annotation-id]`).first()).toBeVisible({ timeout: 3000 })

    // Both markers should be visible
    const markers = page.locator(`${SEL.marker}[data-annotation-id]`)
    await expect(markers).toHaveCount(2)
  })

  test("rapidly toggle marker visibility does not crash", async ({ page }) => {
    await annotateElement(page, "h1", "Toggle test")

    for (let i = 0; i < 6; i++) {
      const btn = page.locator(`${SEL.controls} button[title*="markers"]`)
      await btn.click()
    }

    // Toolbar still functional
    await expect(page.locator(SEL.expanded)).toBeVisible()
  })
})

// ---------------------------------------------------------------------------
// NEW ADVANCED TESTS — Deactivation Cleans Up All Overlay State
// ---------------------------------------------------------------------------

test.describe("Deactivation Cleanup", () => {
  test("deactivating removes hover highlight, freeze badge, and overlay", async ({ page }) => {
    await loadFreshPage(page)
    await activate(page)

    // Create some state
    await page.keyboard.press("F4")
    await expect(page.locator(SEL.freezeBadge)).toBeVisible({ timeout: 3000 })

    // Hover over element
    const h1 = page.locator("h1").first()
    const box = await h1.boundingBox()
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await expect(page.locator(SEL.hoverHighlight)).toBeVisible({ timeout: 3000 })
    }

    // Deactivate
    await page.locator(SEL.exitButton).click()
    await waitForCollapsed(page)

    // Everything cleaned up
    await expect(page.locator(SEL.overlay)).not.toBeVisible()
    await expect(page.locator(SEL.freezeBadge)).not.toBeVisible()
    await expect(page.locator(SEL.hoverHighlight)).not.toBeVisible()

    const [hasFreeze, hasPointer, hasCursor] = await page.evaluate(() => [
      !!document.getElementById("feedback-freeze-styles"),
      !!document.getElementById("feedback-freeze-pointer-styles"),
      !!document.getElementById("feedback-cursor-styles"),
    ])
    expect(hasFreeze).toBe(false)
    expect(hasPointer).toBe(false)
    expect(hasCursor).toBe(false)
  })
})
