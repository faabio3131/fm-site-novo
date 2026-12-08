import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { chromium } from 'playwright-core';

test('an interrupted presentation cannot acknowledge an offer after returning to the tab', async () => {
  const browser = await chromium.launch({ executablePath: process.env.FM_CHROMIUM_PATH });
  try {
    const page = await browser.newPage();
    const widget = await readFile(new URL('../../assets/fm-chat-widget.js', import.meta.url), 'utf8');
    const requests = [];
    const replyId = 'ac7f860e-8745-428a-83b3-1f678495e507';
    await page.route('https://widget.example.test/**', async route => {
      if (route.request().method() === 'GET') {
        await route.fulfill({ contentType: 'text/html', body: '<body></body>' });
        return;
      }
      const request = route.request().postDataJSON();
      requests.push(request);
      await route.fulfill({json:{protocol:'fm-web-v2',request_id:request.request_id,
        reply_id:replyId,reply:'Escolha um plano.',handoff:false}});
    });
    await page.goto('https://widget.example.test/');
    await page.evaluate(() => {
      window.FM_CHAT_CONFIG = {site:'fm',protocolV2:true,apiBase:'/v1/web'};
      const schedule = window.requestAnimationFrame.bind(window);
      // Simulate a tab hidden and restored between the two actual frame callbacks.
      window.requestAnimationFrame = callback => schedule(timestamp => {
        callback(timestamp);
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
        delete document.visibilityState;
        document.dispatchEvent(new Event('visibilitychange'));
        window.requestAnimationFrame = schedule;
      });
    });
    await page.addScriptTag({content:widget});
    await page.locator('#fmchat-btn').click();
    for (const message of ['Planos', 'Continuar']) {
      await page.locator('#fmchat-input').fill(message);
      await page.locator('#fmchat-send').click();
      await page.waitForFunction(() => !document.querySelector('#fmchat-send').disabled);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    }
    assert.equal(requests.length,2);
    assert.equal(requests[1].ack_reply_id,undefined);
  } finally {
    await browser.close();
  }
});
