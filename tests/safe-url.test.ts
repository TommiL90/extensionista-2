import { describe, expect, it } from "vitest";
import { FEEDBACK_FORM_HOSTS, safeExternalUrl, safePhoneDigits, safeSiteUrl } from "@/lib/safe-url";

describe("safe-url", () => {
  it("aceita só Google Forms em https", () => {
    expect(safeExternalUrl("https://docs.google.com/forms/d/e/x/viewform", FEEDBACK_FORM_HOSTS)).toBe("https://docs.google.com/forms/d/e/x/viewform");
    expect(safeExternalUrl("https://forms.gle/abc", FEEDBACK_FORM_HOSTS)).toBe("https://forms.gle/abc");
    expect(safeExternalUrl("javascript:alert(1)", FEEDBACK_FORM_HOSTS)).toBeNull();
    expect(safeExternalUrl("http://docs.google.com/forms", FEEDBACK_FORM_HOSTS)).toBeNull();
    expect(safeExternalUrl("https://evil.example/forms", FEEDBACK_FORM_HOSTS)).toBeNull();
    expect(safeExternalUrl("https://user:pw@docs.google.com/", FEEDBACK_FORM_HOSTS)).toBeNull();
    expect(safeExternalUrl(undefined, FEEDBACK_FORM_HOSTS)).toBeNull();
  });
  it("normaliza a URL do site", () => {
    expect(safeSiteUrl("https://qualpraia.com.br/", "https://f")).toBe("https://qualpraia.com.br");
    expect(safeSiteUrl("http://localhost:3000", "https://f")).toBe("http://localhost:3000");
    expect(safeSiteUrl("http://qualpraia.com.br", "https://f")).toBe("https://f");
    expect(safeSiteUrl("lixo", "https://f")).toBe("https://f");
  });
  it("valida o WhatsApp", () => {
    expect(safePhoneDigits("+55 (48) 99999-0000")).toBe("5548999990000");
    expect(safePhoneDigits("123")).toBe("");
  });
});
