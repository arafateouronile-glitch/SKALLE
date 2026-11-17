"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  Settings,
  Mail,
  AlertTriangle,
  Plus,
  Trash2,
  Star,
  StarOff,
  Pencil,
} from "lucide-react";
import {
  saveSmtpConfig,
  testSmtpConnection,
  getSmtpConfigs,
  deleteSmtpConfig,
  setDefaultSmtpConfig,
  updateSmtpDailyLimitAction,
} from "@/actions/campaigns";
import { toast } from "sonner";

const PRESETS: Record<
  string,
  { host: string; port: number; secure: boolean; label: string; help: string; imapHost?: string; imapPort?: number }
> = {
  // ── Google & Microsoft ──────────────────────────────────────────────────────
  gmail: {
    host: "smtp.gmail.com", port: 587, secure: false, label: "Gmail",
    help: "Créez un mot de passe d'application : Google Account → Sécurité → Mots de passe des applications",
    imapHost: "imap.gmail.com", imapPort: 993,
  },
  outlook: {
    host: "smtp.office365.com", port: 587, secure: false, label: "Outlook / Office 365",
    help: "Mot de passe habituel ou mot de passe d'application si 2FA actif",
    imapHost: "outlook.office365.com", imapPort: 993,
  },
  // ── Outils marketing ───────────────────────────────────────────────────────
  brevo: {
    host: "smtp-relay.brevo.com", port: 587, secure: false, label: "Brevo (Sendinblue)",
    help: "Clé SMTP dans Brevo : Paramètres → Clés SMTP & API. Login = votre email, mdp = clé SMTP",
  },
  mailjet: {
    host: "in-v3.mailjet.com", port: 587, secure: false, label: "Mailjet",
    help: "Clés dans Mailjet : Paramètres de compte → Clés API & SMTP. Login = API Key, mdp = Secret Key",
  },
  // ── Hébergeurs français ────────────────────────────────────────────────────
  ovh: {
    host: "ssl0.ovh.net", port: 587, secure: false, label: "OVH",
    help: "Identifiant = adresse email complète, mot de passe = mot de passe OVH",
    imapHost: "ssl0.ovh.net", imapPort: 993,
  },
  ionos: {
    host: "smtp.ionos.fr", port: 587, secure: false, label: "Ionos / 1&1",
    help: "Identifiant = adresse email complète, mot de passe Ionos",
    imapHost: "imap.ionos.fr", imapPort: 993,
  },
  infomaniak: {
    host: "mail.infomaniak.com", port: 587, secure: false, label: "Infomaniak",
    help: "Identifiant = adresse email complète, mot de passe Infomaniak",
    imapHost: "mail.infomaniak.com", imapPort: 993,
  },
  gandi: {
    host: "mail.gandi.net", port: 587, secure: false, label: "Gandi Mail",
    help: "Identifiant = adresse email complète, mot de passe Gandi",
    imapHost: "mail.gandi.net", imapPort: 993,
  },
  // ── Autres fournisseurs ────────────────────────────────────────────────────
  yahoo: {
    host: "smtp.mail.yahoo.com", port: 587, secure: false, label: "Yahoo Mail",
    help: "Créez un mot de passe d'application dans Yahoo : Sécurité du compte → Clé d'application",
    imapHost: "imap.mail.yahoo.com", imapPort: 993,
  },
  zoho: {
    host: "smtp.zoho.com", port: 587, secure: false, label: "Zoho Mail",
    help: "Activez le SMTP dans Zoho : Paramètres mail → SMTP. Utilisez votre adresse email et mot de passe",
    imapHost: "imap.zoho.com", imapPort: 993,
  },
  icloud: {
    host: "smtp.mail.me.com", port: 587, secure: false, label: "iCloud Mail",
    help: "Créez un mot de passe spécifique à l'app sur appleid.apple.com → Sécurité",
    imapHost: "imap.mail.me.com", imapPort: 993,
  },
  fastmail: {
    host: "smtp.fastmail.com", port: 587, secure: false, label: "Fastmail",
    help: "Créez un mot de passe d'application dans Fastmail : Paramètres → Mots de passe et sécurité",
    imapHost: "imap.fastmail.com", imapPort: 993,
  },
  // ── FAI français ──────────────────────────────────────────────────────────
  free: {
    host: "smtp.free.fr", port: 465, secure: true, label: "Free.fr",
    help: "Identifiant Freebox, mot de passe Free. Limite : 100 emails/jour",
    imapHost: "imap.free.fr", imapPort: 993,
  },
  orange: {
    host: "smtp.orange.fr", port: 587, secure: false, label: "Orange",
    help: "Identifiant = adresse @orange.fr, mot de passe Orange. Limite : 100 emails/jour",
    imapHost: "imap.orange.fr", imapPort: 993,
  },
  sfr: {
    host: "smtp.sfr.fr", port: 587, secure: false, label: "SFR",
    help: "Identifiant = adresse @sfr.fr, mot de passe SFR. Limite : 100 emails/jour",
    imapHost: "imap.sfr.fr", imapPort: 993,
  },
  // ── Personnalisé ──────────────────────────────────────────────────────────
  custom: {
    host: "", port: 587, secure: false, label: "Personnalisé",
    help: "Entrez manuellement les paramètres SMTP de votre hébergeur",
  },
};

interface SmtpConfig {
  id: string;
  label: string;
  host: string;
  port: number;
  secure: boolean;
  username: string;
  fromEmail: string;
  fromName: string;
  provider: string;
  isVerified: boolean;
  isDefault: boolean;
  imapHost?: string | null;
  imapPort?: number | null;
  imapSecure?: boolean;
  dailyLimit: number;
  perMinuteLimit: number;
}

interface SmtpConfigFormProps {
  workspaceId: string;
}

const emptyForm = {
  label: "",
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  username: "",
  password: "",
  fromEmail: "",
  fromName: "",
  imapHost: "",
  imapPort: 993,
  imapSecure: true,
  // Vide = repli sur le preset fournisseur côté serveur (comportement inchangé).
  dailyLimit: "" as number | "",
};

export function SmtpConfigForm({ workspaceId }: SmtpConfigFormProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [configs, setConfigs] = useState<SmtpConfig[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [provider, setProvider] = useState("gmail");
  const [showImap, setShowImap] = useState(false);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingConfigId, setEditingConfigId] = useState<string | null>(null);
  const [editingLimitId, setEditingLimitId] = useState<string | null>(null);
  const [editingLimitValue, setEditingLimitValue] = useState<number | "">("");
  const [isSavingLimit, setIsSavingLimit] = useState(false);

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    setIsLoading(true);
    try {
      const result = await getSmtpConfigs(workspaceId);
      if (result.success && result.data) {
        setConfigs(result.data as SmtpConfig[]);
      }
    } catch {
      // No configs yet
    } finally {
      setIsLoading(false);
    }
  };

  const handleProviderChange = (value: string) => {
    setProvider(value);
    const preset = PRESETS[value];
    if (preset) {
      setForm((prev) => ({
        ...prev,
        host: preset.host || prev.host,
        port: preset.port,
        secure: preset.secure,
        imapHost: preset.imapHost || prev.imapHost,
        imapPort: preset.imapPort || prev.imapPort,
      }));
    }
  };

  const handleSave = async () => {
    // Mot de passe requis seulement à la création — en édition, vide =
    // conserver le mot de passe chiffré existant (jamais renvoyé au client).
    if (!form.username || !form.fromEmail || !form.fromName || (!editingConfigId && !form.password)) {
      toast.error("Tous les champs obligatoires sont requis");
      return;
    }

    setIsSaving(true);
    try {
      const result = await saveSmtpConfig(workspaceId, {
        label: form.label || form.fromEmail,
        host: form.host,
        port: form.port,
        secure: form.secure,
        username: form.username,
        password: form.password || undefined,
        fromEmail: form.fromEmail,
        fromName: form.fromName,
        provider,
        imapHost: showImap ? form.imapHost : undefined,
        imapPort: showImap ? form.imapPort : undefined,
        imapSecure: showImap ? form.imapSecure : undefined,
        dailyLimit: form.dailyLimit === "" ? undefined : form.dailyLimit,
      });
      if (result.success) {
        toast.success(editingConfigId ? "Compte email modifié" : "Compte email ajouté");
        closeDialog();
        await loadConfigs();
      } else {
        toast.error(result.error || "Erreur");
      }
    } catch {
      toast.error("Une erreur est survenue");
    } finally {
      setIsSaving(false);
    }
  };

  const closeDialog = () => {
    setShowAddDialog(false);
    setEditingConfigId(null);
    setForm({ ...emptyForm });
    setProvider("gmail");
    setShowImap(false);
  };

  const handleOpenAdd = () => {
    setEditingConfigId(null);
    setForm({ ...emptyForm });
    setProvider("gmail");
    setShowImap(false);
    setShowAddDialog(true);
  };

  const handleEdit = (cfg: SmtpConfig) => {
    setEditingConfigId(cfg.id);
    setProvider(PRESETS[cfg.provider] ? cfg.provider : "custom");
    setForm({
      label: cfg.label || "",
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      username: cfg.username,
      password: "",
      fromEmail: cfg.fromEmail,
      fromName: cfg.fromName,
      imapHost: cfg.imapHost || "",
      imapPort: cfg.imapPort || 993,
      imapSecure: cfg.imapSecure ?? true,
      dailyLimit: cfg.dailyLimit,
    });
    setShowImap(!!cfg.imapHost);
    setShowAddDialog(true);
  };

  const handleSaveLimit = async (configId: string) => {
    if (editingLimitValue === "" || editingLimitValue < 1) {
      toast.error("Indiquez une limite valide (≥ 1)");
      return;
    }
    setIsSavingLimit(true);
    try {
      const result = await updateSmtpDailyLimitAction(configId, editingLimitValue);
      if (result.success) {
        toast.success("Limite d'envoi mise à jour");
        setEditingLimitId(null);
        await loadConfigs();
      } else {
        toast.error(result.error || "Erreur");
      }
    } catch {
      toast.error("Une erreur est survenue");
    } finally {
      setIsSavingLimit(false);
    }
  };

  const handleTest = async (configId: string) => {
    setIsTesting(configId);
    try {
      const result = await testSmtpConnection(configId);
      if (result.success) {
        toast.success("Connexion SMTP vérifiée !");
        await loadConfigs();
      } else {
        toast.error(result.error || "Connexion échouée");
      }
    } catch {
      toast.error("Erreur de connexion");
    } finally {
      setIsTesting(null);
    }
  };

  const handleDelete = async (configId: string) => {
    setIsDeleting(configId);
    try {
      const result = await deleteSmtpConfig(configId);
      if (result.success) {
        toast.success("Compte email supprimé");
        await loadConfigs();
      } else {
        toast.error(result.error || "Erreur");
      }
    } catch {
      toast.error("Une erreur est survenue");
    } finally {
      setIsDeleting(null);
    }
  };

  const handleSetDefault = async (configId: string) => {
    try {
      const result = await setDefaultSmtpConfig(configId);
      if (result.success) {
        toast.success("Compte par défaut mis à jour");
        await loadConfigs();
      } else {
        toast.error(result.error || "Erreur");
      }
    } catch {
      toast.error("Une erreur est survenue");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Add button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Comptes d'envoi</h3>
          <p className="text-sm text-gray-500">
            Configurez plusieurs comptes SMTP pour vos campagnes
          </p>
        </div>
        <Button
          onClick={handleOpenAdd}
          className="bg-purple-600 hover:bg-purple-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un compte
        </Button>
      </div>

      {/* Sender cards */}
      {configs.length === 0 ? (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="py-12 text-center">
            <Mail className="h-10 w-10 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">
              Aucun compte SMTP configuré
            </p>
            <Button
              onClick={handleOpenAdd}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter votre premier compte
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {configs.map((cfg) => (
            <Card
              key={cfg.id}
              className={`bg-gray-50 border-gray-200 ${
                cfg.isDefault ? "ring-1 ring-purple-500/50" : ""
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-gray-900 text-base flex items-center gap-2">
                    <Mail className="h-4 w-4 text-purple-400" />
                    {cfg.label || cfg.fromEmail}
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {cfg.isDefault && (
                      <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                        Par défaut
                      </Badge>
                    )}
                    {cfg.isVerified ? (
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Vérifié
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Non vérifié
                      </Badge>
                    )}
                  </div>
                </div>
                <CardDescription className="text-gray-500 text-sm">
                  {cfg.fromName} &lt;{cfg.fromEmail}&gt;
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-xs text-gray-9000 space-y-1">
                  <div>Serveur: {cfg.host}:{cfg.port}</div>
                  <div>Fournisseur: {PRESETS[cfg.provider]?.label || cfg.provider}</div>
                  {editingLimitId === cfg.id ? (
                    <div className="flex items-center gap-1.5 pt-0.5">
                      <Input
                        type="number"
                        min={1}
                        max={10000}
                        autoFocus
                        value={editingLimitValue}
                        onChange={(e) =>
                          setEditingLimitValue(e.target.value === "" ? "" : parseInt(e.target.value) || "")
                        }
                        className="h-7 w-20 bg-gray-100 border-gray-300 text-xs"
                      />
                      <span>/jour</span>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs border-gray-300"
                        onClick={() => handleSaveLimit(cfg.id)}
                        disabled={isSavingLimit}
                      >
                        {isSavingLimit ? <Loader2 className="h-3 w-3 animate-spin" /> : "OK"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs"
                        onClick={() => setEditingLimitId(null)}
                        disabled={isSavingLimit}
                      >
                        Annuler
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <span>Limite: {cfg.dailyLimit}/jour, {cfg.perMinuteLimit}/min</span>
                      <button
                        onClick={() => {
                          setEditingLimitId(cfg.id);
                          setEditingLimitValue(cfg.dailyLimit);
                        }}
                        className="text-gray-400 hover:text-gray-700 transition-colors"
                        title="Modifier la limite quotidienne"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                  {cfg.imapHost && (
                    <div className="text-blue-400">
                      IMAP: {cfg.imapHost}:{cfg.imapPort} (détection réponses active)
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-gray-300">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-gray-300 text-xs"
                    onClick={() => handleTest(cfg.id)}
                    disabled={isTesting === cfg.id}
                  >
                    {isTesting === cfg.id ? (
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                    )}
                    Tester
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-gray-300 text-xs"
                    onClick={() => handleEdit(cfg)}
                  >
                    <Pencil className="h-3 w-3 mr-1" />
                    Modifier
                  </Button>
                  {!cfg.isDefault && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gray-300 text-xs"
                      onClick={() => handleSetDefault(cfg.id)}
                    >
                      <Star className="h-3 w-3 mr-1" />
                      Défaut
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-800 text-red-400 text-xs ml-auto hover:bg-red-900/30"
                    onClick={() => handleDelete(cfg.id)}
                    disabled={isDeleting === cfg.id}
                  >
                    {isDeleting === cfg.id ? (
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                    ) : (
                      <Trash2 className="h-3 w-3 mr-1" />
                    )}
                    Supprimer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit SMTP Dialog */}
      <Dialog open={showAddDialog} onOpenChange={(open) => (open ? setShowAddDialog(true) : closeDialog())}>
        <DialogContent className="bg-white border-gray-200 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-gray-900">
              {editingConfigId ? "Modifier le compte email" : "Ajouter un compte email"}
            </DialogTitle>
            <DialogDescription className="text-gray-500">
              {editingConfigId
                ? "Mettez à jour les paramètres SMTP de ce compte"
                : "Configurez un nouveau compte SMTP pour vos campagnes"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Label */}
            <div className="space-y-2">
              <Label>Nom du compte</Label>
              <Input
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Ex: Gmail Principal, Outlook Pro..."
                className="bg-gray-100 border-gray-300"
              />
            </div>

            {/* Provider */}
            <div className="space-y-2">
              <Label>Fournisseur</Label>
              <Select value={provider} onValueChange={handleProviderChange}>
                <SelectTrigger className="bg-gray-100 border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white border-gray-200">
                  {Object.entries(PRESETS).map(([key, preset]) => (
                    <SelectItem key={key} value={key}>
                      {preset.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {PRESETS[provider]?.help && (
                <p className="text-xs text-gray-9000">{PRESETS[provider].help}</p>
              )}
            </div>

            {/* SMTP Settings */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Serveur SMTP</Label>
                <Input
                  value={form.host}
                  onChange={(e) => setForm({ ...form, host: e.target.value })}
                  placeholder="smtp.example.com"
                  className="bg-gray-100 border-gray-300"
                  disabled={provider !== "custom"}
                />
              </div>
              <div className="space-y-2">
                <Label>Port</Label>
                <Input
                  type="number"
                  value={form.port}
                  onChange={(e) => setForm({ ...form, port: parseInt(e.target.value) || 587 })}
                  className="bg-gray-100 border-gray-300"
                  disabled={provider !== "custom"}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nom d'utilisateur (email)</Label>
                <Input
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="votre@email.com"
                  className="bg-gray-100 border-gray-300"
                />
              </div>
              <div className="space-y-2">
                <Label>Mot de passe</Label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={
                    editingConfigId ? "Laisser vide pour conserver l'actuel" : "Mot de passe d'application"
                  }
                  className="bg-gray-100 border-gray-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email expéditeur</Label>
                <Input
                  type="email"
                  value={form.fromEmail}
                  onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
                  placeholder="votre@email.com"
                  className="bg-gray-100 border-gray-300"
                  disabled={!!editingConfigId}
                />
                {editingConfigId && (
                  <p className="text-xs text-gray-9000">
                    Non modifiable — supprimez le compte pour en recréer un avec un autre email
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Nom expéditeur</Label>
                <Input
                  value={form.fromName}
                  onChange={(e) => setForm({ ...form, fromName: e.target.value })}
                  placeholder="Jean Dupont"
                  className="bg-gray-100 border-gray-300"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Limite d&apos;envoi quotidienne (optionnel)</Label>
              <Input
                type="number"
                min={1}
                max={10000}
                value={form.dailyLimit}
                onChange={(e) =>
                  setForm({ ...form, dailyLimit: e.target.value === "" ? "" : parseInt(e.target.value) || "" })
                }
                placeholder="Ex: 5, 10, 50… (défaut : selon le fournisseur)"
                className="bg-gray-100 border-gray-300"
              />
              <p className="text-xs text-gray-9000">
                Laissez vide pour utiliser la limite par défaut du fournisseur. Modifiable
                ensuite à tout moment sur la fiche du compte.
              </p>
            </div>

            {/* IMAP Section */}
            <div className="border-t border-gray-300 pt-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <Label className="text-sm font-medium">Détection de réponses (IMAP)</Label>
                  <p className="text-xs text-gray-9000 mt-0.5">
                    Détectez automatiquement les réponses pour stopper les follow-ups
                  </p>
                </div>
                <Switch checked={showImap} onCheckedChange={setShowImap} />
              </div>

              {showImap && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Serveur IMAP</Label>
                    <Input
                      value={form.imapHost}
                      onChange={(e) => setForm({ ...form, imapHost: e.target.value })}
                      placeholder="imap.gmail.com"
                      className="bg-gray-100 border-gray-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Port IMAP</Label>
                    <Input
                      type="number"
                      value={form.imapPort}
                      onChange={(e) => setForm({ ...form, imapPort: parseInt(e.target.value) || 993 })}
                      className="bg-gray-100 border-gray-300"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={closeDialog}
              className="border-gray-300 text-gray-700"
            >
              Annuler
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingConfigId ? "Enregistrer" : "Ajouter"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
