"use client";

import { useState, useEffect } from "react";
import DOMPurify from "dompurify";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, PenLine } from "lucide-react";
import { updateSequenceStepContent } from "@/actions/sequences";
import { toast } from "sonner";

interface StepPreviewDialogProps {
  step: {
    id: string;
    stepNumber: number;
    subject: string | null;
    content: string;
    status: string;
    error?: string | null;
  };
  prospectName?: string | null;
  signature?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

const statusLabels: Record<string, string> = {
  PENDING: "En attente",
  SENT: "Envoyé",
  DELIVERED: "Délivré",
  OPENED: "Ouvert",
  CLICKED: "Cliqué",
  REPLIED: "Répondu",
  FAILED: "Échoué",
  SKIPPED: "Ignoré",
};

export function StepPreviewDialog({
  step,
  prospectName,
  signature,
  open,
  onOpenChange,
  onSaved,
}: StepPreviewDialogProps) {
  const isEditable = step.status === "PENDING";
  const [subject, setSubject] = useState(step.subject || "");
  const [content, setContent] = useState(step.content);
  const [saving, setSaving] = useState(false);

  // Réinitialise à chaque ouverture (l'étape sous-jacente peut changer entre
  // deux ouvertures du dialog sans que le composant soit démonté).
  useEffect(() => {
    if (open) {
      setSubject(step.subject || "");
      setContent(step.content);
    }
  }, [open, step]);

  const handleInsertSignature = () => {
    if (!signature) return;
    if (content.includes(signature)) return;
    setContent((prev) => `${prev}\n<p>${signature.trim().replace(/\n/g, "<br/>")}</p>`);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await updateSequenceStepContent(step.id, { subject, content });
      if (result.success) {
        toast.success("Email mis à jour");
        onSaved();
        onOpenChange(false);
      } else {
        toast.error(result.error || "Erreur");
      }
    } catch {
      toast.error("Erreur lors de l'enregistrement");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-gray-200 max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-gray-900 flex items-center gap-2">
            Étape {step.stepNumber}
            {prospectName ? ` — ${prospectName}` : ""}
            <Badge variant="outline" className="text-xs font-normal">
              {statusLabels[step.status] || step.status}
            </Badge>
          </DialogTitle>
          <DialogDescription className="text-gray-500">
            {isEditable
              ? "Cet email n'a pas encore été envoyé — vous pouvez le modifier."
              : "Email déjà traité — lecture seule."}
          </DialogDescription>
        </DialogHeader>

        {step.status === "FAILED" && step.error && (
          <p className="text-xs text-red-500 bg-red-50 rounded p-2">{step.error}</p>
        )}

        {isEditable ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs">Objet</Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="bg-gray-100 border-gray-300"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-xs">Contenu (HTML)</Label>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  disabled={!signature}
                  onClick={handleInsertSignature}
                  title={signature ? undefined : "Aucune signature enregistrée (Réglages)"}
                >
                  <PenLine className="h-3 w-3 mr-1" />
                  Insérer ma signature
                </Button>
              </div>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="bg-gray-100 border-gray-300 text-sm font-mono min-h-[200px]"
                rows={10}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
                Annuler
              </Button>
              <Button onClick={handleSave} disabled={saving} className="bg-purple-600 hover:bg-purple-700">
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Enregistrer
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-sm font-medium text-gray-900">Objet : {step.subject}</div>
            <div
              className="text-sm text-gray-700 bg-gray-50 rounded p-3 prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(step.content) }}
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
