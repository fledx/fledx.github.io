export const SIM_TYPE_OPTIONS = [
  'COMPANY SIM',
  'NOON FOOD SIM',
  'PERSONAL SIM',
  'OTHER',
] as const;

export const BOX_BRAND_OPTIONS = [
  'NOON FOOD',
  'KEETA',
  'CAREEM',
  'LULU',
  'AMAZON',
  'CARREFOUR',
  'TALABAT',
  'NOON MINUTES',
  'CAREFOUR',
  'WHITE',
  'OTHER',
] as const;

export const HELMET_BRAND_OPTIONS = [
  'NOON FOOD',
  'KEETA',
  'CAREEM',
  'LULU',
  'AMAZON',
  'CARREFOUR',
  'TALABAT',
  'NOON MINUTES',
  'CAREFOUR',
  'BLACK',
  'OTHER',
] as const;

// Legacy option aliases kept for backward compatibility with older imports/tests
export const HELMET_BRANDING_OPTIONS = HELMET_BRAND_OPTIONS;
export const BOX_BRANDING_OPTIONS = BOX_BRAND_OPTIONS;
export const SIM_COMPANY_OPTIONS = SIM_TYPE_OPTIONS;

export const RIDER_EQUIPMENT_COLUMNS = [
  'SIM_Type',
  'SIM_Type_Other',
  'Company_Number',
  'Personal_Number',
  'Box_Brand',
  'Box_Brand_Other',
  'Helmet_Brand',
  'Helmet_Brand_Other',
] as const;

export const LEGACY_RIDER_EQUIPMENT_COLUMNS = [
  'Helmet_Branding',
  'Helmet_Branding_Other',
  'Box_Branding',
  'Box_Branding_Other',
  'SIM_Company',
  'SIM_Company_Other',
] as const;

export interface RiderEquipmentFields {
  SIM_Type: string;
  SIM_Type_Other: string;
  Company_Number: string;
  Personal_Number: string;
  Box_Brand: string;
  Box_Brand_Other: string;
  Helmet_Brand: string;
  Helmet_Brand_Other: string;
  // Mirrored legacy columns so older sheets/views stay consistent
  Helmet_Branding: string;
  Helmet_Branding_Other: string;
  Box_Branding: string;
  Box_Branding_Other: string;
  SIM_Company: string;
  SIM_Company_Other: string;
}

export interface RiderEquipmentFormState {
  SIM_Type: string;
  SIM_Type_Other: string;
  Company_Number: string;
  Personal_Number: string;
  Box_Brand: string;
  Box_Brand_Other: string;
  Helmet_Brand: string;
  Helmet_Brand_Other: string;
}

const LEGACY_SIM_MAP: Record<string, string> = {
  COMPANY: 'COMPANY SIM',
  'COMPANY SIM': 'COMPANY SIM',
  'NOON FOOD': 'NOON FOOD SIM',
  'NOON FOOD SIM': 'NOON FOOD SIM',
  PERSONAL: 'PERSONAL SIM',
  'PERSONAL SIM': 'PERSONAL SIM',
  OTHER: 'OTHER',
};

const LEGACY_BOX_MAP: Record<string, string> = {
  'LULU WHITE': 'LULU',
  NOON: 'NOON FOOD',
};

const LEGACY_HELMET_MAP: Record<string, string> = {
  NOON: 'NOON FOOD',
};

export function normalizeBrandingSelection(
  rawValue: unknown,
  allowedOptions: readonly string[],
  aliasMap?: Record<string, string>
): string {
  const trimmed = String(rawValue ?? '').trim();
  if (!trimmed) return '';
  const upper = trimmed.toUpperCase();
  if (aliasMap && aliasMap[upper]) {
    return aliasMap[upper];
  }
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

/**
 * Validate an optional phone number (allows country code `+`, spaces, dashes, parentheses).
 * Blank values ALWAYS return valid so optional fields like Company_Number never block saving.
 */
export function validateOptionalPhoneNumber(
  rawValue: unknown,
  label: string
): { ok: boolean; value: string; error?: string } {
  const trimmed = String(rawValue ?? '').trim();
  if (!trimmed) return { ok: true, value: '' };
  if (!/^[+\d\s\-()]+$/.test(trimmed)) {
    return {
      ok: false,
      value: trimmed,
      error: `${label} can only contain digits, +, spaces, dashes, or parentheses.`,
    };
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 6 || digitsOnly.length > 18) {
    return {
      ok: false,
      value: trimmed,
      error: `${label} must contain between 6 and 18 digits.`,
    };
  }
  return { ok: true, value: trimmed };
}

export interface EquipmentValidationResult {
  ok: boolean;
  error?: string;
  fields: RiderEquipmentFields;
}

function resolvePrimaryInput(
  input: Record<string, unknown>,
  existing: Record<string, unknown> | null | undefined,
  newKey: string,
  legacyKey: string
): { provided: boolean; value: unknown } {
  if (input[newKey] !== undefined) {
    return { provided: true, value: input[newKey] };
  }
  if (input[legacyKey] !== undefined) {
    return { provided: true, value: input[legacyKey] };
  }
  if (existing && existing[newKey] !== undefined && String(existing[newKey] ?? '').trim() !== '') {
    return { provided: false, value: existing[newKey] };
  }
  if (existing && existing[legacyKey] !== undefined) {
    return { provided: false, value: existing[legacyKey] };
  }
  return { provided: false, value: '' };
}

function resolveOtherInput(
  input: Record<string, unknown>,
  existing: Record<string, unknown> | null | undefined,
  newOtherKey: string,
  legacyOtherKey: string,
  primaryProvided: boolean
): unknown {
  if (input[newOtherKey] !== undefined) return input[newOtherKey];
  if (input[legacyOtherKey] !== undefined) return input[legacyOtherKey];
  if (primaryProvided) return '';
  if (existing && existing[newOtherKey] !== undefined && String(existing[newOtherKey] ?? '').trim() !== '') {
    return existing[newOtherKey];
  }
  return existing ? existing[legacyOtherKey] : '';
}

export function normalizeAndValidateRiderEquipment(
  input: Record<string, unknown>,
  existing?: Record<string, unknown> | null,
  options?: { requireAll?: boolean }
): EquipmentValidationResult {
  const requireAll = Boolean(options?.requireAll);

  const emptyFields: RiderEquipmentFields = {
    SIM_Type: '',
    SIM_Type_Other: '',
    Company_Number: '',
    Personal_Number: '',
    Box_Brand: '',
    Box_Brand_Other: '',
    Helmet_Brand: '',
    Helmet_Brand_Other: '',
    Helmet_Branding: '',
    Helmet_Branding_Other: '',
    Box_Branding: '',
    Box_Branding_Other: '',
    SIM_Company: '',
    SIM_Company_Other: '',
  };

  // Validate optional phone numbers (only validated when non-empty)
  const rawCompanyNum =
    input.Company_Number !== undefined ? input.Company_Number : existing?.Company_Number;
  const companyNumCheck = validateOptionalPhoneNumber(rawCompanyNum, 'Company Number');
  if (!companyNumCheck.ok) {
    return { ok: false, error: companyNumCheck.error, fields: emptyFields };
  }

  const rawPersonalNum =
    input.Personal_Number !== undefined ? input.Personal_Number : existing?.Personal_Number;
  const personalNumCheck = validateOptionalPhoneNumber(rawPersonalNum, 'Personal Number');
  if (!personalNumCheck.ok) {
    return { ok: false, error: personalNumCheck.error, fields: emptyFields };
  }

  const result: RiderEquipmentFields = {
    ...emptyFields,
    Company_Number: companyNumCheck.value,
    Personal_Number: personalNumCheck.value,
  };

  const specs: Array<{
    newKey: 'SIM_Type' | 'Box_Brand' | 'Helmet_Brand';
    newOtherKey: 'SIM_Type_Other' | 'Box_Brand_Other' | 'Helmet_Brand_Other';
    legacyKey: 'SIM_Company' | 'Box_Branding' | 'Helmet_Branding';
    legacyOtherKey: 'SIM_Company_Other' | 'Box_Branding_Other' | 'Helmet_Branding_Other';
    label: string;
    allowed: readonly string[];
    aliasMap: Record<string, string>;
  }> = [
    {
      newKey: 'SIM_Type',
      newOtherKey: 'SIM_Type_Other',
      legacyKey: 'SIM_Company',
      legacyOtherKey: 'SIM_Company_Other',
      label: 'SIM Type',
      allowed: SIM_TYPE_OPTIONS,
      aliasMap: LEGACY_SIM_MAP,
    },
    {
      newKey: 'Box_Brand',
      newOtherKey: 'Box_Brand_Other',
      legacyKey: 'Box_Branding',
      legacyOtherKey: 'Box_Branding_Other',
      label: 'Box Brand',
      allowed: BOX_BRAND_OPTIONS,
      aliasMap: LEGACY_BOX_MAP,
    },
    {
      newKey: 'Helmet_Brand',
      newOtherKey: 'Helmet_Brand_Other',
      legacyKey: 'Helmet_Branding',
      legacyOtherKey: 'Helmet_Branding_Other',
      label: 'Helmet Brand',
      allowed: HELMET_BRAND_OPTIONS,
      aliasMap: LEGACY_HELMET_MAP,
    },
  ];

  for (const spec of specs) {
    const primaryRes = resolvePrimaryInput(input, existing, spec.newKey, spec.legacyKey);
    const normalizedPrimary = normalizeBrandingSelection(
      primaryRes.value,
      spec.allowed,
      spec.aliasMap
    );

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

    let otherVal = '';
    if (normalizedPrimary === 'OTHER') {
      const rawOther = resolveOtherInput(
        input,
        existing,
        spec.newOtherKey,
        spec.legacyOtherKey,
        primaryRes.provided
      );
      otherVal = String(rawOther ?? '').trim();
      if (!otherVal) {
        return {
          ok: false,
          error: `Please enter a custom value for Other ${spec.label}.`,
          fields: result,
        };
      }
    }

    result[spec.newKey] = normalizedPrimary;
    result[spec.newOtherKey] = otherVal;
    result[spec.legacyKey] = normalizedPrimary;
    result[spec.legacyOtherKey] = otherVal;
  }

  return { ok: true, fields: result };
}

export function buildRiderEquipmentFormState(
  record?: Record<string, unknown> | null
): RiderEquipmentFormState {
  const rawSim =
    String(record?.SIM_Type ?? '').trim() || String(record?.SIM_Company ?? '').trim();
  const sim = normalizeBrandingSelection(rawSim, SIM_TYPE_OPTIONS, LEGACY_SIM_MAP);
  const rawSimOther =
    String(record?.SIM_Type_Other ?? '').trim() || String(record?.SIM_Company_Other ?? '').trim();

  const rawBox =
    String(record?.Box_Brand ?? '').trim() || String(record?.Box_Branding ?? '').trim();
  const box = normalizeBrandingSelection(rawBox, BOX_BRAND_OPTIONS, LEGACY_BOX_MAP);
  const rawBoxOther =
    String(record?.Box_Brand_Other ?? '').trim() || String(record?.Box_Branding_Other ?? '').trim();

  const rawHelmet =
    String(record?.Helmet_Brand ?? '').trim() || String(record?.Helmet_Branding ?? '').trim();
  const helmet = normalizeBrandingSelection(rawHelmet, HELMET_BRAND_OPTIONS, LEGACY_HELMET_MAP);
  const rawHelmetOther =
    String(record?.Helmet_Brand_Other ?? '').trim() ||
    String(record?.Helmet_Branding_Other ?? '').trim();

  return {
    SIM_Type: sim,
    SIM_Type_Other: sim === 'OTHER' ? rawSimOther : '',
    Company_Number: String(record?.Company_Number ?? '').trim(),
    Personal_Number: String(record?.Personal_Number ?? '').trim(),
    Box_Brand: box,
    Box_Brand_Other: box === 'OTHER' ? rawBoxOther : '',
    Helmet_Brand: helmet,
    Helmet_Brand_Other: helmet === 'OTHER' ? rawHelmetOther : '',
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

export function formatOptionalPhoneLabel(
  value: unknown,
  emptyLabel = 'Not Provided'
): string {
  const trimmed = String(value ?? '').trim();
  return trimmed || emptyLabel;
}
