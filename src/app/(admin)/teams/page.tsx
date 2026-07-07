import { getTeams, getSeasons } from "@/lib/data";
import { TeamsManager } from "./TeamsManager";

export default async function TeamsPage() {
  const [teams, seasons] = await Promise.all([getTeams(), getSeasons()]);
  return <TeamsManager initialTeams={teams} seasons={seasons} />;
}
