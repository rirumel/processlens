import Papa from "papaparse";
import { EventLog } from "@/types";

const REQUIRED_COLUMNS = ["case_id", "activity", "timestamp"];

interface RawRow {
  [key: string]: string;
}

export function parseCSV(csvText: string): {
  data: EventLog[];
  errors: string[];
} {
  const errors: string[] = [];

  const result = Papa.parse<RawRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header: string) => header.trim().toLowerCase(),
  });

  if (result.errors.length > 0) {
    errors.push(
      ...result.errors.map(
        (e) => `Row ${e.row}: ${e.message}`
      )
    );
  }

  // Validate required columns
  const headers = result.meta.fields || [];
  const missingColumns = REQUIRED_COLUMNS.filter(
    (col) => !headers.includes(col)
  );

  if (missingColumns.length > 0) {
    return {
      data: [],
      errors: [
        `Missing required columns: ${missingColumns.join(", ")}. Found: ${headers.join(", ")}`,
      ],
    };
  }

  // Parse and validate rows
  const data: EventLog[] = [];

  for (let i = 0; i < result.data.length; i++) {
    const row = result.data[i];
    const caseId = row["case_id"]?.trim();
    const activity = row["activity"]?.trim();
    const timestamp = row["timestamp"]?.trim();

    if (!caseId || !activity || !timestamp) {
      errors.push(`Row ${i + 1}: Missing required field(s)`);
      continue;
    }

    // Validate timestamp
    const parsedDate = new Date(timestamp);
    if (isNaN(parsedDate.getTime())) {
      errors.push(`Row ${i + 1}: Invalid timestamp "${timestamp}"`);
      continue;
    }

    data.push({
      case_id: caseId,
      activity,
      timestamp: parsedDate.toISOString(),
      resource: row["resource"]?.trim() || undefined,
      cost: row["cost"] ? parseFloat(row["cost"]) : undefined,
    });
  }

  return { data, errors };
}
