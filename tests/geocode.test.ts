import { afterEach, describe, expect, it, vi } from 'vitest';
import { COUNTY_CENTRES, pinAddress, pinQueries } from '@/lib/geo/geocode';
import { IRISH_COUNTIES } from '@/lib/validation/auth';

const address = { line1: 'Unit 4 Example Park', line2: 'Example Road', town: 'Drogheda', county: 'Louth', eircode: 'a92 x123' };

function mockSearch(answers: Record<string, { lat: string; lon: string }[]>) {
  const fetchMock = vi.fn(async (url: string) => {
    const q = new URL(url).searchParams.get('q') ?? '';
    return { ok: true, json: async () => answers[q] ?? [] } as Response;
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('pinQueries', () => {
  it('goes from most to least precise and skips empty parts', () => {
    expect(pinQueries(address).map((q) => q.precision)).toEqual(['address', 'eircode', 'area', 'town']);
    expect(pinQueries({ ...address, line2: '', eircode: '' }).map((q) => q.q)).toEqual([
      'Unit 4 Example Park, Drogheda, Co. Louth, Ireland',
      'Drogheda, Co. Louth, Ireland',
    ]);
  });
});

describe('pinAddress', () => {
  it('uses the first search that finds the premises', async () => {
    mockSearch({ 'A92 X123, Ireland': [{ lat: '53.71', lon: '-6.35' }] });
    expect(await pinAddress(address)).toEqual({ lat: 53.71, lng: -6.35, precision: 'eircode' });
  });

  it('falls back to the county centre when nothing is found', async () => {
    const fetchMock = mockSearch({});
    expect(await pinAddress(address)).toEqual({ ...COUNTY_CENTRES.Louth, precision: 'county' });
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('ignores results outside Ireland and survives network errors', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
    expect((await pinAddress(address))?.precision).toBe('county');
    mockSearch({ 'Unit 4 Example Park, Drogheda, Co. Louth, Ireland': [{ lat: '48.85', lon: '2.35' }] });
    expect((await pinAddress(address))?.precision).toBe('county');
  });

  it('has a centre for every county', () => {
    for (const c of IRISH_COUNTIES) expect(COUNTY_CENTRES[c], c).toBeDefined();
  });
});
