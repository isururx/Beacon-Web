import TournamentOverview from "./TournamentOverview";
import RecentMatches from "./RecentMatches";
import UpcomingMatches from "./UpcomingMatches";
import LiveUpdates from "./LiveUpdates";
import type { FacultyStanding, Tournament } from "../data/sports";

type ApiStanding = { id: string; faculty_key: string; faculty_name: string; short_name: string; logo: string; men_points: number; women_points: number };
type ApiMatch = { id: string; sport: string; category: string | null; faculty_a: string | null; faculty_b: string | null; score_a: string | null; score_b: string | null; faculty_points: { faculty_id: string; faculty_name: string; men_points: number; women_points: number }[] | null; match_date: string; venue: string; status: string; notes: string | null };
type ApiLiveUpdate = { id: string; sport: string; title: string; description: string; venue: string; score_home: string | null; score_away: string | null; status: "live" | "update"; published_at: string };

async function getSportsData() {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) return { standings: [], matches: [], updates: [] };
  try {
    const [s, m, l] = await Promise.all([
      fetch(`${base}/sports/standings`, { cache: "no-store" }),
      fetch(`${base}/sports/matches`, { cache: "no-store" }),
      fetch(`${base}/sports/live-updates`, { cache: "no-store" }),
    ]);
    if (!s.ok || !m.ok || !l.ok) throw new Error("Sports API unavailable");
    return {
      standings: await s.json() as ApiStanding[],
      matches: await m.json() as ApiMatch[],
      updates: await l.json() as ApiLiveUpdate[],
    };
  } catch {
    return { standings: [], matches: [], updates: [] };
  }
}

export default async function SportsPage() {
  const data = await getSportsData();
  const standings: FacultyStanding[] = data.standings.map((row) => ({
    id: row.id, faculty: row.faculty_name, shortName: row.short_name, logo: row.logo,
    points: row.men_points, played: 0, won: 0, lost: 0, drawn: 0,
    menPoints: row.men_points, womenPoints: row.women_points,
  }));
  const tournament: Tournament = {
    id: "freshers-championship", name: "Freshers Championship", year: new Date().getFullYear(),
    status: "ongoing", description: "Follow the latest standings, results, upcoming matches and sports coverage from the University of Colombo.",
    sports: [], standings, recentMatches: [], upcomingMatches: [], liveFeeds: [], liveUpdates: [],
  };
  const completed = data.matches.filter((match) => match.status === "completed");
  const upcoming = data.matches.filter((match) => match.status === "upcoming");
  const updates = data.updates.map((item) => ({
    id: item.id, sport: item.sport, title: item.title, description: item.description,
    time: new Date(item.published_at).toLocaleTimeString("en-LK", { hour: "2-digit", minute: "2-digit" }),
    venue: item.venue, status: item.status,
    score: item.score_home && item.score_away ? { home: item.score_home, away: item.score_away } : undefined,
  }));

  return <main className="min-h-screen bg-[#061426] text-white">
    <TournamentOverview tournament={tournament} />
    <RecentMatches matches={completed} />
    <UpcomingMatches matches={upcoming} />
    <LiveUpdates updates={updates} />
  </main>;
}
