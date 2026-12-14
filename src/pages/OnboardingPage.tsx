import { useState } from 'react';
import { upsertProfile, uploadProfilePhoto } from '../services/profileService';
import { useAuthStore } from '../store/useAuthStore';
import type { Gender, InterestedIn } from '../types/database';

export function OnboardingPage() {
  const { user, setProfile } = useAuthStore();
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('2000-01-01');
  const [gender, setGender] = useState<Gender>('male');
  const [interestedIn, setInterestedIn] = useState<InterestedIn>('female');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    try {
      let photos: string[] = [];
      if (photoFile) {
        const url = await uploadProfilePhoto(user.id, photoFile);
        photos = [url];
      }

      const saved = await upsertProfile({
        id: user.id,
        name: name.trim(),
        birth_date: birthDate,
        gender,
        interested_in: interestedIn,
        city: city.trim(),
        bio: bio.trim(),
        photos,
      });

      setProfile(saved);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-4">
      <form
        onSubmit={handleSave}
        className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl p-6 space-y-4"
      >
        <h2 className="text-xl font-bold">Completa tu perfil</h2>

        <input
          type="text"
          required
          placeholder="Nombre"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-zinc-400">Fecha de nacimiento</label>
            <input
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400">Ciudad</label>
            <input
              type="text"
              placeholder="Ej. Lima / Chimbote"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm mt-1"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-zinc-400">Mi género</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm mt-1"
            >
              <option value="male">Hombre</option>
              <option value="female">Mujer</option>
              <option value="other">Otro</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-zinc-400">Me interesa</label>
            <select
              value={interestedIn}
              onChange={(e) => setInterestedIn(e.target.value as InterestedIn)}
              className="w-full px-3 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm mt-1"
            >
              <option value="female">Mujeres</option>
              <option value="male">Hombres</option>
              <option value="everyone">Todos</option>
            </select>
          </div>
        </div>

        <textarea
          rows={3}
          placeholder="Cuéntame algo sobre ti..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 text-sm"
        />

        <div>
          <label className="text-xs text-zinc-400">Foto principal</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            className="w-full text-xs text-zinc-300 mt-1"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 font-semibold text-sm transition"
        >
          {saving ? 'Guardando...' : 'Guardar y continuar'}
        </button>
      </form>
    </div>
  );
}

export default OnboardingPage;