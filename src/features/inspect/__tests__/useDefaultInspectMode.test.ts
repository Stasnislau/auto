import { pickInspectMode } from '../useDefaultInspectMode';

const GB = 1024 ** 3;

describe('pickInspectMode', () => {
  it('picks list when memory is below 3 GB', () => {
    expect(pickInspectMode({ totalMemory: 2 * GB, deviceYearClass: 2022 })).toBe('list');
  });

  it('picks list for an old device with plenty of memory', () => {
    expect(pickInspectMode({ totalMemory: 8 * GB, deviceYearClass: 2017 })).toBe('list');
  });

  it('picks 3d for a capable device', () => {
    expect(pickInspectMode({ totalMemory: 6 * GB, deviceYearClass: 2022 })).toBe('3d');
  });

  it('does not treat unknown values as weak', () => {
    expect(pickInspectMode({ totalMemory: null, deviceYearClass: null })).toBe('3d');
  });

  it('treats exactly 3 GB and year class 2019 as capable', () => {
    expect(pickInspectMode({ totalMemory: 3 * GB, deviceYearClass: 2019 })).toBe('3d');
  });
});
