import { afterEach, describe, expect, it, vi } from "vitest";
import { applyVirtualKey, detectTouchInput } from "./virtualKeyboard.jsx";

describe("applyVirtualKey", () => {
  it("appends characters and respects shift", () => {
    expect(applyVirtualKey("ab", "c")).toBe("abc");
    expect(applyVirtualKey("ab", "c", { shifted: true })).toBe("abC");
  });

  it("handles space and backspace", () => {
    expect(applyVirtualKey("foo", "space")).toBe("foo ");
    expect(applyVirtualKey("foo ", "backspace")).toBe("foo");
  });
});

describe("detectTouchInput", () => {
  const originalMaxTouchPoints = Object.getOwnPropertyDescriptor(navigator, "maxTouchPoints");
  const originalUserAgentData = Object.getOwnPropertyDescriptor(navigator, "userAgentData");

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalMaxTouchPoints) {
      Object.defineProperty(navigator, "maxTouchPoints", originalMaxTouchPoints);
    } else {
      delete navigator.maxTouchPoints;
    }
    if (originalUserAgentData) {
      Object.defineProperty(navigator, "userAgentData", originalUserAgentData);
    } else {
      delete navigator.userAgentData;
    }
  });

  function mockTouchEnvironment(userAgent, userAgentData) {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
    Object.defineProperty(navigator, "maxTouchPoints", {
      value: 5,
      configurable: true
    });
    if (userAgentData !== undefined) {
      Object.defineProperty(navigator, "userAgentData", {
        value: userAgentData,
        configurable: true
      });
    } else {
      delete navigator.userAgentData;
    }
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === "(pointer: coarse)" || query === "(hover: none)"
    }));
  }

  it("returns false on mobile browsers so the OS keyboard stays usable", () => {
    mockTouchEnvironment(
      "Mozilla/5.0 (Linux; Android 14; KFONWI) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36"
    );

    expect(detectTouchInput()).toBe(false);
  });

  it("returns false on desktop-mode Android via userAgentData.platform", () => {
    mockTouchEnvironment(
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36",
      { platform: "Android" }
    );

    expect(detectTouchInput()).toBe(false);
  });

  it("returns true on Linux touchscreens without a mobile user agent", () => {
    mockTouchEnvironment(
      "Mozilla/5.0 (X11; Linux aarch64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36"
    );

    expect(detectTouchInput()).toBe(true);
  });
});
