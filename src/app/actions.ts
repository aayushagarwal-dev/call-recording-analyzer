"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { saveUploadedRecording, syncRecordingFolder, updateCall } from "@/lib/call-store";
import type { UpdateCallInput } from "@/lib/types";

function getRequiredString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function syncRecordingFolderAction() {
  await syncRecordingFolder();
  revalidatePath("/");
  redirect("/");
}

export async function uploadRecordingAction(formData: FormData) {
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) {
    throw new Error("Choose an audio file to upload.");
  }

  await saveUploadedRecording(file);
  revalidatePath("/");
  redirect("/");
}

export async function updateCallAction(formData: FormData) {
  const id = getRequiredString(formData, "id");

  const input: UpdateCallInput = {
    id,
    callDate: getRequiredString(formData, "callDate") || null,
    detectedLanguage: getRequiredString(formData, "detectedLanguage") || null,
    status: getRequiredString(formData, "status") as UpdateCallInput["status"],
    summaryLabel: getRequiredString(formData, "summaryLabel") || null,
    transcript: getRequiredString(formData, "transcript"),
    summary: getRequiredString(formData, "summary"),
    notes: getRequiredString(formData, "notes"),
    actionItems: getRequiredString(formData, "actionItems")
      .split(/\r?\n/)
      .map((value) => value.trim())
      .filter(Boolean),
  };

  const updated = await updateCall(input);
  revalidatePath("/");
  revalidatePath(`/calls/${updated.id}`);
  redirect(`/calls/${updated.id}`);
}

