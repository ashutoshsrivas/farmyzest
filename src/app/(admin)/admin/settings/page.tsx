import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { isComingSoon } from "@/lib/coming-soon";
import { SettingsForm } from "./_components/SettingsForm";
import { StoreStatusCard } from "./_components/StoreStatusCard";

export default async function SettingsPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-serif text-nate-grey-800">Store Settings</h1>
      </div>

      <StoreStatusCard initial={await isComingSoon()} />
      <SettingsForm />
    </div>
  );
}