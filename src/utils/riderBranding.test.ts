import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BOX_BRANDING_OPTIONS,
  HELMET_BRANDING_OPTIONS,
  RIDER_EQUIPMENT_COLUMNS,
  SIM_COMPANY_OPTIONS,
  buildRiderEquipmentFormState,
  formatRiderBrandingLabel,
  normalizeAndValidateRiderEquipment,
  normalizeBrandingSelection,
} from './riderBranding';

describe('riderBranding helpers', () => {
  it('exposes exact dropdown options and sheet columns', () => {
    assert.deepEqual([...HELMET_BRANDING_OPTIONS], ['NOON', 'KEETA', 'CAREEM', 'LULU', 'BLACK', 'OTHER']);
    assert.deepEqual([...BOX_BRANDING_OPTIONS], ['NOON FOOD', 'KEETA', 'CAREEM', 'LULU WHITE', 'OTHER']);
    assert.deepEqual([...SIM_COMPANY_OPTIONS], ['PERSONAL', 'NOON FOOD', 'OTHER']);
    assert.deepEqual([...RIDER_EQUIPMENT_COLUMNS], [
      'Helmet_Branding',
      'Helmet_Branding_Other',
      'Box_Branding',
      'Box_Branding_Other',
      'SIM_Company',
      'SIM_Company_Other',
    ]);
  });

  it('normalizes options case-insensitively and preserves standard choices', () => {
    assert.equal(normalizeBrandingSelection('noon', HELMET_BRANDING_OPTIONS), 'NOON');
    assert.equal(normalizeBrandingSelection('  noon food ', BOX_BRANDING_OPTIONS), 'NOON FOOD');
    assert.equal(normalizeBrandingSelection('other', SIM_COMPANY_OPTIONS), 'OTHER');
    assert.equal(normalizeBrandingSelection('   ', SIM_COMPANY_OPTIONS), '');
  });

  it('clears *_Other custom fields when switching from OTHER to a standard option', () => {
    const res = normalizeAndValidateRiderEquipment(
      {
        Helmet_Branding: 'KEETA',
        Helmet_Branding_Other: 'Old Custom Helmet',
        Box_Branding: 'CAREEM',
        Box_Branding_Other: 'Old Custom Box',
        SIM_Company: 'PERSONAL',
        SIM_Company_Other: 'Old Custom SIM',
      },
      {
        Helmet_Branding: 'OTHER',
        Helmet_Branding_Other: 'Talabat',
        Box_Branding: 'OTHER',
        Box_Branding_Other: 'Talabat Box',
        SIM_Company: 'OTHER',
        SIM_Company_Other: 'Etisalat Business',
      }
    );
    assert.equal(res.ok, true);
    assert.deepEqual(res.fields, {
      Helmet_Branding: 'KEETA',
      Helmet_Branding_Other: '',
      Box_Branding: 'CAREEM',
      Box_Branding_Other: '',
      SIM_Company: 'PERSONAL',
      SIM_Company_Other: '',
    });
  });

  it('saves custom OTHER names and rejects OTHER without custom text', () => {
    const bad = normalizeAndValidateRiderEquipment({
      Helmet_Branding: 'OTHER',
      Helmet_Branding_Other: '   ',
      Box_Branding: 'NOON FOOD',
      SIM_Company: 'PERSONAL',
    });
    assert.equal(bad.ok, false);
    assert.match(bad.error || '', /Helmet Branding/i);

    const good = normalizeAndValidateRiderEquipment({
      Helmet_Branding: 'OTHER',
      Helmet_Branding_Other: ' Talabat Pro ',
      Box_Branding: 'OTHER',
      Box_Branding_Other: ' Deliveroo ',
      SIM_Company: 'OTHER',
      SIM_Company_Other: ' Du Corporate ',
    });
    assert.equal(good.ok, true);
    assert.deepEqual(good.fields, {
      Helmet_Branding: 'OTHER',
      Helmet_Branding_Other: 'Talabat Pro',
      Box_Branding: 'OTHER',
      Box_Branding_Other: 'Deliveroo',
      SIM_Company: 'OTHER',
      SIM_Company_Other: 'Du Corporate',
    });
  });

  it('allows omitted equipment fields on legacy updates and preserves existing values', () => {
    const res = normalizeAndValidateRiderEquipment(
      { FullName: 'Updated Name' },
      {
        Helmet_Branding: 'LULU',
        Helmet_Branding_Other: '',
        Box_Branding: 'OTHER',
        Box_Branding_Other: 'Smile Box',
        SIM_Company: 'NOON FOOD',
        SIM_Company_Other: '',
      }
    );
    assert.equal(res.ok, true);
    assert.deepEqual(res.fields, {
      Helmet_Branding: 'LULU',
      Helmet_Branding_Other: '',
      Box_Branding: 'OTHER',
      Box_Branding_Other: 'Smile Box',
      SIM_Company: 'NOON FOOD',
      SIM_Company_Other: '',
    });
  });

  it('formats labels cleanly for Rider Details and Rider Profile views', () => {
    assert.equal(formatRiderBrandingLabel('NOON', ''), 'NOON');
    assert.equal(formatRiderBrandingLabel('OTHER', 'Talabat'), 'OTHER (Talabat)');
    assert.equal(formatRiderBrandingLabel('OTHER', ''), 'OTHER');
    assert.equal(formatRiderBrandingLabel('', ''), 'Not Set');
    assert.deepEqual(
      buildRiderEquipmentFormState({
        Helmet_Branding: 'BLACK',
        Helmet_Branding_Other: 'Should Clear',
        Box_Branding: 'OTHER',
        Box_Branding_Other: ' Custom Box ',
        SIM_Company: '',
      }),
      {
        Helmet_Branding: 'BLACK',
        Helmet_Branding_Other: '',
        Box_Branding: 'OTHER',
        Box_Branding_Other: 'Custom Box',
        SIM_Company: '',
        SIM_Company_Other: '',
      }
    );
  });
});
