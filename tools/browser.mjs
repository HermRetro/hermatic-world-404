// The browser in which tools and tests open the game: Chromium, or the one that BROWSER names (firefox, webkit).
import { chromium, firefox, webkit } from 'playwright-core'

const kinds = { chromium, chrome: chromium, firefox, webkit }
export const browserName = process.env.BROWSER ?? 'chromium'

/** Opens it. CHROMIUM_PATH, FIREFOX_PATH and WEBKIT_PATH name another program than the one of Playwright. */
export const launch = () =>
  kinds[browserName].launch({ executablePath: process.env[browserName.toUpperCase() + '_PATH'] })
