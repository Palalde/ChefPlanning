import type { BackupFile, Employee, Shift, Assignment } from "../types/index";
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
    throw new Error("it's not a valid JSON file", { cause: error });
  }
};

// read the backup file
export const readBackupFile = async (file: File): Promise<BackupFile> => {
  const parsedData = parseJson(await file.text());

  if (!isRecord(parsedData) || parsedData.app !== "ChefPlanning")
    throw new Error("this is not a ChefPlanning backup file");

  if (typeof parsedData.schemaVersion !== "number")
    throw new Error("the backup file version is missing.");

  if (parsedData.schemaVersion > SCHEMA_VERSION)
    throw new Error("this backup file comes from a newer version of the app.");

  if (!isBackupFile(parsedData))
    throw new Error("the backup file is corrupted or incomplete.");

  return parsedData;
};
