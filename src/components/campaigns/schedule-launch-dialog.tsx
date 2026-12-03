"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { scheduleCampaignLaunch } from "@/actions/campaigns";
import { toast } from "sonner";

interface ScheduleLaunchDialogProps {
  campaignId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScheduled: () => void;
}

export function ScheduleLaunchDialog({
  campaignId,
  open,
  onOpenChange,
  onScheduled,
}: ScheduleLaunchDialogProps) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const minDatetime = new Date(Date.now() + 5 * 60 * 1000).toISOString().slice(0, 16);

  const handleConfirm = async () => {
    if (!value) return;
    setLoading(true);
    try {
      // Conversion en instant absolu côté client (fuseau du navigateur) avant
      // l'envoi — contrairement à envoyer la chaîne datetime-local brute
      // (qui serait réinterprétée dans le fuseau du serveur, source de
      // décalage si serveur et navigateur ne partagent pas le même fuseau).
      const iso = new Date(value).toISOString();
      const result = await scheduleCampaignLaunch(campaignId, iso);
      if (result.success) {
        toast.success(`Campagne programmée pour le ${new Date(iso).toLocaleString("fr-FR")}`);
        onScheduled();
        onOpenChange(false);
        setValue("");
      } else {
        toast.error(result.error || "Erreur de programmation");
      }
    } catch {
      toast.error("Erreur de programmation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white border-gray-200 max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-gray-900">Programmer le lancement</DialogTitle>
        </DialogHeader>
        <input
          type="datetime-local"
          min={minDatetime}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm bg-gray-100"
        />
        <Button
          disabled={!value || loading}
          onClick={handleConfirm}
          className="bg-purple-600 hover:bg-purple-700"
        >
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Programmer
        </Button>
      </DialogContent>
    </Dialog>
  );
}
