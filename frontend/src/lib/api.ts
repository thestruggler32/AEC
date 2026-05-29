"use client";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8011/api/v1";

export type Team = {
  id: number;
  name: string;
  short_name: string;
  ranking: number;
  form_index: number;
  home_ground: string | null;
};

export type Stadium = {
  id: number;
  name: string;
  city: string;
  country: string;
  capacity: number;
  pitch_type: string;
  boundary_size_m: number;
  weather_profile: string;
  latitude: number | null;
  longitude: number | null;
};

export type Match = {
  id: number;
  match_type: string;
  status: string;
  scheduled_at: string;
  predicted_score: number | null;
  weather_summary: string | null;
  home_team: string;
  away_team: string;
  stadium: string;
};

export type Analytics = {
  generated_at: string;
  total_matches: number;
  upcoming_matches: number;
  total_teams: number;
  total_stadiums: number;
  total_users: number;
  average_team_form: number;
  average_predicted_score: number;
  status_breakdown: Record<string, number>;
  prediction_targets: string[];
};

export type Weather = {
  location: string;
  for_date: string;
  source: string;
  temperature_c: number;
  humidity_pct: number;
  rain_probability_pct: number;
  wind_speed_kph: number;
  condition: string;
  generated_at: string;
};

export type StrategyMetric = {
  label: string;
  value: string;
};

export type StrategyCard = {
  title: string;
  headline: string;
  recommendation: string;
  emphasis: "positive" | "warning" | "neutral" | "info";
  confidence: number;
  metrics: StrategyMetric[];
};

export type TacticalInsight = {
  title: string;
  detail: string;
  category: "innings" | "bowling" | "powerplay" | "death" | "dew" | "venue";
};

export type RiskItem = {
  title: string;
  severity: "low" | "medium" | "high";
  detail: string;
  mitigation: string;
};

export type ExplainabilityFactor = {
  factor: string;
  impact: "positive" | "negative" | "neutral";
  evidence: string;
  influence_score: number;
};

export type PitchPredictionFactor = {
  prediction: number;
  probability: number;
  label: string;
};

export type StrategyResponse = {
  confidence_score: number;
  recommended_innings: "bat_first" | "bowl_first";
  toss_strategy: string;
  ideal_bowling_composition: {
    pace_percentage: number;
    spin_percentage: number;
    ideal_combination: string;
  };
  powerplay_strategy: string;
  death_overs_strategy: string;
  dew_handling_tactics: string;
  tactical_insights: TacticalInsight[];
  risk_analysis: RiskItem[];
  recommendation_cards: StrategyCard[];
  explainability: ExplainabilityFactor[];
  home_team: {
    id: number;
    name: string;
    short_name: string;
    ranking: number;
    form_index: number;
    venue_history_note: string;
  };
  away_team: {
    id: number;
    name: string;
    short_name: string;
    ranking: number;
    form_index: number;
    venue_history_note: string;
  };
  venue: {
    stadium_id: number;
    stadium_name: string;
    city: string;
    historical_average_score: number;
    batting_first_bias: number;
    pace_bias: number;
    spin_bias: number;
  };
  weather: Weather;
  pitch_prediction: {
    dominant_traits: string[];
    factors: Record<string, PitchPredictionFactor>;
    surface_summary: string;
  };
  score_prediction: {
    projected_score: number;
    par_score_range: [number, number];
    confidence: number;
    explanation: string;
  };
};

export type StrategyRequest = {
  home_team_id: number;
  away_team_id: number;
  stadium_id: number;
  toss_winner_team_id: number;
  toss_decision: "Bat" | "Bowl";
  match_type: "T20" | "ODI" | "TEST";
  target_date?: string;
  temperature?: number;
  humidity?: number;
  grass_coverage?: number;
  pitch_hardness?: number;
  boundary_dimension?: number;
  weather_conditions?: string;
  avg_first_innings_score?: number;
};

const now = new Date().toISOString();

const fallbackTeams: Team[] = [
  { id: 1, name: "Mumbai Indians", short_name: "MI", ranking: 1, form_index: 86.4, home_ground: "Wankhede Stadium" },
  { id: 2, name: "Chennai Super Kings", short_name: "CSK", ranking: 2, form_index: 82.1, home_ground: "M. A. Chidambaram Stadium" },
  { id: 3, name: "Royal Challengers Bengaluru", short_name: "RCB", ranking: 3, form_index: 79.7, home_ground: "M. Chinnaswamy Stadium" },
  { id: 4, name: "Kolkata Knight Riders", short_name: "KKR", ranking: 4, form_index: 77.2, home_ground: "Eden Gardens" },
];

const fallbackStadiums: Stadium[] = [
  {
    id: 1,
    name: "Wankhede Stadium",
    city: "Mumbai",
    country: "India",
    capacity: 33000,
    pitch_type: "batting-friendly",
    boundary_size_m: 65,
    weather_profile: "humid coastal",
    latitude: 18.9389,
    longitude: 72.8258,
  },
  {
    id: 2,
    name: "M. A. Chidambaram Stadium",
    city: "Chennai",
    country: "India",
    capacity: 50000,
    pitch_type: "spin-friendly",
    boundary_size_m: 68,
    weather_profile: "humid tropical",
    latitude: 13.062,
    longitude: 80.2793,
  },
  {
    id: 3,
    name: "M. Chinnaswamy Stadium",
    city: "Bengaluru",
    country: "India",
    capacity: 40000,
    pitch_type: "high-scoring",
    boundary_size_m: 63,
    weather_profile: "mild elevated",
    latitude: 12.9788,
    longitude: 77.5996,
  },
];

const fallbackMatches: Match[] = [
  {
    id: 1,
    match_type: "T20",
    status: "scheduled",
    scheduled_at: "2026-06-02T14:00:00Z",
    predicted_score: 186,
    weather_summary: "Warm and humid evening",
    home_team: "Mumbai Indians",
    away_team: "Chennai Super Kings",
    stadium: "Wankhede Stadium",
  },
  {
    id: 2,
    match_type: "T20",
    status: "scheduled",
    scheduled_at: "2026-06-05T14:00:00Z",
    predicted_score: 192,
    weather_summary: "Dry with light breeze",
    home_team: "Royal Challengers Bengaluru",
    away_team: "Kolkata Knight Riders",
    stadium: "M. Chinnaswamy Stadium",
  },
];

const fallbackAnalytics: Analytics = {
  generated_at: now,
  total_matches: fallbackMatches.length,
  upcoming_matches: fallbackMatches.length,
  total_teams: fallbackTeams.length,
  total_stadiums: fallbackStadiums.length,
  total_users: 0,
  average_team_form: 81.35,
  average_predicted_score: 189,
  status_breakdown: { scheduled: fallbackMatches.length },
  prediction_targets: ["batting_friendly", "spin_friendly", "pace_friendly", "dew_impact", "toss_advantage"],
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchTeams() {
  try {
    return await request<Team[]>("/teams");
  } catch {
    return fallbackTeams;
  }
}

export async function fetchStadiums() {
  try {
    return await request<Stadium[]>("/stadiums");
  } catch {
    return fallbackStadiums;
  }
}

export async function fetchMatches() {
  try {
    return await request<Match[]>("/matches");
  } catch {
    return fallbackMatches;
  }
}

export async function fetchAnalytics() {
  try {
    return await request<Analytics>("/analytics");
  } catch {
    return fallbackAnalytics;
  }
}

export async function fetchWeather(stadiumId: number, forDate?: string) {
  const params = new URLSearchParams();
  params.set("stadium_id", String(stadiumId));
  if (forDate) {
    params.set("for_date", forDate);
  }
  try {
    return await request<Weather>(`/weather?${params.toString()}`);
  } catch {
    const stadium = fallbackStadiums.find((item) => item.id === stadiumId) ?? fallbackStadiums[0];
    const humidity = stadium.weather_profile.includes("humid") ? 76 : 61;
    return {
      location: `${stadium.name}, ${stadium.city}`,
      for_date: forDate ?? new Date().toISOString().slice(0, 10),
      source: "frontend-fallback",
      temperature_c: stadium.pitch_type.includes("spin") ? 31.2 : 29.4,
      humidity_pct: humidity,
      rain_probability_pct: stadium.weather_profile.includes("humid") ? 44 : 18,
      wind_speed_kph: stadium.city === "Bengaluru" ? 14 : 11,
      condition: stadium.weather_profile.includes("humid") ? "Partly cloudy" : "Clear",
      generated_at: now,
    };
  }
}

export async function fetchStrategyRecommendations(payload: StrategyRequest) {
  try {
    return await request<StrategyResponse>("/strategy/recommendations", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch {
    return buildFallbackStrategy(payload);
  }
}

function buildFallbackStrategy(payload: StrategyRequest): StrategyResponse {
  const homeTeam = fallbackTeams.find((team) => team.id === payload.home_team_id) ?? fallbackTeams[0];
  const awayTeam = fallbackTeams.find((team) => team.id === payload.away_team_id) ?? fallbackTeams[1];
  const stadium = fallbackStadiums.find((item) => item.id === payload.stadium_id) ?? fallbackStadiums[0];
  const battingFriendly = stadium.pitch_type.includes("batting") || stadium.pitch_type.includes("high");
  const battingProb = battingFriendly ? 0.68 : 0.49;
  const spinProb = stadium.pitch_type.includes("spin") ? 0.67 : 0.38;
  const paceProb = stadium.pitch_type.includes("spin") ? 0.39 : 0.63;
  const dewProb = stadium.weather_profile.includes("humid") ? 0.66 : 0.41;
  const tossProb = 0.56;
  const averageScore = payload.avg_first_innings_score ?? (battingFriendly ? 184 : 172);
  const projectedScore = Math.round(averageScore + (battingProb - 0.5) * 30 - (dewProb - 0.5) * 10);
  const pacePercentage = Math.round(Math.min(Math.max(44 + (paceProb - spinProb) * 50, 28), 72));
  const spinPercentage = 100 - pacePercentage;
  const recommendedInnings: StrategyResponse["recommended_innings"] = dewProb > 0.58 ? "bowl_first" : "bat_first";
  const weather: Weather = {
    location: `${stadium.name}, ${stadium.city}`,
    for_date: payload.target_date ?? new Date().toISOString().slice(0, 10),
    source: "frontend-fallback",
    temperature_c: payload.temperature ?? 29.6,
    humidity_pct: payload.humidity ?? (dewProb > 0.58 ? 76 : 61),
    rain_probability_pct: dewProb > 0.58 ? 42 : 18,
    wind_speed_kph: stadium.city === "Bengaluru" ? 14 : 10,
    condition: payload.weather_conditions ?? (dewProb > 0.58 ? "Partly cloudy" : "Clear"),
    generated_at: now,
  };

  return {
    confidence_score: 0.84,
    recommended_innings: recommendedInnings,
    toss_strategy:
      recommendedInnings === "bat_first"
        ? "Bat first and push scoreboard pressure before the pitch flattens further."
        : "Bowl first and lean into dew-assisted chasing conditions.",
    ideal_bowling_composition: {
      pace_percentage: pacePercentage,
      spin_percentage: spinPercentage,
      ideal_combination: `Open with ${pacePercentage}% pace overs, then transition to ${spinPercentage}% spin through the middle phase.`,
    },
    powerplay_strategy:
      recommendedInnings === "bat_first"
        ? "Target 50-plus in the powerplay with controlled boundary intent and keep one anchor through over six."
        : "Attack with hard lengths and one slip early, then squeeze with matchup spin at the end of the powerplay.",
    death_overs_strategy:
      dewProb > 0.58
        ? "Protect square boundaries, prefer yorkers and cross-seam pace, and reduce grip-dependent slower balls late."
        : "Hold one matchup bowler for overs 17-19 and bowl into the larger boundary with split field protection.",
    dew_handling_tactics:
      dewProb > 0.58
        ? "Prepare dry-ball routines, rotate towels constantly, and front-load spinners before the surface slickens."
        : "Dew looks manageable, so one attacking spinner can still stay in the death plan.",
    tactical_insights: [
      { title: "Innings decision", detail: recommendedInnings === "bat_first" ? "The venue profile supports scoreboard pressure." : "Humidity and dew tilt the game toward chasing.", category: "innings" },
      { title: "Bowling mix", detail: `Use ${pacePercentage}% pace and ${spinPercentage}% spin based on venue bias.`, category: "bowling" },
      { title: "Powerplay", detail: recommendedInnings === "bat_first" ? "Keep an intent-over-anchor split through the first six overs." : "Take pace on hard lengths and defend the cut shot early.", category: "powerplay" },
      { title: "Death overs", detail: dewProb > 0.58 ? "Expect a wet ball and protect the yorker execution lane." : "Hold one over of spin in reserve if the grip stays stable.", category: "death" },
      { title: "Dew plan", detail: dewProb > 0.58 ? "Dew is a material factor in the second innings." : "Dew should not force a full tactical reset.", category: "dew" },
      { title: "Venue context", detail: `${stadium.name} projects a baseline around ${averageScore}.`, category: "venue" },
    ],
    risk_analysis: [
      { title: "Dew volatility", severity: dewProb > 0.58 ? "high" : "medium", detail: "The late innings may become easier for batters if the outfield gets slick.", mitigation: "Save skid bowlers and rehearse wet-ball fielding rotations." },
      { title: "Toss dependency", severity: "medium", detail: "The optimal innings call still leans on toss conditions.", mitigation: "Prepare mirrored plans before the toss so the side can switch instantly." },
      { title: "Venue tempo", severity: battingFriendly ? "medium" : "low", detail: "This venue can punish conservative middle overs.", mitigation: "Identify the overs where the accelerator pair must attack." },
      { title: "Form compression", severity: Math.abs(homeTeam.form_index - awayTeam.form_index) < 6 ? "medium" : "low", detail: "The matchup remains live because the form indices are close.", mitigation: "Use matchup specialists earlier instead of banking everything for the finish." },
    ],
    recommendation_cards: [
      {
        title: "Toss Recommendation",
        headline: recommendedInnings === "bat_first" ? "Bat first" : "Bowl first",
        recommendation: recommendedInnings === "bat_first" ? "Bank a par-plus score before the ball softens." : "Chasing conditions improve once dew sets in.",
        emphasis: recommendedInnings === "bat_first" ? "positive" : "warning",
        confidence: 0.84,
        metrics: [
          { label: "Projected score", value: `${projectedScore}` },
          { label: "Dew probability", value: `${Math.round(dewProb * 100)}%` },
        ],
      },
      {
        title: "Bowling Composition",
        headline: `${pacePercentage}% pace / ${spinPercentage}% spin`,
        recommendation: `Shape the attack around ${stadium.pitch_type} conditions and preserve matchup flexibility through overs 7-15.`,
        emphasis: "info",
        confidence: Math.max(paceProb, spinProb),
        metrics: [
          { label: "Pace bias", value: `${Math.round(paceProb * 100)}%` },
          { label: "Spin bias", value: `${Math.round(spinProb * 100)}%` },
        ],
      },
      {
        title: "Powerplay Strategy",
        headline: "Front-load leverage",
        recommendation: recommendedInnings === "bat_first" ? "Use the short side selectively and avoid exposing two new batters together." : "Stack hard lengths and one catching position for the first two overs.",
        emphasis: "neutral",
        confidence: 0.76,
        metrics: [
          { label: "Boundary size", value: `${payload.boundary_dimension ?? stadium.boundary_size_m}m` },
          { label: "Pitch hardness", value: `${payload.pitch_hardness ?? 7.4}/10` },
        ],
      },
      {
        title: "Death Overs Tactics",
        headline: dewProb > 0.58 ? "Wet-ball execution" : "Hold your best finisher",
        recommendation: dewProb > 0.58 ? "Keep the leg side protected and reduce grip-dependent variations." : "Attack the stumps and bowl to the larger side of the ground.",
        emphasis: dewProb > 0.58 ? "warning" : "neutral",
        confidence: 0.73,
        metrics: [
          { label: "Humidity", value: `${weather.humidity_pct.toFixed(0)}%` },
          { label: "Toss leverage", value: `${Math.round(tossProb * 100)}%` },
        ],
      },
    ],
    explainability: [
      { factor: "Pitch behavior", impact: battingFriendly ? "positive" : "neutral", evidence: battingFriendly ? "This venue profile typically rewards clean hitting and true bounce." : "Surface profile looks more balanced with slower-ball value.", influence_score: battingProb },
      { factor: "Weather and dew", impact: dewProb > 0.58 ? "negative" : "neutral", evidence: `Humidity projects at ${weather.humidity_pct.toFixed(0)}% with dew pressure late.`, influence_score: dewProb },
      { factor: "Team strength delta", impact: homeTeam.form_index >= awayTeam.form_index ? "positive" : "negative", evidence: `Form spread is ${homeTeam.form_index.toFixed(1)} vs ${awayTeam.form_index.toFixed(1)}.`, influence_score: Math.abs(homeTeam.form_index - awayTeam.form_index) / 100 },
      { factor: "Historical venue baseline", impact: averageScore >= 178 ? "positive" : "neutral", evidence: `The venue baseline sits near ${averageScore}, which shapes innings planning.`, influence_score: Math.min(averageScore / 240, 1) },
    ],
    home_team: {
      id: homeTeam.id,
      name: homeTeam.name,
      short_name: homeTeam.short_name,
      ranking: homeTeam.ranking,
      form_index: homeTeam.form_index,
      venue_history_note: `${homeTeam.short_name} enters with form index ${homeTeam.form_index.toFixed(1)} and venue-aware tactics.`,
    },
    away_team: {
      id: awayTeam.id,
      name: awayTeam.name,
      short_name: awayTeam.short_name,
      ranking: awayTeam.ranking,
      form_index: awayTeam.form_index,
      venue_history_note: `${awayTeam.short_name} remains within striking distance on form and matchup flexibility.`,
    },
    venue: {
      stadium_id: stadium.id,
      stadium_name: stadium.name,
      city: stadium.city,
      historical_average_score: averageScore,
      batting_first_bias: recommendedInnings === "bat_first" ? 0.62 : 0.46,
      pace_bias: pacePercentage / 100,
      spin_bias: spinPercentage / 100,
    },
    weather,
    pitch_prediction: {
      dominant_traits: battingFriendly ? ["batting friendly", "pace friendly"] : ["balanced surface", "spin friendly"],
      factors: {
        batting_friendly: { prediction: battingFriendly ? 1 : 0, probability: battingProb, label: battingFriendly ? "favorable" : "neutral" },
        spin_friendly: { prediction: spinProb > 0.5 ? 1 : 0, probability: spinProb, label: spinProb > 0.5 ? "favorable" : "neutral" },
        pace_friendly: { prediction: paceProb > 0.5 ? 1 : 0, probability: paceProb, label: paceProb > 0.5 ? "favorable" : "neutral" },
        dew_impact: { prediction: dewProb > 0.5 ? 1 : 0, probability: dewProb, label: dewProb > 0.5 ? "favorable" : "neutral" },
        toss_advantage: { prediction: tossProb > 0.5 ? 1 : 0, probability: tossProb, label: "favorable" },
      },
      surface_summary: battingFriendly ? "Projected pitch behavior leans toward a batting-friendly surface with true pace." : "Projected pitch behavior leans toward a balanced surface with extra spin utility.",
    },
    score_prediction: {
      projected_score: projectedScore,
      par_score_range: [projectedScore - 12, projectedScore + 12],
      confidence: 0.79,
      explanation: `Fallback engine estimated from venue scoring ${averageScore}, dew ${Math.round(dewProb * 100)}%, and venue pitch bias.`,
    },
  };
}
