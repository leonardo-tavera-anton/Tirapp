import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Check, LogOut, MapPin } from 'lucide-react';
import { upsertProfile, uploadProfilePhoto } from '../services/profileService';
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
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!profile) return null;

  const previewAvatar = photoFile
    ? URL.createObjectURL(photoFile)
    : profile.photos[0] ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80';

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let nextPhotos = profile.photos ?? [];
      if (photoFile) {
        const uploadedUrl = await uploadProfilePhoto(profile.id, photoFile);
        nextPhotos = [uploadedUrl, ...nextPhotos.filter((u) => u !== uploadedUrl)];
      }

      const updated = await upsertProfile({
        ...profile,
        name: name.trim(),
        city: city.trim(),
        bio: bio.trim(),
        interested_in: interestedIn,
        photos: nextPhotos,
      });

      setProfile(updated);
      setPhotoFile(null);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-md mx-auto p-4 pb-24 text-white"
    >
      <h1 className="text-xl font-bold tracking-tight mb-4">Mi Perfil</h1>

      {/* Tarjeta resumen superior */}
      <div className="flex items-center gap-4 p-4 rounded-3xl bg-zinc-900/90 border border-zinc-800 mb-4">
        <label className="relative cursor-pointer group shrink-0">
          <img
            src={previewAvatar}
            alt={name || 'Avatar'}
            className="w-18 h-18 rounded-full object-cover border-2 border-rose-500/70"
          />
          <span className="absolute bottom-0 right-0 p-1.5 rounded-full bg-rose-500 text-white shadow-md group-hover:scale-105 transition">
            <Camera className="w-3.5 h-3.5" />
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>

        <div className="min-w-0 flex-1">
          <p className="font-bold text-base truncate">{name || 'Sin nombre'}</p>
          <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{city || 'Sin ciudad'}</span>
          </p>
          {photoFile && (
            <p className="text-[11px] text-amber-400 mt-1 truncate">
              Nueva foto lista para guardar
            </p>
          )}
        </div>
      </div>

      {/* Formulario de edición */}
      <form
        onSubmit={handleUpdate}
        className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-4"
      >
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Nombre</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/90 border border-zinc-700 text-sm focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">Ciudad</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ciudad"
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/90 border border-zinc-700 text-sm focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Mostrarme perfiles de
          </label>
          <select
            value={interestedIn}
            onChange={(e) => setInterestedIn(e.target.value as InterestedIn)}
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/90 border border-zinc-700 text-sm focus:outline-none focus:border-rose-500 transition"
          >
            <option value="female">Mujeres</option>
            <option value="male">Hombres</option>
            <option value="everyone">Todos</option>
          </select>
        </div>

        <div>
          <div className="flex justify-between items-center text-xs text-zinc-400 mb-1">
            <span>Biografía</span>
            <span>{bio.length}/220</span>
          </div>
          <textarea
            rows={3}
            maxLength={220}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Escribe algo breve sobre ti..."
            className="w-full px-4 py-2.5 rounded-xl bg-zinc-800/90 border border-zinc-700 text-sm focus:outline-none focus:border-rose-500 transition resize-none"
          />
        </div>

        <motion.button
          type="submit"
          disabled={saving}
          whileTap={{ scale: 0.97 }}
          className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 font-semibold text-sm flex items-center justify-center gap-2 transition"
        >
          {savedNotice ? (
            <>
              <Check className="w-4 h-4" />
              <span>Cambios guardados</span>
            </>
          ) : (
            <span>{saving ? 'Guardando...' : 'Guardar cambios'}</span>
          )}
        </motion.button>
      </form>

      <button
        type="button"
        onClick={signOut}
        className="w-full mt-4 py-2.5 rounded-xl bg-zinc-900/70 border border-zinc-800 text-rose-400 text-sm font-medium hover:bg-zinc-800 flex items-center justify-center gap-2 transition"
      >
        <LogOut className="w-4 h-4" />
        <span>Cerrar sesión</span>
      </button>
    </motion.div>
  );
}