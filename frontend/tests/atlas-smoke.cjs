// Run against an already running ATLAS stack with Playwright on the Node search path.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');

const url = process.env.ATLAS_URL || 'http://127.0.0.1:3000/';
const output = process.env.SCREENSHOTS_DIR;
const baseline = process.env.ATLAS_BASELINE_DIR;

async function compareImage(page, image, file) {
  const expected = await fs.readFile(file);
  const change = await page.evaluate(async ([a, b]) => {
    async function decode(data) {
      const image = new Image();
      image.src = 'data:image/png;base64,' + data;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(image, 0, 0);
      return { width: canvas.width, height: canvas.height,
        pixels: ctx.getImageData(0, 0, canvas.width, canvas.height).data };
    }
    const left = await decode(a);
    const right = await decode(b);
    if (left.width !== right.width || left.height !== right.height) return 1;
    let different = 0;
    for (let i = 0; i < left.pixels.length; i += 4) {
      if (Math.abs(left.pixels[i] - right.pixels[i]) > 18 ||
          Math.abs(left.pixels[i + 1] - right.pixels[i + 1]) > 18 ||
          Math.abs(left.pixels[i + 2] - right.pixels[i + 2]) > 18) different++;
    }
    return different / (left.width * left.height);
  }, [expected.toString('base64'), image.toString('base64')]);
  assert(change < .012, file + ' changed by ' + (change * 100).toFixed(2) + '%');
}

async function pinch(page, x, y) {
  const session = await page.context().newCDPSession(page);
  const fingers = (type, span) => session.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: span ? [{ id: 1, x: x - span, y }, { id: 2, x: x + span, y }] : [],
  });
  try {
    await fingers('touchStart', 28);
    await fingers('touchMove', 42);
    await fingers('touchMove', 62);
    await fingers('touchEnd', 0);
  } finally {
    await session.detach();
  }
}

async function exercise(browser, width, height, mobile) {
  const context = await browser.newContext({
    viewport: { width, height }, reducedMotion: 'reduce', isMobile: mobile,
    hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const button = name => page.getByRole('button', { name, exact: true });
  const activate = node => mobile ? node.tap() : node.click();
  const appState = (key, value) => page.locator('main#app[data-' + key + '="' + value + '"]').waitFor();
  const zoom = min => page.waitForFunction(value => {
    const n = parseFloat(document.querySelector('.zoom-readout')?.textContent);
    return value === 1 ? n === 1 : n >= value;
  }, min);
  const input = page.getByRole('combobox', { name: 'Find a country' });
  const list = page.locator('#places');
  const dossier = page.locator('.selected-panel');
  const closeDossier = async () => {
    await page.keyboard.press('Escape');
    await dossier.waitFor({ state: 'hidden' });
  };

  async function checkpoint(label) {
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth ||
      document.documentElement.scrollHeight > innerHeight), false, 'Overflow at ' + label);
    if (output || baseline) {
      const filename = width + '-' + label + '.png';
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const image = await page.screenshot({ scale: 'css' });
      if (output) await fs.writeFile(path.join(output, filename), image);
      if (baseline) await compareImage(page, image, path.join(baseline, filename));
    }
  }

  try {
    const response = page.waitForResponse(r => new URL(r.url()).pathname === '/api/countries');
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const api = await response;
    assert.equal(api.status(), 200);
    const records = await api.json();
    assert.equal(records.length, 241);
    assert.equal(new Set(records.map(c => c.region)).size, 35);
    await appState('phase', 'gateway');
    await button('Unfold the map').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await checkpoint('gateway');
    await activate(button('Unfold the map'));
    await appState('phase', 'atlas');
    await zoom(1);
    await checkpoint('map');

    const x = width / 2;
    const y = height / 2 + 8;
    if (mobile) {
      await pinch(page, x, y);
    } else {
      await page.mouse.move(x, y);
      await page.mouse.wheel(0, -520);
    }
    await zoom(1.4);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 45, y + 16, { steps: 4 });
    await page.mouse.up();
    assert.equal(await dossier.count(), 0, 'Panning selected a country');
    await page.keyboard.press('r');
    await zoom(1);
    await page.mouse.move(x, y);
    await page.getByRole('tooltip').waitFor();
    await page.mouse.move(4, 4);

    await page.keyboard.press('Control+k');
    await list.waitFor();
    assert.equal(await list.getByRole('option').count(), 35);
    await input.fill('Кавказ');
    await input.press('Enter');
    await list.getByRole('option', { name: /Georgia|Azerbaijan/ }).first().waitFor();
    await input.press('Escape');
    await input.fill('zzzzzzzz');
    await page.getByText(/No matches/).waitFor();

    for (const query of ['Армения', 'Հայաստան', 'Երևան', 'Ереван', 'Yerevan', 'Armenai', 'AM', 'Armenia']) {
      await input.fill(query);
      const first = list.getByRole('option').first();
      await first.waitFor();
      assert.match(await first.textContent(), /Armenia/, query);
    }
    await checkpoint('search');
    if (mobile) await activate(list.getByRole('option').first());
    else await input.press('Enter');
    await page.getByRole('heading', { name: 'Armenia', exact: true }).waitFor();
    await zoom(5);
    await dossier.getByText('Հայաստան', { exact: true }).waitFor();
    await dossier.getByText('Yerevan', { exact: true }).waitFor();
    await activate(button('Save territory'));
    await dossier.locator('[aria-label="Save territory"][aria-pressed="true"]').waitFor();
    await checkpoint('armenia');
    await closeDossier();

    await page.keyboard.press('/');
    await list.waitFor();
    await activate(button('Saved'));
    await list.getByRole('option', { name: /Armenia/ }).waitFor();
    await input.fill('40.18, 44.51');
    await list.getByText('Go to point →').waitFor();
    await input.press('Enter');
    await list.waitFor({ state: 'hidden' });
    await zoom(2);
    await page.keyboard.press('r');
    await zoom(1);

    await activate(button('Map tools'));
    await button('Close tools').waitFor();
    for (const [name, key] of [['Midnight', 'midnight'], ['Monochrome', 'mono'], ['Editorial', 'editorial']]) {
      await activate(button(name));
      await appState('edition', key);
      assert.equal(await button(name).getAttribute('aria-pressed'), 'true');
      await checkpoint(key);
    }
    const projection = page.locator('#map-projection');
    for (const kind of ['equal', 'mercator', 'azimuthal', 'globe', 'natural']) {
      await projection.selectOption(kind);
      await appState('projection', kind);
      assert.equal(await projection.inputValue(), kind);
      await checkpoint(kind);
    }
    for (const layer of ['grid', 'labels', 'borders']) {
      const toggle = page.getByRole('checkbox', { name: new RegExp(layer, 'i') });
      const original = await toggle.isChecked();
      await activate(toggle);
      assert.equal(await toggle.isChecked(), !original, layer);
      await activate(toggle);
      assert.equal(await toggle.isChecked(), original, layer);
    }
    await activate(button('Close tools'));
    await page.keyboard.press('g');
    await appState('phase', 'gateway');
    await button('Unfold the map').waitFor();
    assert.deepEqual(errors, [], 'Browser errors: ' + errors.join('\n'));
    console.log('PASS', width + '×' + height, 'reduced motion');
  } catch (error) {
    if (output) await page.screenshot({ path: path.join(output, width + '-failed.png'), scale: 'css' }).catch(() => {});
    console.error('FAIL', width + '×' + height, errors);
    throw error;
  } finally {
    await context.close();
  }
}

async function run() {
  if (output && baseline) assert.notEqual(path.resolve(output), path.resolve(baseline));
  if (output) await fs.mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    for (const size of [[1440, 900, false], [390, 844, true]]) {
      try {
        await exercise(browser, ...size);
      } catch (error) {
        console.error(error);
        process.exitCode = 1;
      }
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
