"use server";

/**
 * ✍️ Email Signature Actions
 *
 * CRUD des signatures (HTML, potentiellement avec images) — multiples par
 * workspace, une marquée par défaut. Remplace l'ancien `workspace.signature`
 * (texte unique) — cf. `scripts/backfill-email-signatures.ts` pour la
 * migration des données existantes.
 */

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Non autorisé");
  }
  return session;
}

async function requireWorkspace(workspaceId: string, userId: string) {
  const workspace = await prisma.workspace.findFirst({
    where: { id: workspaceId, userId },
  });
  if (!workspace) {
    throw new Error("Workspace non trouvé");
  }
  return workspace;
}

export async function listSignatures(
  workspaceId: string
): Promise<{ success: boolean; data?: Array<{ id: string; name: string; content: string; isDefault: boolean }>; error?: string }> {
  try {
    const session = await requireAuth();
    await requireWorkspace(workspaceId, session.user!.id!);

    const signatures = await prisma.emailSignature.findMany({
      where: { workspaceId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
      select: { id: true, name: true, content: true, isDefault: true },
    });

    return { success: true, data: signatures };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function createSignature(
  workspaceId: string,
  data: { name: string; content: string }
): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const session = await requireAuth();
    await requireWorkspace(workspaceId, session.user!.id!);

    if (!data.name.trim() || !data.content.trim()) {
      return { success: false, error: "Nom et contenu requis" };
    }

    // La première signature d'un workspace devient automatiquement la défaut.
    const existingCount = await prisma.emailSignature.count({ where: { workspaceId } });

    const signature = await prisma.emailSignature.create({
      data: {
        workspaceId,
        name: data.name.trim(),
        content: data.content,
        isDefault: existingCount === 0,
      },
    });

    return { success: true, id: signature.id };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function updateSignatureContent(
  signatureId: string,
  data: { name: string; content: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    const signature = await prisma.emailSignature.findFirst({
      where: { id: signatureId, workspace: { userId: session.user!.id! } },
    });
    if (!signature) {
      return { success: false, error: "Signature non trouvée" };
    }

    if (!data.name.trim() || !data.content.trim()) {
      return { success: false, error: "Nom et contenu requis" };
    }

    await prisma.emailSignature.update({
      where: { id: signatureId },
      data: { name: data.name.trim(), content: data.content },
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function deleteSignature(
  signatureId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    const signature = await prisma.emailSignature.findFirst({
      where: { id: signatureId, workspace: { userId: session.user!.id! } },
    });
    if (!signature) {
      return { success: false, error: "Signature non trouvée" };
    }

    await prisma.emailSignature.delete({ where: { id: signatureId } });

    // Si c'était la défaut, promouvoir une autre — même logique que
    // `deleteSmtpConfig` (campaigns.ts). Les campagnes qui la référençaient
    // voient leur `signatureId` passer à null automatiquement (relation
    // optionnelle, comportement par défaut Prisma).
    if (signature.isDefault) {
      const next = await prisma.emailSignature.findFirst({
        where: { workspaceId: signature.workspaceId },
        orderBy: { createdAt: "asc" },
      });
      if (next) {
        await prisma.emailSignature.update({
          where: { id: next.id },
          data: { isDefault: true },
        });
      }
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

export async function setDefaultSignature(
  signatureId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const session = await requireAuth();

    const signature = await prisma.emailSignature.findFirst({
      where: { id: signatureId, workspace: { userId: session.user!.id! } },
    });
    if (!signature) {
      return { success: false, error: "Signature non trouvée" };
    }

    await prisma.emailSignature.updateMany({
      where: { workspaceId: signature.workspaceId },
      data: { isDefault: false },
    });
    await prisma.emailSignature.update({
      where: { id: signatureId },
      data: { isDefault: true },
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}
