"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import DOMPurify from "dompurify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Loader2, PenLine, Plus, Trash2, Star, Pencil, Image as ImageIcon, Code2 } from "lucide-react";
import {
  listSignatures,
  createSignature,
  updateSignatureContent,
  deleteSignature,
  setDefaultSignature,
} from "@/actions/signatures";
import { toast } from "sonner";

interface Signature {
  id: string;
  name: string;
  content: string;
  isDefault: boolean;
}

interface SignatureManagerProps {
  workspaceId: string;
}

export function SignatureManager({ workspaceId }: SignatureManagerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [signatures, setSignatures] = useState<Signature[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showHtmlImport, setShowHtmlImport] = useState(false);
  const [htmlImportValue, setHtmlImportValue] = useState("");
  const contentRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadSignatures = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await listSignatures(workspaceId);
      if (result.success && result.data) setSignatures(result.data);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    loadSignatures();
  }, [loadSignatures]);

  // Ref callback (pas useRef+useEffect) — fiable même si le nœud est
  // recréé sans que [dialogOpen, editingId] change (ex: double-montage
  // React Strict Mode), cf. le même bug rencontré dans step-preview-dialog.tsx.
  const attachContentRef = useCallback(
    (node: HTMLDivElement | null) => {
      contentRef.current = node;
      if (node) {
        const sig = editingId ? signatures.find((s) => s.id === editingId) : null;
        node.innerHTML = DOMPurify.sanitize(sig?.content ?? "");
      }
    },
    [editingId, signatures]
  );

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setShowHtmlImport(false);
    setDialogOpen(true);
  };

  const openEdit = (sig: Signature) => {
    setEditingId(sig.id);
    setName(sig.name);
    setShowHtmlImport(false);
    setDialogOpen(true);
  };

  const openHtmlImport = () => {
    setHtmlImportValue(contentRef.current?.innerHTML ?? "");
    setShowHtmlImport(true);
  };

  const applyHtmlImport = () => {
    if (!contentRef.current) return;
    contentRef.current.innerHTML = DOMPurify.sanitize(htmlImportValue);
    setShowHtmlImport(false);
    toast.success("HTML importé");
  };

  const handleSave = async () => {
    const content = contentRef.current?.innerHTML ?? "";
    if (!name.trim() || !content.trim()) {
      toast.error("Nom et contenu requis");
      return;
    }
    setIsSaving(true);
    try {
      const result = editingId
        ? await updateSignatureContent(editingId, { name, content })
        : await createSignature(workspaceId, { name, content });
      if (result.success) {
        toast.success(editingId ? "Signature modifiée" : "Signature créée");
        setDialogOpen(false);
        await loadSignatures();
      } else {
        toast.error(result.error || "Erreur");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(id);
    try {
      const result = await deleteSignature(id);
      if (result.success) {
        toast.success("Signature supprimée");
        await loadSignatures();
      } else {
        toast.error(result.error || "Erreur");
      }
    } finally {
      setIsDeleting(null);
    }
  };

  const handleSetDefault = async (id: string) => {
    const result = await setDefaultSignature(id);
    if (result.success) {
      toast.success("Signature par défaut mise à jour");
      await loadSignatures();
    } else {
      toast.error(result.error || "Erreur");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !contentRef.current) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("workspaceId", workspaceId);
      const res = await fetch("/api/signatures/upload-image", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast.error(data.error || "Échec de l'upload");
        return;
      }
      contentRef.current.innerHTML = `${contentRef.current.innerHTML}<img src="${data.url}" alt="" style="max-width:240px;display:block;margin-top:8px" />`;
    } catch {
      toast.error("Échec de l'upload");
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-32">
        <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Signatures</h3>
          <p className="text-sm text-gray-500">
            Ajoutées automatiquement à vos messages LinkedIn, emails CSO, et emails de campagne
          </p>
        </div>
        <Button onClick={openCreate} className="bg-purple-600 hover:bg-purple-700">
          <Plus className="h-4 w-4 mr-2" />
          Nouvelle signature
        </Button>
      </div>

      {signatures.length === 0 ? (
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="py-12 text-center">
            <PenLine className="h-10 w-10 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 mb-4">Aucune signature configurée</p>
            <Button onClick={openCreate} className="bg-purple-600 hover:bg-purple-700">
              <Plus className="h-4 w-4 mr-2" />
              Créer votre première signature
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {signatures.map((sig) => (
            <Card
              key={sig.id}
              className={`bg-gray-50 border-gray-200 ${sig.isDefault ? "ring-1 ring-purple-500/50" : ""}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-gray-900 text-base flex items-center gap-2">
                    <PenLine className="h-4 w-4 text-purple-400" />
                    {sig.name}
                  </CardTitle>
                  {sig.isDefault && (
                    <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                      Par défaut
                    </Badge>
                  )}
                </div>
                <CardDescription
                  className="text-xs text-gray-600 prose prose-sm max-w-none mt-1 line-clamp-3"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(sig.content) }}
                />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 pt-2 border-t border-gray-300">
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-gray-300 text-xs"
                    onClick={() => openEdit(sig)}
                  >
                    <Pencil className="h-3 w-3 mr-1" />
                    Modifier
                  </Button>
                  {!sig.isDefault && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-gray-300 text-xs"
                      onClick={() => handleSetDefault(sig.id)}
                    >
                      <Star className="h-3 w-3 mr-1" />
                      Défaut
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-800 text-red-400 text-xs ml-auto hover:bg-red-900/30"
                    onClick={() => handleDelete(sig.id)}
                    disabled={isDeleting === sig.id}
                  >
                    {isDeleting === sig.id ? (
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-white border-gray-200 max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-gray-900">
              {editingId ? "Modifier la signature" : "Nouvelle signature"}
            </DialogTitle>
            <DialogDescription className="text-gray-500">
              Texte, mise en forme et images — insérée telle quelle à la fin de vos messages
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Signature pro, Signature courte..."
                className="bg-gray-100 border-gray-300"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Contenu</Label>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {isUploading ? (
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                    ) : (
                      <ImageIcon className="h-3 w-3 mr-1" />
                    )}
                    Insérer une image
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => (showHtmlImport ? setShowHtmlImport(false) : openHtmlImport())}
                  >
                    <Code2 className="h-3 w-3 mr-1" />
                    Importer du HTML
                  </Button>
                </div>
              </div>

              {showHtmlImport && (
                <div className="space-y-2 bg-purple-50 border border-purple-200 rounded-md p-3">
                  <p className="text-xs text-purple-700">
                    Collez le code HTML d&apos;une signature existante (ex: exportée depuis Gmail,
                    Outlook ou un générateur de signature) — remplace le contenu ci-dessous.
                  </p>
                  <Textarea
                    value={htmlImportValue}
                    onChange={(e) => setHtmlImportValue(e.target.value)}
                    rows={6}
                    className="text-xs font-mono bg-white border-purple-200"
                    placeholder='<table><tr><td><img src="..."/></td></tr></table>'
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 text-xs"
                      onClick={() => setShowHtmlImport(false)}
                    >
                      Annuler
                    </Button>
                    <Button
                      size="sm"
                      className="h-7 text-xs bg-purple-600 hover:bg-purple-700"
                      onClick={applyHtmlImport}
                    >
                      Appliquer
                    </Button>
                  </div>
                </div>
              )}

              <div
                ref={attachContentRef}
                contentEditable
                suppressContentEditableWarning
                className="bg-gray-100 border border-gray-300 rounded-md text-sm min-h-[140px] p-3 prose prose-sm max-w-none focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className="border-gray-300 text-gray-700">
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={isSaving} className="bg-purple-600 hover:bg-purple-700">
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingId ? "Enregistrer" : "Créer"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
