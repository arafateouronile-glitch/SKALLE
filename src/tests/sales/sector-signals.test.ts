import { describe, it, expect, vi, beforeEach } from "vitest";

const { state, mockUpsert, mockDeleteMany, mockFindMany } = vi.hoisted(() => {
  const s = { upserts: [] as Array<{ where: { url: string }; create: Record<string, unknown> }> };
  return {
    state: s,
    mockUpsert: vi.fn((args: { where: { url: string }; create: Record<string, unknown> }) => {
      s.upserts.push(args);
      return args.create;
    }),
    mockDeleteMany: vi.fn(async () => ({ count: 0 })),
    mockFindMany: vi.fn(async () => []),
  };
});

vi.mock("@/lib/prisma", () => ({
  prisma: {
    sectorSignal: {
      upsert: mockUpsert,
      deleteMany: mockDeleteMany,
      findMany: mockFindMany,
    },
  },
}));

const { mockSearchGoogleNews } = vi.hoisted(() => ({
  mockSearchGoogleNews: vi.fn(async () => [] as Array<{ title: string; link: string; snippet?: string; date?: string }>),
}));

vi.mock("@/lib/ai/serper", () => ({
  searchGoogleNews: mockSearchGoogleNews,
}));

import { syncSectorSignals, getRelevantSectorNews } from "@/lib/services/sales/sector-signals";

beforeEach(() => {
  vi.clearAllMocks();
  state.upserts = [];
});

describe("syncSectorSignals", () => {
  it("upsert un signal par résultat valide (titre + lien)", async () => {
    mockSearchGoogleNews.mockResolvedValue([
      { title: "Nouvelle règle Qualiopi", link: "https://exemple.fr/1", snippet: "résumé" },
    ]);

    const result = await syncSectorSignals();

    expect(result.upserted).toBeGreaterThan(0);
    expect(state.upserts[0].where.url).toBe("https://exemple.fr/1");
  });

  it("ignore les résultats sans titre ou sans lien", async () => {
    mockSearchGoogleNews.mockResolvedValue([
      { title: "", link: "https://exemple.fr/2" },
      { title: "Titre sans lien", link: "" },
    ]);

    const result = await syncSectorSignals();

    expect(result.upserted).toBe(0);
    expect(state.upserts).toHaveLength(0);
  });

  it("dégrade silencieusement si une requête Serper échoue (pas d'exception propagée)", async () => {
    mockSearchGoogleNews.mockRejectedValue(new Error("Serper down"));

    await expect(syncSectorSignals()).resolves.toBeDefined();
  });
});

describe("getRelevantSectorNews", () => {
  it("ne fait aucun appel réseau — simple lecture DB", async () => {
    await getRelevantSectorNews(2);
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 2 })
    );
    expect(mockSearchGoogleNews).not.toHaveBeenCalled();
  });
});
