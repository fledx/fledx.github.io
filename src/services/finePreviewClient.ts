import {
  buildReportingPeriod,
  parseAbuDhabiFineFile,
  type ParsedFineRow,
  type ParsedFineWorkbookResult,
} from '../utils/fineImportParser.ts';
import {
  detectDuplicateFine,
  matchFineToBikeAndRider,
  type MatchingDbContext,
} from '../utils/fineMatching.ts';

export function base64ToUint8Array(base64Data: string): Uint8Array {
  const clean = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(clean, 'base64'));
  }
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function isUnknownActionError(message: unknown): boolean {
  return /unknown api action:/i.test(String(message || '').trim());
}

export interface ClientFineImportPreviewParams {
  fileBuffer: Uint8Array | ArrayBuffer;
  fileName: string;
  reportingMonth: string;
  reportingYear: number | string;
  existingFines?: Array<Record<string, unknown>>;
  bikes?: Array<Record<string, unknown>>;
  riders?: Array<Record<string, unknown>>;
  handovers?: Array<Record<string, unknown>>;
  receivings?: Array<Record<string, unknown>>;
  activeAssignments?: Array<Record<string, unknown>>;
}

export async function buildClientFineImportPreview(params: ClientFineImportPreviewParams): Promise<{
  parsed: ParsedFineWorkbookResult;
  summary: {
    worksheetName: string;
    reportingMonth: string;
    reportingYear: number;
    reportingPeriod: string;
    detectedColumns: string[];
    missingColumns: string[];
    totalRows: number;
    matchedCount: number;
    unmatchedCount: number;
    duplicateCount: number;
    invalidCount: number;
    totalOriginalAmount: number;
    totalAfterDiscount: number;
    totalBlackPoints: number;
  };
  rows: Array<
    ParsedFineRow & {
      classification: 'MATCHED' | 'UNMATCHED' | 'DUPLICATE' | 'INVALID';
      duplicate: ReturnType<typeof detectDuplicateFine>;
      match: ReturnType<typeof matchFineToBikeAndRider>;
    }
  >;
}> {
  const period = buildReportingPeriod(params.reportingMonth, params.reportingYear);
  const parsed = await parseAbuDhabiFineFile({
    fileBuffer: params.fileBuffer,
    fileName: params.fileName,
  });

  const dbCtx: MatchingDbContext = {
    Bikes: params.bikes || [],
    Riders: params.riders || [],
    Handover: params.handovers || [],
    Receiving: params.receivings || [],
    Live_Assigned_Bikes: params.activeAssignments || [],
  };

  const existingFines = params.existingFines || [];
  const seenInFile = new Set<string>();

  const previewRows = parsed.rows.map((row) => {
    const fileKey = `${row.fineNumber.toUpperCase()}||${row.source.toUpperCase()}`;
    const inFileDuplicate = row.fineNumber ? seenInFile.has(fileKey) : false;
    if (row.fineNumber) seenInFile.add(fileKey);

    const dup = inFileDuplicate
      ? {
          isDuplicate: true,
          existingFineId: 'IN_SAME_FILE',
          existingFineNumber: row.fineNumber,
          existingSource: row.source,
          previousImportId: 'CURRENT_FILE',
          existingInvoiceNumber: '',
        }
      : detectDuplicateFine(existingFines, row.fineNumber, row.source);

    const match = matchFineToBikeAndRider(dbCtx, row);
    let classification: 'MATCHED' | 'UNMATCHED' | 'DUPLICATE' | 'INVALID' = 'MATCHED';
    if (!row.isValid) classification = 'INVALID';
    else if (dup.isDuplicate) classification = 'DUPLICATE';
    else if (!match.matched) classification = 'UNMATCHED';

    return {
      ...row,
      classification,
      duplicate: dup,
      match,
    };
  });

  const summary = {
    worksheetName: parsed.worksheetName,
    reportingMonth: period.reportingMonth,
    reportingYear: period.reportingYear,
    reportingPeriod: period.reportingPeriod,
    detectedColumns: parsed.detectedColumns,
    missingColumns: parsed.missingColumns,
    totalRows: previewRows.length,
    matchedCount: previewRows.filter((r) => r.classification === 'MATCHED').length,
    unmatchedCount: previewRows.filter((r) => r.classification === 'UNMATCHED').length,
    duplicateCount: previewRows.filter((r) => r.classification === 'DUPLICATE').length,
    invalidCount: previewRows.filter((r) => r.classification === 'INVALID').length,
    totalOriginalAmount: Math.round(previewRows.reduce((s, r) => s + r.amount, 0) * 100) / 100,
    totalAfterDiscount: Math.round(previewRows.reduce((s, r) => s + r.totalAmountAfterDiscount, 0) * 100) / 100,
    totalBlackPoints: previewRows.reduce((s, r) => s + r.blackPoints, 0),
  };

  return { parsed, summary, rows: previewRows };
}
