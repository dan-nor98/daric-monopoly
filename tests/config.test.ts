import { expect, it } from "vitest";
import { configuration } from "../apps/api/config";
it("fails closed outside test and development", () => {
  for (const NODE_ENV of [undefined, "production", "staging"])
    expect(() =>
      configuration({ NODE_ENV, AUTH_DEV_MODE: "true", SMS_PROVIDER: "fake" }),
    ).toThrow();
  expect(() => configuration({ NODE_ENV: "test", SMS_DAILY_BUDGET: "0" })).toThrow();
});
