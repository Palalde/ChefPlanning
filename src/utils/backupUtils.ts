import type { BackupFile, Employee, Shift, Assignment } from "../types/index";
import { nowDateTime, formatLocalIso } from "./dateUtils";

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
