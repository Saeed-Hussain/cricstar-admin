import { getPlayers, getTeams, getSeasons } from "@/lib/data";
import { PlayersManager } from "./PlayersManager";

export default async function PlayersPage() {
  const [players, teams, seasons] = await Promise.all([
    getPlayers(),
    getTeams(),
    getSeasons(),
  ]);
  return (
    <PlayersManager initialPlayers={players} teams={teams} seasons={seasons} />
  );
}
