import { listPendingLocationSync, removePendingLocationSync } from './databaseService';
import { saveCloudLocation } from './locationService';
import type { CaptureSource, PlaceInfo } from '../types/location';

/** Kirim antrean lokal ke Supabase satu per satu. Item hanya dihapus setelah sukses. */
export async function syncPendingLocations(): Promise<{ synced: number; remaining: number }> {
  const queue = await listPendingLocationSync();
  let synced = 0;
  for (const item of queue) {
    try {
      const payload = JSON.parse(item.payload) as {
        place: PlaceInfo;
        note: string;
        source: CaptureSource;
      };
      await saveCloudLocation(payload.place, payload.note, payload.source);
      await removePendingLocationSync(item.id);
      synced += 1;
    } catch {
      // Hentikan pada kegagalan pertama agar urutan antrean tetap terjaga.
      break;
    }
  }
  const remaining = (await listPendingLocationSync()).length;
  return { synced, remaining };
}
