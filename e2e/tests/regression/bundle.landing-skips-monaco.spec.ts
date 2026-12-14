/**
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// Regression: every page downloaded the Monaco chunk (about 4 MB). Vite's
// preload helper had landed in it, so the entry chunk imported that chunk
// statically and index.html preloaded it. Monaco must load only where an
// editor renders; the specs that open an editor cover that half.

import { env } from '@e2e/utils/env';
import { expect, test } from '@playwright/test';

test('the landing page does not download the Monaco editor', async ({
  browser,
}) => {
  // A fresh context: nothing can come from the cache of an earlier page
  const context = await browser.newContext();
  const page = await context.newPage();
  const monaco: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('monaco-editor-vendor')) monaco.push(req.url());
  });

  await page.goto(env.E2E_TARGET_URL);
  // With no admin key stored, the app asks for one before any other step.
  // Once it shows, every file that index.html references has been requested.
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
  expect(monaco).toEqual([]);

  await context.close();
});
