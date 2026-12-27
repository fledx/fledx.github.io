export const HELMET_BRANDING_OPTIONS = [
  'NOON',
  'KEETA',
  'CAREEM',
  'LULU',
  'BLACK',
  'OTHER',
] as const;

export const BOX_BRANDING_OPTIONS = [
  'NOON FOOD',
  'KEETA',
  'CAREEM',
  'LULU WHITE',
  'OTHER',
] as const;

export const SIM_COMPANY_OPTIONS = [
  'PERSONAL',
  'NOON FOOD',
  'OTHER',
] as const;

export const RIDER_EQUIPMENT_COLUMNS = [
  'Helmet_Branding',
  'Helmet_Branding_Other',
  'Box_Branding',
  'Box_Branding_Other',
  'SIM_Company',
  'SIM_Company_Other',
] as const;

export interface RiderEquipmentFields {
  Helmet_Branding: string;
  Helmet_Branding_Other: string;
  Box_Branding: string;
  Box_Branding_Other: string;
  SIM_Company: string;
  SIM_Company_Other: string;
}

export function normalizeBrandingSelection(
  rawValue: unknown,
  allowedOptions: readonly string[]
): string {
  const trimmed = String(rawValue ?? '').trim();
  if (!trimmed) return '';
  const upper = trimmed.toUpperCase();
  for (const opt of allowedOptions) {
    if (opt.toUpperCase() === upper) {
      return opt;
    }
  }
  return trimmed;
}

export function isValidBrandingOption(
  value: string,
  allowedOptions: readonly string[],
  allowEmpty = true
): boolean {
  if (!value) return allowEmpty;
  return allowedOptions.some((opt) => opt.toUpperCase() === value.toUpperCase());
}

export interface EquipmentValidationResult {
  ok: boolean;
  error?: string;
  fields: RiderEquipmentFields;
}

export function normalizeAndValidateRiderEquipment(
  input: Record<string, unknown>,
  existing?: Record<string, unknown> | null,
  options?: { requireAll?: boolean }
): EquipmentValidationResult {
  const specs: Array<{
    key: keyof RiderEquipmentFields;
    otherKey: keyof RiderEquipmentFields;
    label: string;
    allowed: readonly string[];
  }> = [
    {
      key: 'Helmet_Branding',
      otherKey: 'Helmet_Branding_Other',
      label: 'Helmet Branding',
      allowed: HELMET_BRANDING_OPTIONS,
    },
    {
      key: 'Box_Branding',
      otherKey: 'Box_Branding_Other',
      label: 'Delivery Box Branding',
      allowed: BOX_BRANDING_OPTIONS,
    },
    {
      key: 'SIM_Company',
      otherKey: 'SIM_Company_Other',
      label: 'SIM Company / Type',
      allowed: SIM_COMPANY_OPTIONS,
    },
  ];

  const requireAll = Boolean(options?.requireAll);
  const result: RiderEquipmentFields = {
    Helmet_Branding: '',
    Helmet_Branding_Other: '',
    Box_Branding: '',
    Box_Branding_Other: '',
    SIM_Company: '',
    SIM_Company_Other: '',
  };

  for (const spec of specs) {
    const rawPrimary =
      input[spec.key] !== undefined ? input[spec.key] : existing?.[spec.key];
    const normalizedPrimary = normalizeBrandingSelection(rawPrimary, spec.allowed);

    if (requireAll && !normalizedPrimary) {
      return {
        ok: false,
        error: `${spec.label} is required.`,
        fields: result,
      };
    }

    if (!isValidBrandingOption(normalizedPrimary, spec.allowed, true)) {
      return {
        ok: false,
        error: `Invalid ${spec.label} selection "${normalizedPrimary}".`,
        fields: result,
      };
    }

    result[spec.key] = normalizedPrimary;

    if (normalizedPrimary === 'OTHER') {
      const rawOther =
        input[spec.otherKey] !== undefined
          ? input[spec.otherKey]
          : input[spec.key] === undefined
          ? existing?.[spec.otherKey]
          : '';
      const otherTrimmed = String(rawOther ?? '').trim();
      if (!otherTrimmed) {
        return {
          ok: false,
          error: `Please enter a custom name for ${spec.label} when OTHER is selected.`,
          fields: result,
        };
      }
      result[spec.otherKey] = otherTrimmed;
    } else {
      result[spec.otherKey] = '';
    }
  }

  return { ok: true, fields: result };
}

export function buildRiderEquipmentFormState(
  record?: Record<string, unknown> | null
): RiderEquipmentFields {
  const helmet = normalizeBrandingSelection(record?.Helmet_Branding, HELMET_BRANDING_OPTIONS);
  const box = normalizeBrandingSelection(record?.Box_Branding, BOX_BRANDING_OPTIONS);
  const sim = normalizeBrandingSelection(record?.SIM_Company, SIM_COMPANY_OPTIONS);

  return {
    Helmet_Branding: helmet,
    Helmet_Branding_Other: helmet === 'OTHER' ? String(record?.Helmet_Branding_Other ?? '').trim() : '',
    Box_Branding: box,
    Box_Branding_Other: box === 'OTHER' ? String(record?.Box_Branding_Other ?? '').trim() : '',
    SIM_Company: sim,
    SIM_Company_Other: sim === 'OTHER' ? String(record?.SIM_Company_Other ?? '').trim() : '',
  };
}

export function formatRiderBrandingLabel(
  value: unknown,
  otherValue?: unknown,
  emptyLabel = 'Not Set'
): string {
  const main = String(value ?? '').trim();
  const custom = String(otherValue ?? '').trim();
  if (!main) {
    return custom || emptyLabel;
  }
  if (main.toUpperCase() === 'OTHER') {
    return custom ? `OTHER (${custom})` : 'OTHER';
  }
  return main;
}
