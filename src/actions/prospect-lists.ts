"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { inngest } from "@/inngest/client";

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Non autorisé");
  }
  return session;
}

export async function createProspectList(
  workspaceId: string,
  name: string
): Promise<{ success: boolean; data?: { id: string; name: string }; error?: string }> {
  try {
    const session = await requireAuth();

    const workspace = await prisma.workspace.findFirst({
      where: { id: workspaceId, userId: session.user!.id! },
    });

    if (!workspace) {
      return { success: false, error: "Workspace non trouvé" };
    }

    const list = await prisma.prospectList.create({
      data: { name, workspaceId },
    });

    return { success: true, data: { id: list.id, name: list.name } };
  } catch (error) {
    console.error("Create prospect list error:", error);
    return { success: false, error: String(error) };
  }
}

export async function getProspectLists(
  workspaceId: string
): Promise<{
  success: boolean;
  data?: Array<{ id: string; name: string; createdAt: Date; _count: { prospects: number } }>;
  error?: string;
}> {
  try {
    const session = await requireAuth();

    const lists = await prisma.prospectList.findMany({
      where: {
        workspaceId,
        workspace: { userId: session.user!.id! },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        _count: { select: { prospects: true } },
      },
    });

    return { success: true, data: lists };
  } catch (error) {
    console.error("Get prospect lists error:", error);
    return { success: false, error: String(error) };
  }
}

/**
 * Relance l'enrichissement arrière-plan (Inngest → autoEnrichOnCreate) pour
 * des prospects déjà existants — nécessaire quand on relance une campagne sur
 * une liste déjà importée : `prospect/created` n'a été émis qu'une seule fois,
 * à la création d'origine (et a pu échouer, ex. crédits épuisés à l'époque).
 * Sans ce rattrapage, seuls les quelques prospects enrichis en synchrone
 * avant l'ouverture du wizard (cf. `useEnrichBeforeCampaign`) ont une chance
 * d'obtenir un email — tout le reste de la liste reste figé pour toujours.
 */
export async function requeueEnrichmentForProspects(
  workspaceId: string,
  prospectIds: string[]
): Promise<{ success: boolean; queued: number; error?: string }> {
  try {
    const session = await requireAuth();

    const workspace = await prisma.workspace.findFirst({
      where: { id: workspaceId, userId: session.user!.id! },
    });
    if (!workspace) {
      return { success: false, queued: 0, error: "Workspace non trouvé" };
    }

    if (prospectIds.length === 0) return { success: true, queued: 0 };

    // Ne renvoyer un event que pour ceux encore sans email — pas la peine de
    // re-déclencher une tentative sur un prospect déjà enrichi.
    const eligible = await prisma.prospect.findMany({
      where: { id: { in: prospectIds }, workspaceId, email: null },
      select: { id: true },
    });
    if (eligible.length === 0) return { success: true, queued: 0 };

    await inngest.send(
      eligible.map((p) => ({
        name: "prospect/created" as const,
        data: { prospectId: p.id, workspaceId, userId: session.user!.id! },
      }))
    );

    return { success: true, queued: eligible.length };
  } catch (error) {
    console.error("Requeue enrichment error:", error);
    return { success: false, queued: 0, error: String(error) };
  }
}

export async function deleteProspectList(
  listId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    const list = await prisma.prospectList.findFirst({
      where: { id: listId, workspace: { userId: session.user!.id! } },
    });

    if (!list) {
      return { success: false, error: "Liste non trouvée" };
    }

    await prisma.prospectList.delete({ where: { id: listId } });

    return { success: true };
  } catch (error) {
    console.error("Delete prospect list error:", error);
    return { success: false, error: String(error) };
  }
}
