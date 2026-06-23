"use client";

import { useState } from "react";
import { updateSiteSettings } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Save, Instagram, Globe, Phone, Mail, Type, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SettingsFormProps {
  settings: Record<string, string>;
}

const SETTING_GROUPS = [
  {
    title: "Brand",
    icon: Sparkles,
    fields: [
      {
        key: "brand_name",
        label: "Brand Name",
        placeholder: "Lumière",
        description: "Displayed in the header, footer, and browser tab",
      },
      {
        key: "hero_tagline",
        label: "Hero Tagline",
        placeholder: "Adorn Yourself in Gold",
        description: "Large heading text on the homepage hero section",
      },
      {
        key: "hero_subtitle",
        label: "Hero Subtitle",
        placeholder: "Handcrafted luxury hair accessories for the modern woman",
        description: "Smaller text below the hero tagline",
      },
    ],
  },
  {
    title: "Instagram",
    icon: Instagram,
    fields: [
      {
        key: "instagram_username",
        label: "Instagram Username",
        placeholder: "luxehairaccessories",
        description: "Without the @ symbol — used for display and DM links",
      },
      {
        key: "instagram_url",
        label: "Instagram Profile URL",
        placeholder: "https://instagram.com/luxehairaccessories",
        description: "Full URL to your Instagram profile",
      },
    ],
  },
  {
    title: "Contact",
    icon: Phone,
    fields: [
      {
        key: "contact_email",
        label: "Contact Email",
        placeholder: "hello@lumiere.com",
        description: "Shown in the footer",
      },
      {
        key: "contact_phone",
        label: "Contact Phone",
        placeholder: "+91 98765 43210",
        description: "Shown in the footer (optional)",
      },
    ],
  },
];

export function SettingsForm({ settings }: SettingsFormProps) {
  const { toast } = useToast();
  const [values, setValues] = useState<Record<string, string>>(settings);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleChange(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setLoading(true);
    try {
      await updateSiteSettings(values);
      toast({ title: "Settings saved", description: "Your site has been updated." });
      setSaved(true);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      {SETTING_GROUPS.map((group) => {
        const Icon = group.icon;
        return (
          <div key={group.title} className="bg-white rounded-2xl border border-border p-6">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-champagne/15 flex items-center justify-center">
                <Icon className="w-4 h-4 text-champagne-600" />
              </div>
              <h2 className="font-serif text-lg">{group.title}</h2>
            </div>
            <div className="space-y-5">
              {group.fields.map((field) => (
                <div key={field.key} className="space-y-2">
                  <Label htmlFor={field.key} className="font-body text-sm font-medium">
                    {field.label}
                  </Label>
                  <Input
                    id={field.key}
                    value={values[field.key] || ""}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="font-body"
                  />
                  <p className="text-xs font-body text-muted-foreground">
                    {field.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Instagram Preview */}
      <div className="bg-champagne/10 rounded-2xl border border-champagne/20 p-5">
        <h3 className="font-body text-sm font-medium text-foreground mb-2">
          Instagram DM Link Preview
        </h3>
        <p className="text-xs font-body text-muted-foreground break-all">
          {values.instagram_username
            ? `https://ig.me/m/${values.instagram_username}`
            : "Enter your Instagram username above"}
        </p>
        <p className="text-xs font-body text-muted-foreground mt-1">
          This link is used on product pages and throughout the site for ordering.
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={handleSave}
          disabled={loading}
          className="bg-champagne hover:bg-champagne-600 text-white font-body gap-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {loading ? "Saving…" : "Save Settings"}
        </Button>
        {saved && (
          <p className="text-sm font-body text-green-600">
            ✓ Settings saved successfully
          </p>
        )}
      </div>
    </div>
  );
}
