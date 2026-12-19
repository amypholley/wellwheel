// Photos live in a private Supabase Storage bucket called "photos", in a folder per person.
// Guests' photos stay in the browser only.
import { supabase } from './supabase';
import { uid } from './core';

const urls = new Map<string, string>(); // photo id -> viewable link
export const photoUrl = (id: string) => urls.get(id) || '';

// folder: 'places' (travel map) and 'shared' (couple's bucket list) can be seen by a connected partner; 'mine' cannot
export async function uploadPhoto(blob: Blob, guest: boolean, folder = 'mine'): Promise<string> {
  if (guest || !supabase) { const id = 'local:' + uid(); urls.set(id, URL.createObjectURL(blob)); return id; }
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) throw new Error('Not signed in');
  const id = `${u.user.id}/${folder}/${uid()}.jpg`;
  const { error } = await supabase.storage.from('photos').upload(id, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  urls.set(id, URL.createObjectURL(blob)); // show it right away
  return id;
}

export async function loadPhotos(ids: string[]) {
  const need = ids.filter((id) => id && !id.startsWith('local:') && !urls.has(id));
  if (!need.length || !supabase) return;
  for (let i = 0; i < need.length; i += 100) {
    const { data } = await supabase.storage.from('photos').createSignedUrls(need.slice(i, i + 100), 60 * 60 * 6);
    (data || []).forEach((d: any) => { if (d.signedUrl && d.path) urls.set(d.path, d.signedUrl); });
  }
}

export async function deletePhoto(id: string) {
  urls.delete(id);
  if (!id || id.startsWith('local:') || !supabase) return;
  await supabase.storage.from('photos').remove([id]);
}

// Make photos small before upload (max 1200px, JPEG) so they load fast and use little storage
export function shrinkPhoto(file: File): Promise<Blob> {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const m = 1200, s = Math.min(1, m / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob((b) => (b ? res(b) : rej(new Error('Could not read photo'))), 'image/jpeg', 0.8);
    };
    img.onerror = () => { URL.revokeObjectURL(u); rej(new Error('Could not read photo')); };
    img.src = u;
  });
}
