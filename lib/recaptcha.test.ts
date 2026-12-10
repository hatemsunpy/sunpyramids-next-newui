import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { generateRecaptchaToken } from "@/lib/recaptcha";

const scriptId = "sunpyramids-recaptcha-enterprise";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  document.getElementById(scriptId)?.remove();
  window.history.replaceState({}, "", "/");
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("times out a shared stalled script and loads a fresh script on retry", async () => {
  const failed = vi.fn();
  void generateRecaptchaToken().catch(failed);
  const firstScript = document.getElementById(scriptId);
  expect(firstScript).toBeInTheDocument();
  void generateRecaptchaToken().catch(failed);
  expect(document.querySelectorAll(`#${scriptId}`)).toHaveLength(1);

  await vi.advanceTimersByTimeAsync(8_000);
  expect(failed).toHaveBeenCalledWith(expect.objectContaining({ name: "RecaptchaTimeoutError" }));
  expect(failed).toHaveBeenCalledTimes(2);
  expect(firstScript).not.toBeInTheDocument();

  const retry = generateRecaptchaToken();
  const secondScript = document.getElementById(scriptId);
  expect(secondScript).toBeInTheDocument();
  expect(secondScript).not.toBe(firstScript);
  vi.stubGlobal("grecaptcha", {
    enterprise: { ready: (callback: () => void) => callback(), execute: vi.fn().mockResolvedValue("retry-token") },
  });
  secondScript!.dispatchEvent(new Event("load"));
  await expect(retry).resolves.toBe("retry-token");
});

it("preserves the existing null result after a script load error and allows another attempt", async () => {
  const attempt = generateRecaptchaToken();
  const script = document.getElementById(scriptId)!;
  script.dispatchEvent(new Event("error"));
  await expect(attempt).resolves.toBeNull();
  expect(script).not.toBeInTheDocument();
});

it("times out readiness without running a late callback", async () => {
  const execute = vi.fn().mockResolvedValue("late-token");
  const ready = vi.fn<(callback: () => void) => void>();
  vi.stubGlobal("grecaptcha", { enterprise: { ready, execute } });
  const failed = vi.fn();
  void generateRecaptchaToken().catch(failed);

  await vi.advanceTimersByTimeAsync(8_000);
  expect(failed).toHaveBeenCalledWith(expect.objectContaining({ name: "RecaptchaTimeoutError" }));
  ready.mock.calls[0][0]();
  expect(execute).not.toHaveBeenCalled();
});

it("bounds script loading and a stalled token request within the same deadline", async () => {
  const failed = vi.fn();
  void generateRecaptchaToken().catch(failed);
  await vi.advanceTimersByTimeAsync(4_000);
  const execute = vi.fn(() => new Promise<string>(() => {}));
  vi.stubGlobal("grecaptcha", { enterprise: { ready: (callback: () => void) => callback(), execute } });
  document.getElementById(scriptId)!.dispatchEvent(new Event("load"));

  await vi.advanceTimersByTimeAsync(3_999);
  expect(execute).toHaveBeenCalledTimes(1);
  expect(failed).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(1);
  expect(failed).toHaveBeenCalledWith(expect.objectContaining({ name: "RecaptchaTimeoutError" }));
});

it("preserves the existing null result when verification is explicitly disabled", async () => {
  window.history.replaceState({}, "", "/?no-third-party=1");
  await expect(generateRecaptchaToken()).resolves.toBeNull();
  expect(document.getElementById(scriptId)).toBeNull();
});
