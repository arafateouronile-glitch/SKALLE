/**
 * Convertit le HTML d'une signature (contentEditable, peut contenir des
 * <img>) en texte brut — pour les canaux qui ne peuvent pas afficher de HTML
 * (messages LinkedIn, emails texte brut du CSO agent). Les images sont
 * simplement retirées : un <img> n'a pas d'équivalent affichable en texte.
 */
export function signatureToPlainText(html: string): string {
  return html
    .replace(/<img\b[^>]*>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
