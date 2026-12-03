import { describe, it, expect, vi, afterEach } from "vitest";

vi.stubEnv("SERPER_API_KEY", "");
vi.stubEnv("APIFY_API_TOKEN", "");

vi.mock("@/lib/ai/serper", () => ({
  searchGoogle: vi.fn(async () => []),
  searchGoogleMaps: vi.fn(async () => []),
  searchGoogleReviews: vi.fn(async () => null),
}));

vi.mock("@/lib/ai/tools", () => ({
  linkedinProfileTool: {
    func: vi.fn(async () => JSON.stringify({ error: "not_found" })),
  },
}));

vi.mock("@/lib/ai/langchain", () => ({
  getClaude: vi.fn(() => ({ invoke: vi.fn() })),
}));

import { researchProspect } from "@/lib/prospection/prospect-researcher";
import { searchGoogleMaps, searchGoogleReviews } from "@/lib/ai/serper";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("SERPER_API_KEY", "");
  vi.stubEnv("APIFY_API_TOKEN", "");
  vi.clearAllMocks();
});

const baseProspect = {
  id: "p1",
  name: "Jean Dupont",
  company: "Acme Formation",
  jobTitle: "Directeur",
  linkedInUrl: null,
  email: null,
  location: null,
  notes: null,
};

describe("researchProspect — dégradation sans Serper/Apify", () => {
  it("renvoie une recherche vide mais valide, sans jamais lever d'exception", async () => {
    const research = await researchProspect(baseProspect);
    expect(research.linkedInRecentPosts).toEqual([]);
    expect(research.googleReviews).toEqual([]);
    expect(research.companyTrigger).toBeNull();
    expect(research.confidence).toBe("low");
  });
});

describe("researchProspect — posts LinkedIn préchargés (Apify)", () => {
  it("utilise le premier post préchargé comme recentLinkedInActivity", async () => {
    const posts = [
      { content: "Ravi d'annoncer notre nouvelle certification Qualiopi", postedAt: null, likes: 10, comments: 2 },
    ];
    const research = await researchProspect(baseProspect, { linkedInPosts: posts });
    expect(research.linkedInRecentPosts).toEqual(posts);
    expect(research.recentLinkedInActivity).toBe(posts[0].content);
  });
});

describe("researchProspect — profil LinkedIn préchargé (Apify)", () => {
  it("utilise le profil préchargé si aucune donnée extension Chrome", async () => {
    const profile = {
      about: "Expert en formation professionnelle depuis 10 ans",
      experiences: [{ title: "Directeur", company: "Acme Formation", description: null }],
    };
    const research = await researchProspect(baseProspect, { linkedInProfile: profile });
    expect(research.linkedInAbout).toBe(profile.about);
    expect(research.linkedInExperiences).toEqual(profile.experiences);
  });

  it("priorise la donnée extension Chrome (gratuite) sur le profil Apify (payant)", async () => {
    const profile = { about: "Depuis Apify", experiences: [] };
    const research = await researchProspect(
      { ...baseProspect, enrichmentData: { linkedIn: { about: "Depuis extension Chrome" } } },
      { linkedInProfile: profile }
    );
    expect(research.linkedInAbout).toBe("Depuis extension Chrome");
  });
});

describe("researchProspect — avis Google", () => {
  it("résout et renvoie les avis quand Serper les fournit", async () => {
    vi.stubEnv("SERPER_API_KEY", "fake-key");
    vi.mocked(searchGoogleMaps).mockResolvedValueOnce([
      { title: "Acme Formation", address: "", position: 1, placeId: "place123" },
    ]);
    vi.mocked(searchGoogleReviews).mockResolvedValueOnce([
      { rating: 5, snippet: "Super formation, équipe très pro", user: { name: "Marie" } },
    ]);

    const research = await researchProspect(baseProspect);

    expect(research.googleReviews).toEqual([
      { text: "Super formation, équipe très pro", rating: 5, author: "Marie" },
    ]);
  });

  it("dégrade silencieusement si l'endpoint reviews Serper échoue (null)", async () => {
    vi.stubEnv("SERPER_API_KEY", "fake-key");
    vi.mocked(searchGoogleMaps).mockResolvedValueOnce([
      { title: "Acme Formation", address: "", position: 1, placeId: "place123" },
    ]);
    vi.mocked(searchGoogleReviews).mockResolvedValueOnce(null);

    const research = await researchProspect(baseProspect);

    expect(research.googleReviews).toEqual([]);
  });
});
