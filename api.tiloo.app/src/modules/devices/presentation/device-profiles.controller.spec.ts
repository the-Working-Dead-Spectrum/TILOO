import { describe, expect, it, vi } from 'vitest';
import { DeviceProfilesController } from './device-profiles.controller.js';
import type { DevicePairingService } from '../application/device-pairing.service.js';

describe('DeviceProfilesController', () => {
  const service = { getDeviceProfiles: vi.fn().mockResolvedValue([]) };
  const controller = new DeviceProfilesController(service as unknown as DevicePairingService);

  it('returns the profiles of the authenticated device', async () => {
    await expect(controller.getProfiles('d1', { device: { id: 'd1' } })).resolves.toEqual([]);
  });

  it('refuses the profiles of another device', async () => {
    service.getDeviceProfiles.mockClear();
    await expect(controller.getProfiles('d2', { device: { id: 'd1' } })).rejects.toThrow('not found');
    expect(service.getDeviceProfiles).not.toHaveBeenCalled();
  });
});
