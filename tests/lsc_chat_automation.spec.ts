import { test, expect } from '@playwright/test';

/**
 * LSC chat automation spec.
 *
 * Input text is resolved at runtime (no hardcoded input) from:
 *   1. Environment variable LSC_INPUT_TEXT (recommended)
 *   2. CLI argument --input <text> or --input=<text>
 *
 * Required environment:
 *   TARGET_URL        - page hosting the ChatTextInput element
 *   LSC_WORKFLOW_URL  - endpoint that executes the LSC workflow (POST { input } -> { response })
 *
 * Optional environment:
 *   CHAT_TEXT_INPUT_SELECTOR - locator for ChatTextInput (defaults to [data-testid="ChatTextInput"])
 */
const CHAT_TEXT_INPUT_SELECTOR =
  process.env.CHAT_TEXT_INPUT_SELECTOR ?? '[data-testid="ChatTextInput"]';

/**
 * Resolves the input text at runtime from the environment or CLI arguments.
 * Returns an empty string when no input is supplied.
 */
function resolveInputText(): string {
  const envInput = process.env.LSC_INPUT_TEXT?.trim();
  if (envInput) {
    return envInput;
  }

  const argv = process.argv;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--input' && i + 1 < argv.length) {
      return argv[i + 1].trim();
    }
    if (arg.startsWith('--input=')) {
      return arg.slice('--input='.length).trim();
    }
  }

  return '';
}

/**
 * Executes the LSC workflow with the given input and returns the generated response.
 * Throws a descriptive error on configuration, transport, or empty-response failures
 * so that an undefined value is never written into ChatTextInput.
 */
async function runLscWorkflow(inputText: string): Promise<string> {
  const workflowUrl = process.env.LSC_WORKFLOW_URL;
  if (!workflowUrl) {
    throw new Error('LSC_WORKFLOW_URL is not set; cannot execute the LSC workflow.');
  }

  const res = await fetch(workflowUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: inputText }),
  });

  if (!res.ok) {
    throw new Error(`LSC workflow request failed with HTTP status ${res.status}.`);
  }

  const body = (await res.json()) as { response?: unknown };
  if (typeof body.response !== 'string' || body.response.trim() === '') {
    throw new Error('LSC workflow returned an empty or invalid response.');
  }

  return body.response;
}

test('LSC chat automation: fill ChatTextInput with LSC response and submit', async ({ page }) => {
  const inputText = resolveInputText();
  if (!inputText) {
    throw new Error('No input text provided. Set LSC_INPUT_TEXT or pass --input <text>.');
  }

  const targetUrl = process.env.TARGET_URL;
  if (!targetUrl) {
    throw new Error('TARGET_URL is not set; cannot open the chat page.');
  }

  // Step 2: execute the LSC workflow and retrieve the response.
  const lscResponse = await runLscWorkflow(inputText);

  // Step 3: fill ChatTextInput with the LSC response.
  await page.goto(targetUrl);
  const chatTextInput = page.locator(CHAT_TEXT_INPUT_SELECTOR);
  await expect(chatTextInput).toBeVisible();
  await chatTextInput.fill(lscResponse);

  // Step 4: submit by pressing Enter once on the same ChatTextInput locator.
  await chatTextInput.press('Enter');
});

