import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";
import { NameForm, PasswordForm } from "./SettingsForms";
import PushPermission from "@/components/PushPermission";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-bold text-zinc-900">Settings</h1>

      {/* Profile */}
      <div className="rounded-2xl bg-white border border-zinc-100 p-4">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-2xl">
            {user.name[0].toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-zinc-900">{user.name}</p>
            <p className="text-sm text-zinc-400">{user.email}</p>
          </div>
        </div>
        <NameForm currentName={user.name} />
      </div>

      {/* Password */}
      <div className="rounded-2xl bg-white border border-zinc-100 p-4">
        <h2 className="text-sm font-semibold text-zinc-700 mb-4">Change password</h2>
        <PasswordForm />
      </div>

      {/* Notifications */}
      <div className="rounded-2xl bg-white border border-zinc-100 p-4">
        <h2 className="text-sm font-semibold text-zinc-700 mb-4">Notifications</h2>
        <PushPermission />
      </div>

      {/* Log out */}
      <div className="rounded-2xl bg-white border border-zinc-100 p-4">
        <form action={logout}>
          <button
            type="submit"
            className="w-full rounded-xl border border-rose-200 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-50"
          >
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
