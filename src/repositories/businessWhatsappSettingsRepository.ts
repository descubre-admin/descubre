import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_BUSINESS_WHATSAPP_SETTINGS,
  type BusinessWhatsappSettings,
} from "@/types/businessWhatsappSettings";

type SettingsRow = {
  establishment_id: string;
  option_1_label: string;
  option_1_message: string;
  option_2_label: string;
  option_2_message: string;
  option_3_label: string;
  option_3_message: string;
};

const SELECT = `
  establishment_id,
  option_1_label,
  option_1_message,
  option_2_label,
  option_2_message,
  option_3_label,
  option_3_message
`;

function defaults(establishmentId: string): BusinessWhatsappSettings {
  return { establishmentId, ...DEFAULT_BUSINESS_WHATSAPP_SETTINGS };
}

function mapRow(row: SettingsRow): BusinessWhatsappSettings {
  return {
    establishmentId: row.establishment_id,
    option1Label: row.option_1_label,
    option1Message: row.option_1_message,
    option2Label: row.option_2_label,
    option2Message: row.option_2_message,
    option3Label: row.option_3_label,
    option3Message: row.option_3_message,
  };
}

export async function findBusinessWhatsappSettings(
  establishmentId: string,
): Promise<BusinessWhatsappSettings> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("business_whatsapp_settings")
    .select(SELECT)
    .eq("establishment_id", establishmentId)
    .maybeSingle()
    .overrideTypes<SettingsRow | null, { merge: false }>();

  if (error) {
    // Keeps Descubre working until the new migration is applied.
    if (error.code === "42P01" || error.message.includes("business_whatsapp_settings")) {
      return defaults(establishmentId);
    }
    throw new Error(`Could not load business WhatsApp settings: ${error.message}`);
  }

  return data ? mapRow(data) : defaults(establishmentId);
}

export async function saveBusinessWhatsappSettings(
  settings: BusinessWhatsappSettings,
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("business_whatsapp_settings").upsert(
    {
      establishment_id: settings.establishmentId,
      option_1_label: settings.option1Label,
      option_1_message: settings.option1Message,
      option_2_label: settings.option2Label,
      option_2_message: settings.option2Message,
      option_3_label: settings.option3Label,
      option_3_message: settings.option3Message,
    },
    { onConflict: "establishment_id" },
  );

  if (error) {
    throw new Error(`Could not save business WhatsApp settings: ${error.message}`);
  }
}
