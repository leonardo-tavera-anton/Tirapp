import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Check,
  LogOut,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { upsertProfile, uploadProfilePhoto } from '../services/profileService';
import { useAuthStore } from '../store/useAuthStore';
import type { InterestedIn } from '../types/database';

function getAge(birthDate?: string | null): number | null {
  if (!birthDate) return null;
  const birth = new Date(birthDate);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function ProfilePage() {
  const { profile, setProfile, signOut } = useAuthStore();
  const [name, setName] = useState(profile?.name ?? '');
  const [city, setCity] = useState(profile?.city ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [interestedIn, setInterestedIn] = useState<InterestedIn>(
    profile?.interested_in ?? 'everyone'
  );
  const [latitude, setLatitude] = useState<number | null>(
    profile?.latitude ?? null
  );
  const [longitude, setLongitude] = useState<number | null>(
    profile?.longitude ?? null
  );
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setName(profile.name ?? '');
    setCity(profile.city ?? '');
    setBio(profile.bio ?? '');
    setInterestedIn(profile.interested_in ?? 'everyone');
    setLatitude(profile.latitude ?? null);
    setLongitude(profile.longitude ?? null);
  }, [profile]);

  if (!profile) return null;

  const age = getAge(profile.birth_date);
  const previewAvatar = photoFile
    ? URL.createObjectURL(photoFile)
    : profile.photos?.[0] ||
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80';

  const handleDetectLocation = () => {
    if (!navigator.geolocation || locating) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lon = Number(pos.coords.longitude.toFixed(6));
        setLatitude(lat);
        setLongitude(lon);
        try {
          const updated = await upsertProfile({
            ...profile,
            latitude: lat,
            longitude: lon,
          });
          setProfile(updated);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
      }
    );
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let nextPhotos = profile.photos ?? [];
      if (photoFile) {
        const uploadedUrl = await uploadProfilePhoto(profile.id, photoFile);
        nextPhotos = [
          uploadedUrl,
          ...nextPhotos.filter((u) => u !== uploadedUrl),
        ];
      }

      const updated = await upsertProfile({
        ...profile,
        name: name.trim(),
        city: city.trim(),
        bio: bio.trim(),
        interested_in: interestedIn,
        latitude,
        longitude,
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

  const prefOptions: { value: InterestedIn; label: string }[] = [
    { value: 'female', label: 'Mujeres' },
    { value: 'male', label: 'Hombres' },
    { value: 'everyone', label: 'Todos' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="max-w-md mx-auto px-3.5 pt-6 pb-24 text-white"
    >
      <div className="flex items-center justify-between mt-1 mb-3 px-1">
        <h1 className="text-xl font-bold tracking-tight">Mi Perfil</h1>
        {profile.verified && (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-300 text-[11px] font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verificado
          </span>
        )}
      </div>

      {/* Tarjeta superior de perfil */}
      <div className="flex items-center gap-4 p-4 rounded-3xl bg-gradient-to-br from-zinc-900 via-zinc-900 to-rose-950/25 border border-zinc-800 mb-4 shadow-lg">
        <label className="relative cursor-pointer group shrink-0">
          <img
            src={previewAvatar}
            alt={name || 'Avatar'}
            className="w-20 h-20 rounded-full object-cover border-2 border-rose-500/80 shadow-md"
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
          <div className="flex items-baseline gap-2">
            <p className="font-extrabold text-lg truncate">
              {name || 'Sin nombre'}
            </p>
            {age !== null && (
              <span className="text-sm font-semibold text-zinc-300">
                {age} años
              </span>
            )}
          </div>

          <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{city || 'Sin ciudad'}</span>
          </p>

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-zinc-800/90 border border-zinc-700/80 text-zinc-200">
              Busco:{' '}
              {interestedIn === 'female'
                ? 'Mujeres'
                : interestedIn === 'male'
                ? 'Hombres'
                : 'Todos'}
            </span>
            <span className="text-[11px] text-zinc-400">
              {latitude != null && longitude != null
                ? 'GPS activo'
                : 'Sin GPS'}
            </span>
          </div>

          {photoFile && (
            <p className="text-[11px] text-amber-400 mt-1.5 truncate">
              Nueva foto lista para guardar
            </p>
          )}
        </div>
      </div>

      {/* Formulario de edición */}
      <form
        onSubmit={handleUpdate}
        className="bg-zinc-900/95 border border-zinc-800 rounded-3xl p-4 space-y-4"
      >
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Nombre</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tu nombre"
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/90 border border-zinc-700 text-sm focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs text-zinc-400">Ciudad y ubicación</label>
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={locating}
              className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 font-medium transition disabled:opacity-50"
            >
              <Navigation className="w-3 h-3" />
              <span>{locating ? 'Obteniendo GPS...' : 'Usar GPS actual'}</span>
            </button>
          </div>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ciudad"
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/90 border border-zinc-700 text-sm focus:outline-none focus:border-rose-500 transition"
          />
        </div>

        {/* Selector visual unificado de preferencia */}
        <div>
          <label className="flex items-center gap-1.5 text-xs text-zinc-400 mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            <span>Mostrarme perfiles de</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {prefOptions.map((opt) => {
              const active = interestedIn === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setInterestedIn(opt.value)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                    active
                      ? 'bg-rose-500/20 border-rose-500 text-rose-200'
                      : 'bg-zinc-800/80 border-zinc-700/80 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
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
            placeholder="Cuéntale a los demás qué te gusta..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-800/90 border border-zinc-700 text-sm focus:outline-none focus:border-rose-500 transition resize-none"
          />
        </div>

        <motion.button
          type="submit"
          disabled={saving}
          whileTap={{ scale: 0.97 }}
          className="w-full py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 font-semibold text-sm flex items-center justify-center gap-2 transition shadow-lg shadow-rose-500/15"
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