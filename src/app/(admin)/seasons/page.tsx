import { getSeasons } from "@/lib/data";
import { SeasonsManager } from "./SeasonsManager";

export default async function SeasonsPage() {
  const seasons = await getSeasons();
  return <SeasonsManager initialSeasons={seasons} />;
}
