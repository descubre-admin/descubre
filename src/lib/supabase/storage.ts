import type { SupabaseClient } from "@supabase/supabase-js";

type DeleteStorageFilesInput = {
  supabase: SupabaseClient;
  bucket: string;
  paths: string[];
};

export async function deleteStorageFiles({
  supabase,
  bucket,
  paths,
}: DeleteStorageFilesInput): Promise<void> {
  const uniquePaths = [
    ...new Set(
      paths
        .map((path) => path.trim())
        .filter(Boolean),
    ),
  ];

  if (uniquePaths.length === 0) {
    return;
  }

  const { error } = await supabase.storage
    .from(bucket)
    .remove(uniquePaths);

  if (error) {
    throw new Error(
      `Could not delete files from ${bucket}: ${error.message}`,
    );
  }
}