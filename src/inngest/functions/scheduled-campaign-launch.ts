/**
 * ⏰ Lancement différé d'une campagne à une date/heure programmée.
 *
 * Déclenché par `scheduleCampaignLaunch()` (`src/actions/campaigns.ts`) juste
 * après avoir écrit `EmailCampaign.scheduledAt` — dort jusqu'à cette date via
 * `step.sleepUntil`, puis appelle `launchCampaignCore`, exactement comme un
 * clic manuel sur "Lancer". `cancelOn` permet d'annuler ce sommeil avant son
 * réveil (reprogrammation ou "Lancer maintenant", cf. `campaign-lifecycle.ts`
 * et `cancelScheduledLaunch()`).
 */

import { inngest } from "../client";
import { launchCampaignCore } from "@/lib/email/campaign-lifecycle";
import { prisma } from "@/lib/prisma";

export const scheduledCampaignLaunch = inngest.createFunction(
  {
    id: "scheduled-campaign-launch",
    name: "Scheduled Campaign Launch (Goskalle)",
    retries: 1,
    cancelOn: [
      {
        event: "campaign/launch.cancelled",
        if: "async.data.campaignId == event.data.campaignId",
      },
    ],
  },
  { event: "campaign/launch.scheduled" },
  async ({ event, step, logger }) => {
    const { campaignId, scheduledAt } = event.data as { campaignId: string; scheduledAt: string };

    await step.sleepUntil("wait-until-scheduled-time", scheduledAt);

    // La campagne a pu être reprogrammée (nouvelle date) ou lancée/annulée
    // manuellement entre-temps — si `scheduledAt` ne correspond plus
    // exactement à l'heure pour laquelle CE run a été créé, un autre run (ou
    // un lancement manuel) a pris le relais : ne rien faire ici.
    const current = await step.run("check-still-scheduled", () =>
      prisma.emailCampaign.findUnique({
        where: { id: campaignId },
        select: { scheduledAt: true },
      })
    );

    // `current.scheduledAt` traverse la mémoïsation JSON d'Inngest
    // (step.run) : un Date Prisma en est ressorti sous forme de chaîne ISO,
    // d'où la comparaison directe plutôt qu'un nouvel appel .toISOString().
    if (!current || current.scheduledAt !== scheduledAt) {
      logger.info(`Campagne ${campaignId} — lancement programmé obsolète (reprogrammée/annulée), ignoré`);
      return { launched: false, reason: "stale" };
    }

    const result = await step.run("launch", () => launchCampaignCore(campaignId));

    if (!result.success) {
      logger.error(`Campagne ${campaignId} — lancement programmé échoué : ${result.error}`);
      return { launched: false, error: result.error };
    }

    logger.info(`Campagne ${campaignId} — lancée automatiquement (programmation)`);
    return { launched: true };
  }
);
