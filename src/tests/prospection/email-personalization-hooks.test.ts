import { describe, it, expect, vi, beforeEach } from "vitest";
import type { ProspectResearch } from "@/lib/prospection/prospect-researcher";

const { mockFindUnique, mockFindMany } = vi.hoisted(() => ({
  mockFindUnique: vi.fn(async () => null as unknown),
  mockFindMany: vi.fn(async () => [] as unknown[]),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    prospect: {
      findUnique: mockFindUnique,
      findMany: mockFindMany,
    },
  },
}));

const { mockGatherRealSignals } = vi.hoisted(() => ({
  mockGatherRealSignals: vi.fn(),
}));

vi.mock("@/lib/prospection/prospect-researcher", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/prospection/prospect-researcher")>();
  return { ...actual, researchProspect: mockGatherRealSignals };
});

vi.mock("@/lib/ai/langchain", () => ({
  getClaude: vi.fn(() => ({ invoke: vi.fn() })),
}));

import { researchProspect } from "@/lib/prospection/email-personalization";

function baseSignals(overrides: Partial<ProspectResearch> = {}): ProspectResearch {
  return {
    companyTrigger: null,
    companyStage: "PME établie",
    hiringSignals: [],
    recentNews: [],
    techStack: [],
    linkedInHeadline: null,
    linkedInAbout: null,
    linkedInExperiences: [],
    linkedInRecentPosts: [],
    recentLinkedInActivity: null,
    googleReviews: [],
    jobTenure: null,
    recentJobChange: false,
    topPainPoint: "x",
    urgencySignal: "x",
    icebreakerLine: "x",
    suggestedAngle: "pain",
    researchedAt: new Date().toISOString(),
    confidence: "low",
    serperUsed: false,
    ...overrides,
  };
}

const prospect = {
  id: "p1",
  name: "Jean Dupont",
  email: "jean@acme.fr",
  company: "Acme",
};

beforeEach(() => {
  vi.clearAllMocks();
  mockFindUnique.mockResolvedValue(null);
});

describe("email-personalization — priorité des hooks de personnalisation", () => {
  it("company_trigger prime sur tout le reste", async () => {
    mockGatherRealSignals.mockResolvedValue(
      baseSignals({
        companyTrigger: "Levée de 5M€",
        linkedInRecentPosts: [{ content: "post", postedAt: null, likes: 0, comments: 0 }],
      })
    );
    const research = await researchProspect(prospect);
    expect(research.personalizationHook.source).toBe("company_trigger");
  });

  it("linkedin_post (vrai post Apify) prime sur google_reviews et le headline LinkedIn", async () => {
    mockGatherRealSignals.mockResolvedValue(
      baseSignals({
        linkedInRecentPosts: [{ content: "Mon post récent", postedAt: null, likes: 1, comments: 0 }],
        googleReviews: [{ text: "avis", rating: 5, author: null }],
        linkedInHeadline: "CEO chez Acme",
      })
    );
    const research = await researchProspect(prospect);
    expect(research.personalizationHook.source).toBe("linkedin_post");
  });

  it("google_reviews prime sur le headline LinkedIn et l'actu entreprise", async () => {
    mockGatherRealSignals.mockResolvedValue(
      baseSignals({
        googleReviews: [{ text: "avis client très positif", rating: 4, author: "Paul" }],
        linkedInHeadline: "CEO chez Acme",
        recentNews: ["Actu entreprise"],
      })
    );
    const research = await researchProspect(prospect);
    expect(research.personalizationHook.source).toBe("google_reviews");
  });

  it("sector_news (veille OF/Qualiopi en cache) prime sur le fallback industry_news générique", async () => {
    mockGatherRealSignals.mockResolvedValue(baseSignals());
    const research = await researchProspect(
      { ...prospect, industry: "Formation professionnelle" },
      undefined,
      undefined,
      [
        {
          id: "s1",
          title: "Nouvelle réglementation Qualiopi",
          summary: null,
          url: "https://exemple.fr/article",
          category: "regulation",
          sourceQuery: null,
          publishedAt: null,
          fetchedAt: new Date(),
        },
      ]
    );
    expect(research.personalizationHook.source).toBe("sector_news");
  });

  it("source=none quand aucun signal n'est disponible (pas d'industrie -> pas de fallback)", async () => {
    mockGatherRealSignals.mockResolvedValue(baseSignals());
    const research = await researchProspect(prospect);
    expect(research.personalizationHook.source).toBe("none");
  });
});
