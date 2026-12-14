import { useState } from 'react';
import { upsertProfile } from '../services/profileService';
import { useAuthStore } from '../store/useAuthStore';
import type { InterestedIn } from '../types/database';

export function ProfilePage() {
  const { profile, setProfile, signOut } = useAuthStore();
  const [name, setName] = useState(profile?.name ?? '');
  const [city, setCity] = useState(profile?.city ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [interestedIn, setInterestedIn] = useState<InterestedIn>(
    profile?.interested_in ?? 'everyone'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  if (!profile) return null;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated = await upsertProfile({
      ...profile,
      name: name.trim(),
      city: city.trim(),
      bio: bio.trim(),
      interested_in: interestedIn,
    });
    setProfile(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="max-w-md mx-auto p-4 pb-24 text-white">
      <h1 className="text-xl font-bold mb-4">Mi Perfil</h1>

      <form
        onSubmit={handleUpdate}
        className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-4"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nombre"
          className="w-full px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm"
        />
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Ciudad"
          className="w-full px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm"
        />
        <select
          value={interestedIn}
          onChange={(e) => setInterestedIn(e.target.value as InterestedIn)}
          className="w-full px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm"
        >
          <option value="female">Mujeres</option>
          <option value="male">Hombres</option>
          <option value="everyone">Todos</option>
        </select>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Biografía"
          className="w-full px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm"
        />

        <button
          type="submit"
          className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 font-semibold text-sm transition"
        >
          Guardar cambios
        </button>

        {savedNotice && (
          <p className="text-xs text-emerald-400 text-center">
            Perfil actualizado
          </p>
        )}
      </form>

      <button
        onClick={signOut}
        className="w-full mt-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-rose-400 text-sm font-medium hover:bg-zinc-800 transition"
      >
        Cerrar sesión
      </button>
    </div>
  );
}