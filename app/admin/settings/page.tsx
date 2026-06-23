import { getSiteSettings } from "@/lib/actions/settings";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif">Site Settings</h1>
        <p className="text-muted-foreground font-body mt-1">
          Configure your public site
        </p>
      </div>
      <SettingsForm settings={settings} />
    </div>
  );
}