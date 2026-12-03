import { describe, it, expect } from "vitest";
import { ensureParagraphSpacing } from "@/lib/email/personalize-email";

describe("ensureParagraphSpacing", () => {
  it("ajoute une marge inline à un <p> sans attribut", () => {
    const result = ensureParagraphSpacing("<p>Bonjour</p>");
    expect(result).toBe('<p style="margin:0 0 16px 0">Bonjour</p>');
  });

  it("préserve un attribut existant (ex: class) et ajoute la marge", () => {
    const result = ensureParagraphSpacing('<p class="foo">Bonjour</p>');
    expect(result).toBe('<p class="foo" style="margin:0 0 16px 0">Bonjour</p>');
  });

  it("fusionne avec un style existant sans marge", () => {
    const result = ensureParagraphSpacing('<p style="color:red">Bonjour</p>');
    expect(result).toBe('<p style="color:red;margin:0 0 16px 0;">Bonjour</p>');
  });

  it("ne touche pas à un style qui définit déjà une marge", () => {
    const input = '<p style="margin:4px">Bonjour</p>';
    expect(ensureParagraphSpacing(input)).toBe(input);
  });

  it("applique la correction à plusieurs <p> dans le même contenu", () => {
    const result = ensureParagraphSpacing("<p>Un</p><p>Deux</p>");
    expect(result).toBe(
      '<p style="margin:0 0 16px 0">Un</p><p style="margin:0 0 16px 0">Deux</p>'
    );
  });
});
