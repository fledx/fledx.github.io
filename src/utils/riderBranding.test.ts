import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BOX_BRAND_OPTIONS,
  HELMET_BRAND_OPTIONS,
  RIDER_EQUIPMENT_COLUMNS,
  SIM_TYPE_OPTIONS,
  buildRiderEquipmentFormState,
  formatOptionalPhoneLabel,
  formatRiderBrandingLabel,
  normalizeAndValidateRiderEquipment,
  normalizeBrandingSelection,
  validateOptionalPhoneNumber,
} from './riderBranding';

describe('riderBranding helpers (SIM Type, Numbers, Box & Helmet Brand)', () => {
  it('exposes exact dropdown options and 8 canonical sheet columns', () => {
    assert.deepEqual([...SIM_TYPE_OPTIONS], [
      'COMPANY SIM',
      'NOON FOOD SIM',
      'PERSONAL SIM',
      'OTHER',
    ]);
    assert.deepEqual([...BOX_BRAND_OPTIONS], [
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
    ]);
    assert.deepEqual([...HELMET_BRAND_OPTIONS], [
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
    ]);
    assert.deepEqual([...RIDER_EQUIPMENT_COLUMNS], [
      'SIM_Type',
      'SIM_Type_Other',
      'Company_Number',
      'Personal_Number',
      'Box_Brand',
      'Box_Brand_Other',
      'Helmet_Brand',
      'Helmet_Brand_Other',
    ]);
  });

  it('normalizes legacy values smoothly so existing riders never fail editing', () => {
    const form = buildRiderEquipmentFormState({
      SIM_Company: 'PERSONAL',
      Box_Branding: 'LULU WHITE',
      Helmet_Branding: 'NOON',
    });
    assert.deepEqual(form, {
      SIM_Type: 'PERSONAL SIM',
      SIM_Type_Other: '',
      Company_Number: '',
      Personal_Number: '',
      Box_Brand: 'LULU',
      Box_Brand_Other: '',
      Helmet_Brand: 'NOON FOOD',
      Helmet_Brand_Other: '',
    });
    assert.equal(normalizeBrandingSelection('white', BOX_BRAND_OPTIONS), 'WHITE');
    assert.equal(normalizeBrandingSelection('black', HELMET_BRAND_OPTIONS), 'BLACK');
    assert.equal(normalizeBrandingSelection('company sim', SIM_TYPE_OPTIONS), 'COMPANY SIM');
  });

  it('treats Company_Number as optional and validates numbers only when entered', () => {
    assert.equal(validateOptionalPhoneNumber('', 'Company Number').ok, true);
    assert.equal(validateOptionalPhoneNumber('   ', 'Company Number').ok, true);
    assert.equal(validateOptionalPhoneNumber('+971 50 123 4567', 'Company Number').ok, true);
    assert.equal(validateOptionalPhoneNumber('abc123', 'Company Number').ok, false);
    assert.equal(validateOptionalPhoneNumber('123', 'Company Number').ok, false);
    assert.equal(formatOptionalPhoneLabel(''), 'Not Provided');
    assert.equal(formatOptionalPhoneLabel('+971501112233'), '+971501112233');
  });

  it('accepts blank Company_Number while saving separate Personal_Number, WHITE Box, BLACK Helmet', () => {
    const res = normalizeAndValidateRiderEquipment({
      SIM_Type: 'COMPANY SIM',
      Company_Number: '',
      Personal_Number: '+971501234567',
      Box_Brand: 'WHITE',
      Helmet_Brand: 'BLACK',
    });
    assert.equal(res.ok, true);
    assert.equal(res.fields.SIM_Type, 'COMPANY SIM');
    assert.equal(res.fields.Company_Number, '');
    assert.equal(res.fields.Personal_Number, '+971501234567');
    assert.equal(res.fields.Box_Brand, 'WHITE');
    assert.equal(res.fields.Helmet_Brand, 'BLACK');
    assert.equal(res.fields.SIM_Company, 'COMPANY SIM');
    assert.equal(res.fields.Box_Branding, 'WHITE');
    assert.equal(res.fields.Helmet_Branding, 'BLACK');
  });

  it('requires custom text when OTHER is selected and clears custom text when switching back', () => {
    const badSim = normalizeAndValidateRiderEquipment({ SIM_Type: 'OTHER', SIM_Type_Other: '  ' });
    assert.equal(badSim.ok, false);
    assert.match(badSim.error || '', /SIM Type/i);

    const badBox = normalizeAndValidateRiderEquipment({ Box_Brand: 'OTHER', Box_Brand_Other: '' });
    assert.equal(badBox.ok, false);
    assert.match(badBox.error || '', /Box Brand/i);

    const badHelmet = normalizeAndValidateRiderEquipment({ Helmet_Brand: 'OTHER', Helmet_Brand_Other: '' });
    assert.equal(badHelmet.ok, false);
    assert.match(badHelmet.error || '', /Helmet Brand/i);

    const cleared = normalizeAndValidateRiderEquipment(
      {
        SIM_Type: 'NOON FOOD SIM',
        SIM_Type_Other: 'Old SIM',
        Box_Brand: 'CARREFOUR',
        Box_Brand_Other: 'Old Box',
        Helmet_Brand: 'TALABAT',
        Helmet_Brand_Other: 'Old Helmet',
      },
      {
        SIM_Type: 'OTHER',
        SIM_Type_Other: 'Du Business',
        Box_Brand: 'OTHER',
        Box_Brand_Other: 'Deliveroo',
        Helmet_Brand: 'OTHER',
        Helmet_Brand_Other: 'Custom Helmet',
      }
    );
    assert.equal(cleared.ok, true);
    assert.equal(cleared.fields.SIM_Type, 'NOON FOOD SIM');
    assert.equal(cleared.fields.SIM_Type_Other, '');
    assert.equal(cleared.fields.Box_Brand, 'CARREFOUR');
    assert.equal(cleared.fields.Box_Brand_Other, '');
    assert.equal(cleared.fields.Helmet_Brand, 'TALABAT');
    assert.equal(cleared.fields.Helmet_Brand_Other, '');
  });

  it('preserves existing values when unrelated fields are updated (e.g. Lock Profile Edit)', () => {
    const res = normalizeAndValidateRiderEquipment(
      { ProfileLocked: 'TRUE' },
      {
        SIM_Type: 'OTHER',
        SIM_Type_Other: 'Etisalat Flexi',
        Company_Number: '+971521112222',
        Personal_Number: '+971559998888',
        Box_Brand: 'NOON MINUTES',
        Helmet_Brand: 'CAREFOUR',
      }
    );
    assert.equal(res.ok, true);
    assert.equal(res.fields.SIM_Type, 'OTHER');
    assert.equal(res.fields.SIM_Type_Other, 'Etisalat Flexi');
    assert.equal(res.fields.Company_Number, '+971521112222');
    assert.equal(res.fields.Personal_Number, '+971559998888');
    assert.equal(res.fields.Box_Brand, 'NOON MINUTES');
    assert.equal(res.fields.Helmet_Brand, 'CAREFOUR');
  });

  it('formats labels cleanly for Rider Details & Profile views', () => {
    assert.equal(formatRiderBrandingLabel('WHITE', ''), 'WHITE');
    assert.equal(formatRiderBrandingLabel('BLACK', ''), 'BLACK');
    assert.equal(formatRiderBrandingLabel('OTHER', 'Deliveroo'), 'OTHER (Deliveroo)');
    assert.equal(formatRiderBrandingLabel('', ''), 'Not Set');
  });
});
