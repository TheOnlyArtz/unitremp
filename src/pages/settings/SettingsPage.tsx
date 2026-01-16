import React, { useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { SidebarDrawer } from "@/components/ui/SidebarDrawer";
import { Upload } from "lucide-react";

// Utility to fetch profile from Supabase
async function getProfile() {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) return null;
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userData.user.id)
    .single();
  if (error) return null;
  return profile;
}

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [consent, setConsent] = useState(false);

  React.useEffect(() => {
    async function fetchProfile() {
      setLoading(true);
      const data = await getProfile();
      setProfile(data);
      setLoading(false);
    }
    fetchProfile();
  }, []);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 4MB)
      if (file.size > 4 * 1024 * 1024) {
        alert("הקובץ גדול מדי (מקסימום 4MB)");
        return;
      }

      // Get user ID
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData?.user?.id;
      if (!userId) return;

      // Upload to Supabase Storage
      const fileExt = file.name.split(".").pop();
      const filePath = `${userId}/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        alert("שגיאה בהעלאת הקובץ");
        return;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const publicUrl = urlData?.publicUrl;
      if (!publicUrl) {
        alert("שגיאה בקבלת כתובת התמונה");
        return;
      }

      // Update profile via RPC
      const { error: updateError } = await supabase.rpc("set_profile_avatar", {
        _avatar_url: publicUrl,
      });

      if (updateError) {
        alert("שגיאה בעדכון הפרופיל");
        return;
      }

      setAvatarPreview(publicUrl);
      setProfile((prev: any) => ({ ...prev, avatar_url: publicUrl }));
    }
  };

  const handleApplyDriver = async () => {
    if (!consent) {
      alert("יש לאשר את הצהרת ההסכמה לפני הגשת מועמדות לנהג.");
      return;
    }
    setLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData?.user?.id;
    if (!userId) {
      setLoading(false);
      return;
    }

    const { error } = await supabase.rpc("set_profile_driver");

    if (!error) {
      setProfile((prev: any) => ({ ...prev, is_driver: true }));
      setConsent(false);
    } else {
      alert("שגיאה בעדכון סטטוס נהג");
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex w-full min-h-screen">
        <SidebarDrawer />
        <main className="flex-1 w-full max-w-md mx-auto py-6 flex flex-col gap-6">
          <div className="text-center text-blue-600 font-semibold">
            טוען נתונים...
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex w-full min-h-screen">
      <SidebarDrawer />
      <main className="flex-1 w-full max-w-md mx-auto py-6 flex flex-col gap-6">
        {/* Avatar Upload */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">העלאת תמונת פרופיל</h2>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Avatar className="w-12 h-12">
                <AvatarImage
                  src={
                    profile?.avatar_url ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      profile?.first_name && profile?.last_name
                        ? `${profile.first_name} ${profile.last_name}`
                        : profile?.first_name ||
                            profile?.last_name ||
                            profile?.email?.split("@")[0] ||
                            "משתמש ללא שם",
                    )}&background=0052FF&color=fff`
                  }
                  alt="Avatar"
                />
              </Avatar>
              <Button
                variant="outline"
                size="sm"
                className="h-9 flex items-center gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-4 h-4" />
                בחר תמונה
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2" dir="rtl">
              ניתן להעלות קובץ תמונה (JPG, PNG, GIF) עד גודל של 4MB
            </p>
            {!avatarPreview && !profile?.avatar_url && (
              <div
                className="bg-yellow-50 border border-yellow-400 text-yellow-800 rounded-lg px-3 py-2 mt-2 text-xs flex items-center gap-2"
                dir="rtl"
              >
                <span>⚠️</span>
                סטודנטים ללא תמונת פרופיל לא יכולים להצטרף לנסיעות
              </div>
            )}
          </CardContent>
        </Card>

        {/* Profile Data */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">הפרטים שלי</h2>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div>
              <Label htmlFor="first_name">שם פרטי</Label>
              <Input
                id="first_name"
                value={profile?.first_name || ""}
                disabled
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="last_name">שם משפחה</Label>
              <Input
                id="last_name"
                value={profile?.last_name || ""}
                disabled
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="phone">טלפון</Label>
              <Input
                id="phone"
                value={profile?.phone_number || ""}
                disabled
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="email">אימייל</Label>
              <Input
                id="email"
                value={profile?.student_email || ""}
                disabled
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        {/* Driver Application */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">הגשת מועמדות לנהג</h2>
          </CardHeader>
          <CardContent>
            {profile?.is_driver ? (
              <div
                className="flex items-center gap-2 mb-3 bg-emerald-50 border border-emerald-400 text-emerald-800 rounded-lg px-3 py-2 text-sm"
                dir="rtl"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-5 h-5 text-emerald-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 13l2.293-2.293a1 1 0 011.414 0L12 15.586l5.293-5.293a1 1 0 011.414 0L21 13M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H5a2 2 0 00-2 2v5a2 2 0 002 2z"
                  />
                  <rect
                    x="7"
                    y="13"
                    width="10"
                    height="5"
                    rx="2"
                    fill="currentColor"
                    className="text-emerald-100"
                  />
                  <circle cx="8.5" cy="17.5" r="1.5" fill="currentColor" />
                  <circle cx="15.5" cy="17.5" r="1.5" fill="currentColor" />
                </svg>
                <span>
                  {profile?.gender === "male"
                    ? "אתה מוגדר כנהג במערכת 🚗"
                    : profile?.gender === "female"
                      ? "את מוגדרת כנהגת במערכת 🚗"
                      : "את/ה מוגדר/ת כנהג/ת במערכת 🚗"}
                </span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 mb-3">
                  <Checkbox
                    id="consent"
                    checked={consent}
                    onCheckedChange={(checked) => {
                      console.log("Checkbox changed:", checked);
                      setConsent(checked);
                    }}
                  />
                  <Label htmlFor="consent" className="text-sm">
                    אני מאשר/ת כי השימוש באפליקציה הוא לצורך חלוקת עלויות בלבד
                    ולא למטרות רווח.
                  </Label>
                </div>
                <Button
                  className="w-full h-11"
                  disabled={profile?.is_driver}
                  onClick={handleApplyDriver}
                >
                  הגש מועמדות לנהג
                </Button>
              </>
            )}
          </CardContent>
        </Card>
        <Separator />
      </main>
    </div>
  );
}
