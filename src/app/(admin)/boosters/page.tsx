import { getBoosterTypes, getBoosterActivationCounts } from "@/lib/data";
import { BoostersManager } from "./BoostersManager";

export default async function BoostersPage() {
  const [boosters, counts] = await Promise.all([
    getBoosterTypes(),
    getBoosterActivationCounts(),
  ]);
  return <BoostersManager initialBoosters={boosters} activationCounts={counts} />;
}
