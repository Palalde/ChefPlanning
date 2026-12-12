import type { BackupFile, Employee, Shift, Assignment } from "@/types";
import { nowDateTime, formatLocalIso } from "./dateUtils";
import { SCHEMA_VERSION } from "@/constants";

// construct the backupfiles
export const backupFile = (
  schemaVersion: number,
  employees: Employee[],
  shifts: Shift[],
  assignments: Assignment[],
): BackupFile => ({
  app: "ChefPlanning",
  schemaVersion,
  exportedAt: nowDateTime(),
  employees,
  shifts,
  assignments,
});

// download a backup file as a JSON file
export const downloadBackupFile = (backup: BackupFile): void => {
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `chefplanning-backup-${formatLocalIso(new Date())}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

// helper to check if a value is a plain object (not null and not an array)
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// helper to check if the data is a valid backup file
const isBackupFile = (data: unknown): data is BackupFile => {
  if (!isRecord(data)) return false;
  if (data.app !== "ChefPlanning") return false;
  if (typeof data.schemaVersion !== "number") return false;
  if (typeof data.exportedAt !== "string") return false;
  if (!Array.isArray(data.employees)) return false;
  if (!Array.isArray(data.shifts)) return false;
  if (!Array.isArray(data.assignments)) return false;
  return true;
};

// helper to parse JSON safely
const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error("le fichier JSON est invalide", { cause: error });
  }
};

// read the backup file
export const readBackupFile = async (file: File): Promise<BackupFile> => {
  const parsedData = parseJson(await file.text());

  if (!isRecord(parsedData) || parsedData.app !== "ChefPlanning")
    throw new Error("ceci n'est pas un fichier de sauvegarde ChefPlanning");

  if (typeof parsedData.schemaVersion !== "number")
    throw new Error("la version du fichier de sauvegarde est manquante.");

  if (parsedData.schemaVersion > SCHEMA_VERSION)
    throw new Error(
      "ce fichier de sauvegarde provient d'une version plus récente de l'application.",
    );

  if (!isBackupFile(parsedData))
    throw new Error("le fichier de sauvegarde est corrompu ou incomplet.");

  return parsedData;
};
