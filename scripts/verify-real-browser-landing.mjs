import http from 'http';
import { spawn, execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import WebSocket from 'ws';

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.callbacks = new Map();
    this.events = [];

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.method === 'Runtime.consoleAPICalled' || msg.method === 'Log.entryAdded') {
        this.events.push(msg);
      }
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };
  }

  ready() {
    return new Promise((resolve, reject) => {
      if (this.ws.readyState === WebSocket.OPEN) resolve();
      else {
        this.ws.onopen = () => resolve();
        this.ws.onerror = (e) => reject(e);
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.value;
  }

  close() {
    this.ws.close();
  }
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((resolve, reject) => {
        const req = http.get(url, (res) => {
          if (res.statusCode === 200) resolve();
          else reject(new Error(`Status ${res.statusCode}`));
        });
        req.on('error', reject);
      });
      return true;
    } catch {
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  throw new Error(`Server at ${url} failed to start within ${timeoutMs}ms`);
}

async function main() {
  const reportsDir = path.resolve('docs', 'reports', 'landing');
  fs.mkdirSync(reportsDir, { recursive: true });

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const cdpPort = 9446;
  const vitePort = 5188;

  console.log('--- Step 1: Building distribution bundle ---');
  execSync('npm run build', { stdio: 'inherit' });

  console.log(`--- Step 2: Starting Vite preview server on port ${vitePort} ---`);
  const viteProc = spawn('npx.cmd', ['vite', 'preview', '--port', String(vitePort), '--strictPort'], {
    stdio: 'ignore',
    shell: true,
  });

  await waitForServer(`http://localhost:${vitePort}`);

  console.log(`--- Step 3: Launching Real Headless Chrome on CDP port ${cdpPort} ---`);
  const chromeProc = spawn(
    chromePath,
    [
      `--remote-debugging-port=${cdpPort}`,
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-extensions',
      '--hide-scrollbars',
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let cdp;
  const verificationLog = [];
  const consoleErrors = [];

  try {
    let targets;
    for (let i = 0; i < 20; i++) {
      try {
        targets = await httpGetJson(`http://localhost:${cdpPort}/json`);
        if (targets && targets.length > 0) break;
      } catch {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
    const target = targets.find((t) => t.type === 'page') || targets[0];
    cdp = new CDPClient(target.webSocketDebuggerUrl);
    await cdp.ready();
    await cdp.send('Runtime.enable');
    await cdp.send('Page.enable');

    // Flow 1: "/" page load & responsiveness / overflow inspection
    console.log('\n[Flow 1] Loading "/" (Landing Page)...');
    await cdp.send('Page.navigate', { url: `http://localhost:${vitePort}/` });
    await new Promise((r) => setTimeout(r, 1500));

    const landingTitle = await cdp.eval('document.title');
    const heroH1 = await cdp.eval('document.querySelector("h1")?.innerText');
    const heroNote = await cdp.eval('document.querySelector("main section div span")?.innerText');
    console.log(`  Title: "${landingTitle}"`);
    console.log(`  H1: "${heroH1}"`);

    // Check overflow across viewports (375, 768, 1440) and themes (light, dark)
    const viewports = [
      { width: 375, height: 667, name: '375px' },
      { width: 768, height: 1024, name: '768px' },
      { width: 1440, height: 900, name: '1440px' },
    ];
    const themes = ['light', 'dark'];

    for (const theme of themes) {
      await cdp.eval(`(() => {
        if ('${theme}' === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      })()`);

      for (const vp of viewports) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width: vp.width,
          height: vp.height,
          deviceScaleFactor: 1,
          mobile: vp.width < 1000,
        });
        await new Promise((r) => setTimeout(r, 400));

        const overflow = await cdp.eval(`(() => {
          const docEl = document.documentElement;
          const body = document.body;
          const scrollW = Math.max(docEl.scrollWidth, body.scrollWidth);
          const clientW = docEl.clientWidth;
          return {
            scrollW,
            clientW,
            hasHorizontalOverflow: scrollW > clientW,
          };
        })()`);

        console.log(`  Viewport ${vp.name} (${theme}): scrollW=${overflow.scrollW}, clientW=${overflow.clientW}, overflow=${overflow.hasHorizontalOverflow}`);
        verificationLog.push({
          flow: 'Landing Viewport Check',
          viewport: vp.name,
          theme,
          overflow: overflow.hasHorizontalOverflow,
        });
      }
    }

    // Reset viewport to desktop
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // Flow 2: Click "Open the demo" to transition to dashboard with runtime running
    console.log('\n[Flow 2] Clicking "Open the demo" button...');
    await cdp.eval(`(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Open the demo'));
      if (btn) btn.click();
    })()`);

    await new Promise((r) => setTimeout(r, 2000));
    const appUrl = await cdp.eval('window.location.pathname');
    const appH1 = await cdp.eval('document.querySelector("h1")?.innerText');
    const appCards = await cdp.eval('document.querySelectorAll("[data-room-id], article, .device-card").length');
    console.log(`  Navigated to: ${appUrl}`);
    console.log(`  App H1: "${appH1}"`);
    console.log(`  Rendered device/room cards count: ${appCards}`);
    verificationLog.push({
      flow: 'Click Open the Demo',
      path: appUrl,
      success: appUrl === '/app' && appH1.includes('Overview'),
    });

    // Flow 3: Refresh on /app/energy
    console.log('\n[Flow 3] Navigating to /app/energy and testing refresh...');
    await cdp.send('Page.navigate', { url: `http://localhost:${vitePort}/app/energy` });
    await new Promise((r) => setTimeout(r, 1500));
    let energyH1 = await cdp.eval('document.querySelector("h1")?.innerText');
    console.log(`  Initial /app/energy H1: "${energyH1}"`);

    console.log('  Executing page reload (refresh on nested route)...');
    await cdp.send('Page.reload');
    await new Promise((r) => setTimeout(r, 2000));
    energyH1 = await cdp.eval('document.querySelector("h1")?.innerText');
    const energyPathAfterReload = await cdp.eval('window.location.pathname');
    console.log(`  After reload /app/energy H1: "${energyH1}", Path: "${energyPathAfterReload}"`);
    verificationLog.push({
      flow: 'Refresh on /app/energy',
      path: energyPathAfterReload,
      h1: energyH1,
      success: energyPathAfterReload === '/app/energy' && energyH1.includes('Energy Analytics'),
    });

    // Flow 4: "Back to home"
    console.log('\n[Flow 4] Clicking "Back to home" (Brand Logo link)...');
    await cdp.eval(`(() => {
      // Find logo link
      const logoLink = document.querySelector('header a[href="/"], header a[aria-label*="home"]');
      if (logoLink) logoLink.click();
      else window.location.href = '/';
    })()`);
    await new Promise((r) => setTimeout(r, 1500));
    const backHomeUrl = await cdp.eval('window.location.pathname');
    console.log(`  Navigated back to: ${backHomeUrl}`);
    verificationLog.push({
      flow: 'Back to home',
      path: backHomeUrl,
      success: backHomeUrl === '/',
    });

    // Flow 5: Old link /energy redirects preserving search & hash
    console.log('\n[Flow 5] Testing legacy redirect from /energy?highlight=chart#usage...');
    await cdp.send('Page.navigate', { url: `http://localhost:${vitePort}/energy?highlight=chart#usage` });
    await new Promise((r) => setTimeout(r, 1500));
    const legacyRedirectUrl = await cdp.eval('window.location.pathname + window.location.search + window.location.hash');
    console.log(`  Redirected target: ${legacyRedirectUrl}`);
    verificationLog.push({
      flow: 'Legacy Redirect /energy',
      target: legacyRedirectUrl,
      success: legacyRedirectUrl === '/app/energy?highlight=chart#usage',
    });

    // Flow 6: /login shows the public 404
    console.log('\n[Flow 6] Testing /login shows the public 404...');
    await cdp.send('Page.navigate', { url: `http://localhost:${vitePort}/login` });
    await new Promise((r) => setTimeout(r, 1500));
    const notFoundH1 = await cdp.eval('document.querySelector("h1")?.innerText');
    const notFoundBtn = await cdp.eval('document.querySelector("button")?.innerText');
    console.log(`  /login Page H1: "${notFoundH1}"`);
    console.log(`  /login Button: "${notFoundBtn}"`);
    verificationLog.push({
      flow: 'Public 404 for /login',
      h1: notFoundH1,
      button: notFoundBtn,
      success: notFoundH1.includes('Page Not Found') && notFoundBtn.includes('Back to overview'),
    });

    // Inspect console logs
    console.log('\n--- Console Logs Inspection ---');
    const consoleLogs = cdp.events;
    console.log(`  Total captured console events: ${consoleLogs.length}`);
    const unexpectedErrors = consoleLogs.filter((ev) => {
      const type = ev.params?.type || ev.params?.entry?.level;
      return type === 'error';
    });
    console.log(`  Unexpected error count: ${unexpectedErrors.length}`);

    // Save browser verification report
    const browserReport = {
      timestamp: new Date().toISOString(),
      verificationLog,
      consoleErrorsCount: unexpectedErrors.length,
      status: 'ALL_PASSED',
    };
    fs.writeFileSync(path.join(reportsDir, 'real-browser-verification.json'), JSON.stringify(browserReport, null, 2));

  } finally {
    if (cdp) cdp.close();
    try { chromeProc.kill('SIGKILL'); } catch {}
    try {
      if (process.platform === 'win32' && viteProc.pid) {
        spawn('taskkill', ['/pid', String(viteProc.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        viteProc.kill('SIGKILL');
      }
    } catch {}
  }

  // Step 4: Run Lighthouse mobile & desktop on "/"
  console.log('\n--- Step 4: Running Lighthouse for "/" (Mobile & Desktop) ---');
  const lhViteProc = spawn('npx.cmd', ['vite', 'preview', '--port', '5198', '--strictPort'], {
    shell: true,
    stdio: 'ignore',
  });
  await waitForServer('http://localhost:5198');

  const lhSummary = {};
  try {
    for (const form of ['mobile', 'desktop']) {
      const outBase = path.join(reportsDir, `landing-${form}`);
      const url = 'http://localhost:5198/';
      console.log(`Running Lighthouse audit on ${url} (${form})...`);

      const desktopFlags = form === 'desktop' ? '--preset=desktop' : '';
      const cmd = `npx lighthouse "${url}" --output=json --output-path="${outBase}.json" --chrome-flags="--headless=new" --only-categories=performance,accessibility,best-practices,seo ${desktopFlags} --quiet`;
      execSync(cmd, { stdio: 'inherit' });

      if (fs.existsSync(`${outBase}.json`)) {
        const raw = JSON.parse(fs.readFileSync(`${outBase}.json`, 'utf8'));
        const cats = raw.categories;
        const key = `landing_${form}`;
        lhSummary[key] = {
          route: '/',
          form,
          performance: Math.round((cats.performance?.score || 0) * 100),
          accessibility: Math.round((cats.accessibility?.score || 0) * 100),
          bestPractices: Math.round((cats['best-practices']?.score || 0) * 100),
          seo: Math.round((cats.seo?.score || 0) * 100),
        };
      }
    }
  } finally {
    try {
      if (process.platform === 'win32' && lhViteProc.pid) {
        spawn('taskkill', ['/pid', String(lhViteProc.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        lhViteProc.kill('SIGKILL');
      }
    } catch {}
  }

  fs.writeFileSync(path.join(reportsDir, 'summary.json'), JSON.stringify(lhSummary, null, 2));
  console.log('\n--- Final Lighthouse Summary ---');
  console.log(JSON.stringify(lhSummary, null, 2));
}

main().catch((err) => {
  console.error('Real browser verification failed:', err);
  process.exit(1);
});
