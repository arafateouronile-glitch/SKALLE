"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { AppTopBar } from "@/components/modules/app-topbar";
import {
  Loader2,
  RefreshCw,
  Download,
  Sparkles,
  Image as ImageIcon,
  Monitor,
  X,
  Plus,
  LayoutGrid,
  ChevronLeft,
  Zap,
  SendHorizonal,
  MessageSquare,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PinterestResult {
  imageUrl: string;
  thumbnailUrl: string;
  title: string;
  pinUrl: string;
}

interface AngleSuggestion {
  id: string;
  label: string;
  hook: string;
  why: string;
}

interface AdCopy {
  headline: string;
  body: string;
  cta: string;
  angle: string;
}

type AdFormat = "square" | "portrait" | "landscape";
type CopyStep = "idle" | "angles" | "copy";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

interface SavedAd {
  id: string;
  imageUrl: string | null;
  headline: string | null;
  body: string | null;
  cta: string | null;
  format: string;
  createdAt: string;
}

const FORMATS: { id: AdFormat; label: string; desc: string; size: string; device: string }[] = [
  { id: "square",    label: "Carré",   desc: "1:1",  size: "1024×1024", device: "📱 Smartphone" },
  { id: "portrait",  label: "Story",   desc: "4:5",  size: "1024×1536", device: "📱 Smartphone" },
  { id: "landscape", label: "Paysage", desc: "3:2",  size: "1536×1024", device: "💻 Laptop" },
];

const ANGLE_EMOJI: Record<string, string> = {
  TRANSFORMATION:  "🔄",
  PREUVE_SOCIALE:  "⭐",
  CURIOSITÉ:       "🤔",
  URGENCE:         "⏱️",
  BÉNÉFICE_DIRECT: "💡",
  DOULEUR:         "🎯",
  AUTORITÉ:        "🏆",
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-[18px] p-5 ${className ?? ""}`}
      style={{ background: "var(--bg-card)", border: "1px solid var(--line)", boxShadow: "var(--card-shadow)" }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span style={{ color: "var(--emerald-fg)" }}>{icon}</span>
      <span className="text-[11px] font-mono uppercase tracking-[0.14em]" style={{ color: "var(--fg-mute)" }}>
        {label}
      </span>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function StaticAdsPage() {
  // Pinterest state
  const pinterestInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  const [pinterestMode, setPinterestMode] = useState<"search" | "url">("search");
  const [pinterestUrlInput, setPinterestUrlInput] = useState("");
  const [pinterestQuery, setPinterestQuery] = useState("");
  const [pinterestResults, setPinterestResults] = useState<PinterestResult[]>([]);
  const [selectedPinterestUrl, setSelectedPinterestUrl] = useState<string | null>(null);
  const [pinterestPreview, setPinterestPreview] = useState<string | null>(null);
  const [isLoadingPinterestUrl, setIsLoadingPinterestUrl] = useState(false);
  const [isSearchingPinterest, setIsSearchingPinterest] = useState(false);

  // Screenshot state (max 3)
  const screenshotInputRef = useRef<HTMLInputElement>(null);
  const [screenshotFiles, setScreenshotFiles] = useState<File[]>([]);
  const [screenshotPreviews, setScreenshotPreviews] = useState<string[]>([]);

  // Copy flow state
  const [copyStep, setCopyStep] = useState<CopyStep>("idle");
  const [angles, setAngles] = useState<AngleSuggestion[]>([]);
  const [isLoadingAngles, setIsLoadingAngles] = useState(false);
  const [selectedAngle, setSelectedAngle] = useState<string | null>(null);
  const [copy, setCopy] = useState<AdCopy | null>(null);
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);

  // Image generation state
  const [format, setFormat] = useState<AdFormat>("square");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

  // Chat / refinement state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isRefining, setIsRefining] = useState(false);

  const [error, setError] = useState<string | null>(null);

  // Gallery state
  const [savedAds, setSavedAds] = useState<SavedAd[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [lightboxAd, setLightboxAd] = useState<SavedAd | null>(null);

  useEffect(() => {
    fetch("/api/static-ads")
      .then((r) => r.json() as Promise<{ ads?: SavedAd[] }>)
      .then(({ ads }) => { if (ads) setSavedAds(ads); })
      .catch(() => {})
      .finally(() => setLoadingGallery(false));
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // ── Screenshot handlers ───────────────────────────────────────────────────

  function handleScreenshotFiles(files: FileList | null) {
    if (!files) return;
    const remaining = 3 - screenshotFiles.length;
    const toAdd = Array.from(files).slice(0, remaining);
    setScreenshotFiles((prev) => [...prev, ...toAdd]);
    setScreenshotPreviews((prev) => [...prev, ...toAdd.map((f) => URL.createObjectURL(f))]);
  }

  function removeScreenshot(idx: number) {
    URL.revokeObjectURL(screenshotPreviews[idx]);
    setScreenshotFiles((prev) => prev.filter((_, i) => i !== idx));
    setScreenshotPreviews((prev) => prev.filter((_, i) => i !== idx));
  }

  // ── Step 1 : Suggest angles ───────────────────────────────────────────────

  const handleSuggestAngles = useCallback(async () => {
    setIsLoadingAngles(true);
    setCopyStep("angles");
    setAngles([]);
    setSelectedAngle(null);
    setCopy(null);
    setError(null);
    try {
      const res = await fetch("/api/static-ads/suggest-angles", { method: "POST" });
      const data = (await res.json()) as { angles?: AngleSuggestion[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Erreur lors du chargement des angles.");
        setCopyStep("idle");
        return;
      }
      setAngles(data.angles ?? []);
    } catch {
      setError("Erreur réseau lors du chargement des angles.");
      setCopyStep("idle");
    } finally {
      setIsLoadingAngles(false);
    }
  }, []);

  // ── Step 2 : Generate copy for chosen angle ───────────────────────────────

  const handleGenerateCopy = useCallback(async (angle: string) => {
    setSelectedAngle(angle);
    setIsGeneratingCopy(true);
    setCopy(null);
    setCopyStep("copy");
    setError(null);
    try {
      const res = await fetch("/api/static-ads/generate-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ angle }),
      });
      const data = (await res.json()) as AdCopy & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Erreur lors de la génération du copy.");
        setCopyStep("angles");
        return;
      }
      setCopy({ headline: data.headline, body: data.body, cta: data.cta, angle: data.angle });
    } catch {
      setError("Erreur réseau lors de la génération du copy.");
      setCopyStep("angles");
    } finally {
      setIsGeneratingCopy(false);
    }
  }, []);

  // ── Pinterest handlers ────────────────────────────────────────────────────

  async function handleLoadPinterestUrl() {
    const url = pinterestUrlInput.trim();
    if (!url || isLoadingPinterestUrl) return;
    setIsLoadingPinterestUrl(true);
    setError(null);
    try {
      const res = await fetch("/api/video-ads/pinterest-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Impossible de charger l'image depuis ce lien.");
        return;
      }
      const imageUrl = data.imageUrl!;
      setSelectedPinterestUrl(imageUrl);
      setPinterestPreview(imageUrl);
      void handleSuggestAngles();
    } catch {
      setError("Erreur réseau lors du chargement du lien Pinterest.");
    } finally {
      setIsLoadingPinterestUrl(false);
    }
  }

  async function handlePinterestSearch() {
    const q = pinterestQuery.trim();
    if (!q || isSearchingPinterest) return;
    setIsSearchingPinterest(true);
    setPinterestResults([]);
    setSelectedPinterestUrl(null);
    setPinterestPreview(null);
    setError(null);
    try {
      const res = await fetch("/api/video-ads/pinterest-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = (await res.json()) as { results?: PinterestResult[]; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Erreur lors de la recherche Pinterest.");
        return;
      }
      setPinterestResults(data.results ?? []);
    } catch {
      setError("Erreur réseau lors de la recherche Pinterest.");
    } finally {
      setIsSearchingPinterest(false);
    }
  }

  function handleSelectResult(r: PinterestResult) {
    setSelectedPinterestUrl(r.imageUrl);
    setPinterestPreview(r.thumbnailUrl);
    void handleSuggestAngles();
  }

  // ── Image generation (FormData) ───────────────────────────────────────────

  async function handleGenerateImage() {
    if (!selectedPinterestUrl || !copy) return;
    setIsGeneratingImage(true);
    setGeneratedImageUrl(null);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("pinterestImageUrl", selectedPinterestUrl);
      fd.append("headline", copy.headline);
      fd.append("body", copy.body);
      fd.append("cta", copy.cta);
      fd.append("format", format);
      screenshotFiles.forEach((f) => fd.append("screenshotFile", f));

      const res = await fetch("/api/static-ads/generate-image", { method: "POST", body: fd });
      const data = (await res.json()) as { imageUrl?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? "Erreur lors de la génération de la pub.");
        return;
      }
      setGeneratedImageUrl(data.imageUrl!);
      setChatMessages([]);
      fetch("/api/static-ads")
        .then((r) => r.json() as Promise<{ ads?: SavedAd[] }>)
        .then(({ ads }) => { if (ads) setSavedAds(ads); })
        .catch(() => {});
    } catch {
      setError("Erreur réseau lors de la génération.");
    } finally {
      setIsGeneratingImage(false);
    }
  }

  async function handleRefine() {
    const instruction = chatInput.trim();
    if (!instruction || !generatedImageUrl || !copy || isRefining) return;

    setChatMessages((prev) => [...prev, { role: "user", text: instruction }]);
    setChatInput("");
    setIsRefining(true);

    try {
      const fd = new FormData();
      fd.append("previousImageUrl", generatedImageUrl);
      fd.append("refinementNote", instruction);
      fd.append("headline", copy.headline);
      fd.append("body", copy.body);
      fd.append("cta", copy.cta);
      fd.append("format", format);

      const res = await fetch("/api/static-ads/generate-image", { method: "POST", body: fd });
      const data = (await res.json()) as { imageUrl?: string; error?: string };

      if (!res.ok) {
        setChatMessages((prev) => [
          ...prev,
          { role: "assistant", text: `Erreur : ${data.error ?? "Impossible de raffiner la pub."}` },
        ]);
        return;
      }

      setGeneratedImageUrl(data.imageUrl!);
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Pub mise à jour. Continuez à affiner si besoin." },
      ]);

      fetch("/api/static-ads")
        .then((r) => r.json() as Promise<{ ads?: SavedAd[] }>)
        .then(({ ads }) => { if (ads) setSavedAds(ads); })
        .catch(() => {});
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Erreur réseau lors du raffinage." },
      ]);
    } finally {
      setIsRefining(false);
    }
  }

  async function downloadImage(url: string, filename: string) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(url, "_blank");
    }
  }

  function clearPinterest() {
    setSelectedPinterestUrl(null);
    setPinterestPreview(null);
    setPinterestResults([]);
    setPinterestQuery("");
    setPinterestUrlInput("");
    setCopy(null);
    setCopyStep("idle");
    setAngles([]);
    setSelectedAngle(null);
    setGeneratedImageUrl(null);
    setChatMessages([]);
    setChatInput("");
    setError(null);
  }

  const selectedFormat = FORMATS.find((f) => f.id === format)!;
  const canGenerate = !!selectedPinterestUrl && !!copy && !isGeneratingImage;

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <>
      <AppTopBar
        title="Pubs Statiques"
        breadcrumb="marketing-os / studio / pubs-statiques"
        accent="emerald"
      />

      <div className="p-6 space-y-5 max-w-[860px]">

        {/* ── Bouton bibliothèque ─────────────────────────────────────────────── */}
        <div className="flex items-center justify-end">
          <button
            onClick={() => setGalleryOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-[10px] text-[12.5px] font-semibold transition-all hover:brightness-110"
            style={{ background: "var(--bg-card)", border: "1px solid var(--line)", color: "var(--fg)", boxShadow: "var(--card-shadow)" }}
          >
            <LayoutGrid size={14} style={{ color: "var(--emerald-fg)" }} />
            Bibliothèque
            {!loadingGallery && savedAds.length > 0 && (
              <span
                className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                style={{ background: "var(--emerald-fg)", color: "#fff" }}
              >
                {savedAds.length}
              </span>
            )}
            {loadingGallery && <Loader2 size={12} className="animate-spin" style={{ color: "var(--fg-mute)" }} />}
          </button>
        </div>

        {error && (
          <div
            className="px-4 py-3 rounded-[10px] text-[12.5px]"
            style={{ background: "var(--danger-soft)", border: "1px solid var(--danger-line)", color: "var(--danger-fg)" }}
          >
            {error}
          </div>
        )}

        {/* ── Étape 1 : Scène Pinterest ──────────────────────────────────────── */}
        <Card>
          <div className="flex items-center justify-between">
            <SectionLabel icon={<span style={{ fontSize: 14 }}>📌</span>} label="Scène Pinterest" />
            {selectedPinterestUrl && (
              <button
                onClick={clearPinterest}
                className="text-[10px] px-2 py-1 rounded-[6px] mb-3 transition-colors"
                style={{ color: "var(--fg-mute)", border: "1px solid var(--line)" }}
              >
                Effacer
              </button>
            )}
          </div>

          <div className="space-y-3">
            {/* Mode toggle */}
            <div className="flex rounded-[8px] overflow-hidden" style={{ border: "1px solid var(--line)" }}>
              <button
                onClick={() => setPinterestMode("search")}
                className="flex-1 py-1.5 text-[10px] font-semibold transition-colors"
                style={{
                  background: pinterestMode === "search" ? "var(--emerald-fg)" : "var(--bg-secondary)",
                  color: pinterestMode === "search" ? "#fff" : "var(--fg-mute)",
                  borderRight: "1px solid var(--line)",
                }}
              >
                🔍 Recherche
              </button>
              <button
                onClick={() => setPinterestMode("url")}
                className="flex-1 py-1.5 text-[10px] font-semibold transition-colors"
                style={{
                  background: pinterestMode === "url" ? "var(--emerald-fg)" : "var(--bg-secondary)",
                  color: pinterestMode === "url" ? "#fff" : "var(--fg-mute)",
                }}
              >
                🔗 Lien
              </button>
            </div>

            {pinterestMode === "url" ? (
              <div className="space-y-2">
                <div className="flex gap-1.5">
                  <input
                    type="url"
                    value={pinterestUrlInput}
                    onChange={(e) => setPinterestUrlInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLoadPinterestUrl()}
                    placeholder="https://www.pinterest.com/pin/... ou i.pinimg.com/..."
                    className="flex-1 rounded-[8px] px-2.5 py-1.5 text-[11px] outline-none"
                    style={{ background: "var(--bg)", border: "1px solid var(--line)", color: "var(--fg)" }}
                  />
                  <button
                    onClick={handleLoadPinterestUrl}
                    disabled={!pinterestUrlInput.trim() || isLoadingPinterestUrl}
                    className="rounded-[8px] px-3 py-1.5 text-[11px] font-semibold transition-colors"
                    style={{
                      background: "var(--emerald-fg)",
                      color: "#fff",
                      opacity: !pinterestUrlInput.trim() || isLoadingPinterestUrl ? 0.5 : 1,
                      cursor: !pinterestUrlInput.trim() || isLoadingPinterestUrl ? "not-allowed" : "pointer",
                    }}
                  >
                    {isLoadingPinterestUrl ? <Loader2 size={11} className="animate-spin" /> : "↗"}
                  </button>
                </div>
                <p className="text-[10px]" style={{ color: "var(--fg-mute)" }}>
                  Lien d&apos;un pin Pinterest, d&apos;un board, ou URL directe pinimg.com
                </p>
              </div>
            ) : (
              <>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={pinterestQuery}
                    onChange={(e) => setPinterestQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handlePinterestSearch()}
                    placeholder="Ex: femme lifestyle appartement..."
                    className="flex-1 rounded-[8px] px-2.5 py-1.5 text-[11px] outline-none"
                    style={{ background: "var(--bg)", border: "1px solid var(--line)", color: "var(--fg)" }}
                  />
                  <button
                    onClick={handlePinterestSearch}
                    disabled={!pinterestQuery.trim() || isSearchingPinterest}
                    className="rounded-[8px] px-3 py-1.5 text-[11px] font-semibold transition-colors"
                    style={{
                      background: "var(--emerald-fg)",
                      color: "#fff",
                      opacity: !pinterestQuery.trim() || isSearchingPinterest ? 0.5 : 1,
                      cursor: !pinterestQuery.trim() || isSearchingPinterest ? "not-allowed" : "pointer",
                    }}
                  >
                    {isSearchingPinterest ? <Loader2 size={11} className="animate-spin" /> : "🔍"}
                  </button>
                </div>

                {isSearchingPinterest && (
                  <div className="flex items-center justify-center py-6 gap-2" style={{ color: "var(--fg-mute)" }}>
                    <Loader2 size={14} className="animate-spin" />
                    <span className="text-[11px]">Recherche Pinterest...</span>
                  </div>
                )}

                {!isSearchingPinterest && pinterestResults.length > 0 && (
                  <div className="grid grid-cols-4 gap-1.5 max-h-[280px] overflow-y-auto pr-1">
                    {pinterestResults.map((r, i) => (
                      <button
                        key={i}
                        onClick={() => handleSelectResult(r)}
                        className="aspect-square rounded-[6px] overflow-hidden transition-all"
                        style={{
                          border: selectedPinterestUrl === r.imageUrl
                            ? "2px solid var(--emerald-fg)"
                            : "2px solid transparent",
                          padding: 0,
                        }}
                        title={r.title}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={r.thumbnailUrl}
                          alt={r.title}
                          className="w-full h-full object-cover"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                        />
                      </button>
                    ))}
                  </div>
                )}

                {!isSearchingPinterest && pinterestResults.length === 0 && !pinterestPreview && (
                  <div
                    className="w-full rounded-[8px] py-5 text-center text-[11px]"
                    style={{ background: "var(--bg)", border: "1px dashed var(--line)", color: "var(--fg-mute)" }}
                  >
                    Recherchez une ambiance visuelle · La scène donne le style à la pub
                  </div>
                )}
              </>
            )}

            {/* Selected preview */}
            {pinterestPreview && (
              <div className="relative rounded-[10px] overflow-hidden" style={{ border: "1px solid var(--emerald-line)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={pinterestPreview}
                  alt="Scène sélectionnée"
                  className="w-full object-contain"
                  style={{ maxHeight: 240 }}
                />
                <button
                  onClick={clearPinterest}
                  className="absolute top-1.5 right-1.5 rounded-full w-5 h-5 flex items-center justify-center text-[9px] font-bold"
                  style={{ background: "rgba(0,0,0,0.6)", color: "#fff" }}
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </Card>

        {/* ── Étape 2 : Captures produit ─────────────────────────────────────── */}
        <Card>
          <div className="flex items-center justify-between">
            <SectionLabel icon={<Monitor size={13} />} label="Captures produit" />
            {screenshotFiles.length > 0 && (
              <span className="text-[10px] mb-3" style={{ color: "var(--fg-mute)" }}>
                {screenshotFiles.length}/3 captures
              </span>
            )}
          </div>

          <input
            ref={screenshotInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            multiple
            className="hidden"
            onChange={(e) => handleScreenshotFiles(e.target.files)}
          />

          {screenshotFiles.length === 0 ? (
            <button
              onClick={() => screenshotInputRef.current?.click()}
              className="w-full rounded-[10px] py-6 flex flex-col items-center gap-2 transition-all hover:brightness-[0.97]"
              style={{ background: "var(--bg)", border: "1px dashed var(--line)" }}
            >
              <Monitor size={20} style={{ color: "var(--fg-mute)", opacity: 0.4 }} />
              <span className="text-[11.5px] font-medium" style={{ color: "var(--fg-mute)" }}>
                Ajouter des captures d&apos;écran de votre app
              </span>
              <span className="text-[10px]" style={{ color: "var(--fg-mute)", opacity: 0.7 }}>
                Dashboard, feature page, résultats… — jusqu&apos;à 3 captures
              </span>
            </button>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {screenshotPreviews.map((url, i) => (
                  <div
                    key={i}
                    className="relative rounded-[8px] overflow-hidden aspect-video"
                    style={{ border: "1px solid var(--emerald-line)" }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt={`Capture ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeScreenshot(i)}
                      className="absolute top-1 right-1 rounded-full w-5 h-5 flex items-center justify-center transition-all hover:scale-110"
                      style={{ background: "rgba(0,0,0,0.65)", color: "#fff" }}
                    >
                      <X size={9} />
                    </button>
                    <div
                      className="absolute bottom-0 left-0 right-0 px-1.5 py-0.5 text-[8px] font-semibold"
                      style={{ background: "rgba(0,0,0,0.5)", color: "#fff" }}
                    >
                      Capture {i + 1}
                    </div>
                  </div>
                ))}
                {screenshotFiles.length < 3 && (
                  <button
                    onClick={() => screenshotInputRef.current?.click()}
                    className="aspect-video rounded-[8px] flex flex-col items-center justify-center gap-1 transition-all hover:brightness-[0.97]"
                    style={{ background: "var(--bg)", border: "1px dashed var(--line)" }}
                  >
                    <Plus size={14} style={{ color: "var(--fg-mute)" }} />
                    <span className="text-[9px]" style={{ color: "var(--fg-mute)" }}>Ajouter</span>
                  </button>
                )}
              </div>
            </div>
          )}

          <p className="text-[10px] mt-3" style={{ color: "var(--fg-mute)" }}>
            L&apos;IA intègre votre app dans un mockup {selectedFormat.device} selon le format choisi
          </p>
        </Card>

        {/* ── Étape 3 : Angle + Copy IA ──────────────────────────────────────── */}
        <Card>
          {/* Header */}
          <div className="flex items-center justify-between">
            <SectionLabel icon={<Sparkles size={13} />} label="Copy IA" />
            <div className="flex items-center gap-2 mb-3">
              {copyStep === "copy" && !isGeneratingCopy && selectedAngle && (
                <button
                  onClick={() => { setCopyStep("angles"); setCopy(null); }}
                  className="flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-[6px] transition-all hover:brightness-110"
                  style={{ background: "var(--bg)", color: "var(--fg-mute)", border: "1px solid var(--line)" }}
                >
                  <ChevronLeft size={10} />
                  Angles
                </button>
              )}
              {copyStep === "copy" && !isGeneratingCopy && selectedAngle && copy && (
                <button
                  onClick={() => void handleGenerateCopy(selectedAngle)}
                  className="flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-[6px] transition-all hover:brightness-110"
                  style={{ background: "var(--emerald-soft)", color: "var(--emerald-fg)", border: "1px solid var(--emerald-line)" }}
                >
                  <RefreshCw size={10} />
                  Régénérer
                </button>
              )}
            </div>
          </div>

          {/* ── Idle : waiting for Pinterest ── */}
          {copyStep === "idle" && (
            <p className="text-[12px]" style={{ color: "var(--fg-mute)" }}>
              Sélectionne d&apos;abord une image Pinterest — les angles publicitaires seront proposés automatiquement.
            </p>
          )}

          {/* ── Loading angles ── */}
          {isLoadingAngles && (
            <div className="flex items-center gap-2 py-5" style={{ color: "var(--fg-mute)" }}>
              <Loader2 size={14} className="animate-spin" style={{ color: "var(--emerald-fg)" }} />
              <span className="text-[12px]">Analyse de la marque et sélection des angles…</span>
            </div>
          )}

          {/* ── Angle selection ── */}
          {copyStep === "angles" && !isLoadingAngles && angles.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] mb-3" style={{ color: "var(--fg-mute)" }}>
                Choisissez l&apos;angle publicitaire — le copy sera généré en conséquence.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {angles.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => void handleGenerateCopy(a.id)}
                    className="text-left p-3.5 rounded-[12px] transition-all hover:brightness-105 hover:-translate-y-0.5"
                    style={{
                      background: selectedAngle === a.id ? "var(--emerald-soft)" : "var(--bg)",
                      border: selectedAngle === a.id
                        ? "1.5px solid var(--emerald-fg)"
                        : "1px solid var(--line)",
                    }}
                  >
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span style={{ fontSize: 14 }}>{ANGLE_EMOJI[a.id] ?? "💬"}</span>
                      <span
                        className="text-[11px] font-bold tracking-wide uppercase"
                        style={{ color: selectedAngle === a.id ? "var(--emerald-fg)" : "var(--fg)" }}
                      >
                        {a.label}
                      </span>
                    </div>
                    <p
                      className="text-[11.5px] font-medium leading-snug mb-1.5"
                      style={{ color: selectedAngle === a.id ? "var(--emerald-fg)" : "var(--fg)", fontStyle: "italic" }}
                    >
                      &ldquo;{a.hook}&rdquo;
                    </p>
                    <p className="text-[10px] leading-relaxed" style={{ color: "var(--fg-mute)" }}>
                      {a.why}
                    </p>
                    <div className="flex items-center justify-end mt-2">
                      <span
                        className="text-[9px] font-semibold flex items-center gap-0.5"
                        style={{ color: selectedAngle === a.id ? "var(--emerald-fg)" : "var(--fg-mute)" }}
                      >
                        <Zap size={9} />
                        Générer ce copy
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => void handleSuggestAngles()}
                className="w-full mt-1 py-2 rounded-[8px] text-[10.5px] font-medium flex items-center justify-center gap-1.5 transition-all hover:brightness-[0.97]"
                style={{ color: "var(--fg-mute)", border: "1px dashed var(--line)" }}
              >
                <RefreshCw size={10} />
                Proposer d&apos;autres angles
              </button>
            </div>
          )}

          {/* ── Generating copy ── */}
          {isGeneratingCopy && (
            <div className="flex items-center gap-2 py-4" style={{ color: "var(--fg-mute)" }}>
              <Loader2 size={14} className="animate-spin" style={{ color: "var(--emerald-fg)" }} />
              <span className="text-[12px]">
                Génération du copy en angle&nbsp;
                <span className="font-semibold" style={{ color: "var(--emerald-fg)" }}>
                  {selectedAngle ?? ""}
                </span>
                …
              </span>
            </div>
          )}

          {/* ── Copy editing ── */}
          {copyStep === "copy" && copy && !isGeneratingCopy && (
            <div className="space-y-3">
              {/* Angle badge */}
              <div className="flex items-center gap-2">
                <span style={{ fontSize: 13 }}>{ANGLE_EMOJI[copy.angle] ?? "💬"}</span>
                <span
                  className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide"
                  style={{ background: "var(--emerald-soft)", color: "var(--emerald-fg)" }}
                >
                  {copy.angle.replace(/_/g, " ")}
                </span>
              </div>

              <div>
                <label className="block text-[10px] font-semibold mb-1" style={{ color: "var(--fg-mute)" }}>
                  HEADLINE
                </label>
                <input
                  value={copy.headline}
                  onChange={(e) => setCopy({ ...copy, headline: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] text-[13px] font-semibold outline-none"
                  style={{ background: "var(--bg)", border: "1px solid var(--line)", color: "var(--fg)" }}
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold mb-1" style={{ color: "var(--fg-mute)" }}>
                  CORPS
                </label>
                <textarea
                  value={copy.body}
                  onChange={(e) => setCopy({ ...copy, body: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 rounded-[8px] text-[12.5px] outline-none resize-none"
                  style={{ background: "var(--bg)", border: "1px solid var(--line)", color: "var(--fg)" }}
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold mb-1" style={{ color: "var(--fg-mute)" }}>
                  CTA
                </label>
                <input
                  value={copy.cta}
                  onChange={(e) => setCopy({ ...copy, cta: e.target.value })}
                  className="w-full px-3 py-2 rounded-[8px] text-[12.5px] font-medium outline-none"
                  style={{ background: "var(--bg)", border: "1px solid var(--line)", color: "var(--fg)" }}
                />
              </div>
            </div>
          )}
        </Card>

        {/* ── Étape 4 : Format + Génération ─────────────────────────────────── */}
        <Card>
          <SectionLabel icon={<ImageIcon size={13} />} label="Format & Génération" />

          <div className="grid grid-cols-3 gap-2 mb-4">
            {FORMATS.map((f) => {
              const active = format === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setFormat(f.id)}
                  className="p-3 rounded-[10px] text-left transition-all"
                  style={
                    active
                      ? { background: "var(--emerald-soft)", border: "2px solid var(--emerald-fg)" }
                      : { background: "var(--bg)", border: "1px solid var(--line)" }
                  }
                >
                  <p className="text-[13px] font-semibold" style={{ color: active ? "var(--emerald-fg)" : "var(--fg)" }}>
                    {f.label}
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: "var(--fg-mute)" }}>
                    {f.desc} — {f.size}
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: active ? "var(--emerald-fg)" : "var(--fg-mute)", opacity: active ? 1 : 0.7 }}>
                    {f.device}
                  </p>
                </button>
              );
            })}
          </div>

          {screenshotFiles.length > 0 && (
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-[8px] mb-3 text-[11px]"
              style={{ background: "var(--emerald-soft)", color: "var(--emerald-fg)", border: "1px solid var(--emerald-line)" }}
            >
              <Monitor size={12} />
              {screenshotFiles.length} capture{screenshotFiles.length > 1 ? "s" : ""} intégrée{screenshotFiles.length > 1 ? "s" : ""} dans le mockup {selectedFormat.device}
            </div>
          )}

          <button
            onClick={handleGenerateImage}
            disabled={!canGenerate}
            className="w-full py-3 rounded-[10px] text-[13px] font-semibold transition-all hover:brightness-110 flex items-center justify-center gap-2"
            style={{
              background: !canGenerate ? "var(--bg-secondary)" : "var(--emerald-fg)",
              color: !canGenerate ? "var(--fg-mute)" : "#fff",
              opacity: isGeneratingImage ? 0.7 : 1,
              cursor: !canGenerate ? "not-allowed" : "pointer",
            }}
          >
            {isGeneratingImage ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                Génération en cours… (~20s)
              </>
            ) : (
              <>
                <Sparkles size={14} />
                Générer · 5 crédits
              </>
            )}
          </button>

          {!canGenerate && !isGeneratingImage && (
            <p className="text-[10px] text-center mt-2" style={{ color: "var(--fg-mute)" }}>
              {!selectedPinterestUrl
                ? "Sélectionne d'abord une image Pinterest"
                : !copy
                ? "Choisis un angle et génère le copy d'abord"
                : ""}
            </p>
          )}

          {isGeneratingImage && (
            <p className="text-[10px] text-center mt-2" style={{ color: "var(--fg-mute)" }}>
              gpt-image-1 compose votre pub avec{screenshotFiles.length > 0 ? " l'app intégrée dans le mockup" : " votre scène Pinterest"}…
            </p>
          )}
        </Card>

        {/* ── Résultat ───────────────────────────────────────────────────────── */}
        {generatedImageUrl && (
          <>
            {/* ── Résultat ────────────────────────────────────────────────────── */}
            <Card>
              <div className="flex items-center justify-between mb-3">
                <SectionLabel icon={<ImageIcon size={13} />} label="Pub générée" />
                <button
                  onClick={() => void downloadImage(generatedImageUrl, `pub-statique-${Date.now()}.png`)}
                  className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-[8px] mb-3 transition-all hover:brightness-110"
                  style={{ background: "var(--emerald-fg)", color: "#fff" }}
                >
                  <Download size={12} />
                  Télécharger
                </button>
              </div>
              <div className="rounded-[12px] overflow-hidden" style={{ border: "1px solid var(--emerald-line)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={generatedImageUrl}
                  alt="Pub statique générée"
                  className="w-full object-contain"
                />
              </div>
            </Card>

            {/* ── Chat affinage ────────────────────────────────────────────────── */}
            <Card>
              <SectionLabel icon={<MessageSquare size={13} />} label="Affiner avec des instructions" />

              {/* Message history */}
              {chatMessages.length > 0 && (
                <div
                  className="space-y-2 mb-4 max-h-[220px] overflow-y-auto pr-1"
                  style={{ scrollbarWidth: "thin" }}
                >
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className="max-w-[80%] px-3 py-2 rounded-[10px] text-[12px] leading-relaxed"
                        style={
                          msg.role === "user"
                            ? { background: "var(--emerald-fg)", color: "#fff" }
                            : { background: "var(--bg)", border: "1px solid var(--line)", color: "var(--fg-mute)" }
                        }
                      >
                        {msg.role === "assistant" && (
                          <span className="text-[10px] font-semibold block mb-0.5" style={{ color: "var(--emerald-fg)" }}>
                            ✓ IA
                          </span>
                        )}
                        {msg.text}
                      </div>
                    </div>
                  ))}
                  {isRefining && (
                    <div className="flex justify-start">
                      <div
                        className="px-3 py-2 rounded-[10px] text-[12px] flex items-center gap-2"
                        style={{ background: "var(--bg)", border: "1px solid var(--line)", color: "var(--fg-mute)" }}
                      >
                        <Loader2 size={11} className="animate-spin" style={{ color: "var(--emerald-fg)" }} />
                        Régénération en cours… (~20s)
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>
              )}

              {/* Suggestion chips — shown only when no history yet */}
              {chatMessages.length === 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {[
                    "Rends le titre plus grand",
                    "Bouton CTA en vert vif",
                    "Plus de contraste sur le texte",
                    "Texte en blanc, fond sombre",
                    "Déplace le texte en bas",
                    "Style plus épuré et minimaliste",
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => { setChatInput(suggestion); chatInputRef.current?.focus(); }}
                      className="text-[10px] px-2.5 py-1 rounded-full transition-all hover:brightness-105"
                      style={{ background: "var(--bg)", border: "1px solid var(--line)", color: "var(--fg-mute)" }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {/* Input row */}
              <div className="flex gap-2 items-end">
                <textarea
                  ref={chatInputRef}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleRefine();
                    }
                  }}
                  placeholder="Ex: agrandit le titre, mets le bouton en rouge, plus de contraste…"
                  rows={2}
                  disabled={isRefining}
                  className="flex-1 rounded-[10px] px-3 py-2 text-[12px] outline-none resize-none"
                  style={{
                    background: "var(--bg)",
                    border: "1px solid var(--line)",
                    color: "var(--fg)",
                    opacity: isRefining ? 0.6 : 1,
                  }}
                />
                <button
                  onClick={() => void handleRefine()}
                  disabled={!chatInput.trim() || isRefining}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-[10px] text-[12px] font-semibold transition-all hover:brightness-110 shrink-0"
                  style={{
                    background:
                      !chatInput.trim() || isRefining ? "var(--bg-secondary)" : "var(--emerald-fg)",
                    color: !chatInput.trim() || isRefining ? "var(--fg-mute)" : "#fff",
                    cursor: !chatInput.trim() || isRefining ? "not-allowed" : "pointer",
                    minHeight: 68,
                  }}
                >
                  {isRefining ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <>
                      <SendHorizonal size={13} />
                      <span>5 cr.</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[10px] mt-2" style={{ color: "var(--fg-mute)" }}>
                Entrée pour envoyer · Maj+Entrée pour aller à la ligne · Chaque affinage utilise 5 crédits
              </p>
            </Card>
          </>
        )}
      </div>

      {/* ── Panneau Bibliothèque ──────────────────────────────────────────────── */}
      {galleryOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={() => setGalleryOpen(false)}
          />
          <div
            className="fixed right-0 top-0 bottom-0 z-50 flex flex-col overflow-hidden"
            style={{
              width: "clamp(360px, 52vw, 720px)",
              background: "var(--bg-card)",
              borderLeft: "1px solid var(--line)",
              boxShadow: "-8px 0 40px rgba(0,0,0,0.15)",
            }}
          >
            <div
              className="flex items-center justify-between px-6 py-4 shrink-0"
              style={{ borderBottom: "1px solid var(--line)" }}
            >
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.15em]" style={{ color: "var(--fg-mute)" }}>
                  Studio · Pubs Statiques
                </p>
                <p className="text-[16px] font-semibold" style={{ color: "var(--fg)" }}>
                  Bibliothèque
                  {savedAds.length > 0 && (
                    <span
                      className="ml-2 text-[11px] font-bold px-2 py-0.5 rounded-full align-middle"
                      style={{ background: "var(--emerald-soft)", color: "var(--emerald-fg)" }}
                    >
                      {savedAds.length} pub{savedAds.length !== 1 ? "s" : ""}
                    </span>
                  )}
                </p>
              </div>
              <button
                onClick={() => setGalleryOpen(false)}
                className="p-1.5 rounded-[8px] transition-all hover:brightness-[0.97]"
                style={{ background: "var(--bg)", border: "1px solid var(--line)" }}
              >
                <X className="h-4 w-4" style={{ color: "var(--fg-mute)" }} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {loadingGallery ? (
                <div className="flex items-center gap-2 py-8 justify-center" style={{ color: "var(--fg-mute)" }}>
                  <Loader2 size={16} className="animate-spin" style={{ color: "var(--emerald-fg)" }} />
                  <span className="text-[12px]">Chargement de la bibliothèque…</span>
                </div>
              ) : savedAds.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <ImageIcon size={40} style={{ color: "var(--fg-mute)", opacity: 0.2 }} />
                  <p className="text-[13px] font-medium" style={{ color: "var(--fg-mute)" }}>
                    Aucune pub générée pour l&apos;instant
                  </p>
                  <button
                    onClick={() => setGalleryOpen(false)}
                    className="text-[12px] font-semibold px-4 py-2 rounded-[8px] transition-all hover:brightness-110"
                    style={{ background: "var(--emerald-fg)", color: "#fff" }}
                  >
                    Créer ma première pub →
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {savedAds.map((ad) => (
                    <div
                      key={ad.id}
                      className="rounded-[12px] overflow-hidden transition-all hover:-translate-y-0.5 cursor-pointer"
                      style={{ border: "1px solid var(--line)", background: "var(--bg)" }}
                      onClick={() => ad.imageUrl && setLightboxAd(ad)}
                    >
                      <div
                        className="relative overflow-hidden"
                        style={{ aspectRatio: ad.format === "landscape" ? "3/2" : ad.format === "portrait" ? "4/5" : "1/1" }}
                      >
                        {ad.imageUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={ad.imageUrl}
                            alt={ad.headline ?? "Pub"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center" style={{ background: "var(--bg-secondary)" }}>
                            <ImageIcon size={24} style={{ color: "var(--fg-mute)", opacity: 0.3 }} />
                          </div>
                        )}
                        <div
                          className="absolute top-2 left-2 text-[9px] font-bold px-1.5 py-0.5 rounded"
                          style={{ background: "rgba(0,0,0,0.55)", color: "#fff" }}
                        >
                          {ad.format === "square" ? "Carré 1:1" : ad.format === "portrait" ? "Story 4:5" : "Paysage 3:2"}
                        </div>
                        {ad.imageUrl && (
                          <button
                            onClick={(e) => { e.stopPropagation(); void downloadImage(ad.imageUrl!, `pub-${ad.id}.png`); }}
                            className="absolute top-2 right-2 flex items-center gap-1 text-[9px] font-semibold px-2 py-1 rounded transition-all hover:brightness-110"
                            style={{ background: "rgba(0,0,0,0.6)", color: "#fff" }}
                          >
                            <Download size={9} />
                            DL
                          </button>
                        )}
                      </div>
                      <div className="p-3">
                        {ad.headline && (
                          <p className="text-[12px] font-semibold leading-snug mb-0.5 truncate" style={{ color: "var(--fg)" }}>
                            {ad.headline}
                          </p>
                        )}
                        {ad.cta && (
                          <span
                            className="inline-block text-[9px] font-bold px-1.5 py-0.5 rounded mt-0.5"
                            style={{ background: "var(--emerald-soft)", color: "var(--emerald-fg)" }}
                          >
                            {ad.cta}
                          </span>
                        )}
                        <p className="text-[10px] mt-1.5" style={{ color: "var(--fg-mute)" }}>
                          {new Date(ad.createdAt).toLocaleDateString("fr-FR", {
                            day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ── Lightbox ─────────────────────────────────────────────────────────── */}
      {lightboxAd?.imageUrl && (
        <div
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={() => setLightboxAd(null)}
        >
          <div className="relative max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxAd.imageUrl}
              alt={lightboxAd.headline ?? "Pub statique"}
              className="w-full rounded-[14px] object-contain"
              style={{ maxHeight: "82vh" }}
            />
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <button
                onClick={(e) => { e.stopPropagation(); void downloadImage(lightboxAd.imageUrl!, `pub-${lightboxAd.id}.png`); }}
                className="flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-[8px] transition-all hover:brightness-110"
                style={{ background: "var(--emerald-fg)", color: "#fff" }}
              >
                <Download size={12} />
                Télécharger
              </button>
              <button
                onClick={() => setLightboxAd(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.15)", color: "#fff" }}
              >
                <X size={14} />
              </button>
            </div>
            {lightboxAd.headline && (
              <div
                className="absolute bottom-3 left-3 right-3 px-4 py-2 rounded-[10px] text-[12px]"
                style={{ background: "rgba(0,0,0,0.6)", color: "#fff" }}
              >
                <p className="font-semibold">{lightboxAd.headline}</p>
                {lightboxAd.body && <p className="opacity-80 text-[11px] mt-0.5">{lightboxAd.body}</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
