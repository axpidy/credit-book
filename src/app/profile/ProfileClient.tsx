"use client";

import { useState } from "react";
import { User, Lock, Eye, EyeOff, CheckCircle } from "lucide-react";
import { changePassword } from "./actions";
import toast from "react-hot-toast";

export default function ProfileClient({ user }: { user: { name?: string | null; email?: string | null } }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ new?: string; confirm?: string }>({});

  const validate = () => {
    const errs: typeof errors = {};
    if (newPassword && newPassword.length < 6) errs.new = "Minimal 6 karakter";
    if (newPassword !== confirmPassword) errs.confirm = "Password tidak cocok";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("currentPassword", currentPassword);
    formData.append("newPassword", newPassword);
    formData.append("confirmPassword", confirmPassword);

    const result = await changePassword(formData);
    setLoading(false);

    if (result.success) {
      toast.success("Password berhasil diubah!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setErrors({});
    } else {
      toast.error(result.error || "Gagal mengubah password");
    }
  };

  return (
    <div className="max-w-lg mx-auto space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gray-900 dark:text-gray-100">Profil</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Informasi akun dan pengaturan password</p>
      </div>

      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center font-bold text-blue-500 text-xl uppercase flex-shrink-0">
            {(user.name ?? "A").charAt(0)}
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">{user.name ?? "Admin"}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email ?? ""}</p>
          </div>
        </div>
      </div>

      <div className="glass-card p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Lock className="w-5 h-5 text-gray-400" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">Ubah Password</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Password Saat Ini</label>
            <div className="relative">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full glass-input pr-10 text-sm"
                placeholder="Masukkan password saat ini"
              />
              <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Password Baru</label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => { setNewPassword(e.target.value); setErrors(prev => ({...prev, new: undefined})); }}
                className={`w-full glass-input pr-10 text-sm ${errors.new ? "border-rose-500" : ""}`}
                placeholder="Minimal 6 karakter"
              />
              <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.new && <p className="text-[11px] text-rose-500 mt-1">{errors.new}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5">Konfirmasi Password Baru</label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); setErrors(prev => ({...prev, confirm: undefined})); }}
                className={`w-full glass-input pr-10 text-sm ${errors.confirm ? "border-rose-500" : ""}`}
                placeholder="Ulangi password baru"
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.confirm && <p className="text-[11px] text-rose-500 mt-1">{errors.confirm}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl font-bold text-sm bg-blue-500 hover:bg-blue-600 text-white transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Simpan Password
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
