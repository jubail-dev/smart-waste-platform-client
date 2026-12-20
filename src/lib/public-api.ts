export interface PublicWasteCategory {
  _id: string;
  name: string;
  description: string;
  acceptedWasteExamples?: string[];
  image: string;
  pricePerKg: number;
}

interface PublicWasteCategoryResponse {
  success?: boolean;
  data?: PublicWasteCategory[];
}

import { apiUrl } from "@/lib/api";

export async function getPublicWasteCategories(): Promise<PublicWasteCategory[]> {
  try {
    const response = await fetch(
      apiUrl("/api/public/waste-categories"),
      { cache: "no-store" }
    );

    if (!response.ok) {
      return [];
    }

    const result =
      (await response.json()) as PublicWasteCategoryResponse;

    if (!result.success || !Array.isArray(result.data)) {
      return [];
    }

    return result.data;
  } catch {
    return [];
  }
}
