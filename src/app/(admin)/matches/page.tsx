import { getMatches, getTeams, getSeasons } from "@/lib/data";
import { MatchesManager } from "./MatchesManager";

export default async function MatchesPage() {
  const [matches, teams, seasons] = await Promise.all([
    getMatches(),
    getTeams(),
    getSeasons(),
  ]);
  return (
    <MatchesManager initialMatches={matches} teams={teams} seasons={seasons} />
  );
}
