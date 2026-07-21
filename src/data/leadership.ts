export interface LeadershipEvent {
  id?: number;
  role: string;
  organization: string;
  period: string;
  description: string;
  details: string[];
}

export const initialEvents: LeadershipEvent[] = [
  {
    "id": 1,
    "role": "Events Head",
    "organization": "VVITU NSS (National Service Scheme)",
    "period": "2024 - Present",
    "description": "Leading service campaigns, blood donation drives, and community outreach operations.",
    "details": [
      "Coordinated with village authorities for rural camp setups and development programs.",
      "Spearheaded awareness drives involving 100+ volunteers for social causes.",
      "Managed event log records and operational budgets for annual campaigns."
    ]
  },
  {
    "id": 2,
    "role": "Member & Events Coordinator",
    "organization": "VVITU NSS Team",
    "period": "2023 - 2024",
    "description": "Organizing logistics, volunteering schedules, and camp operations for campus activities.",
    "details": [
      "Planned schedules and campus cleanliness drives.",
      "Structured registration workflows and database management for event attendees.",
      "Maintained cross-departmental coordination to ensure successful event turnouts."
    ]
  },
  {
    "id": 3,
    "role": "Designer & Editor",
    "organization": "Anime Club",
    "period": "2023 - Present",
    "description": "Creating digital assets, branding kits, and compiling promotional edits for student events.",
    "details": [
      "Designed visual assets and poster layouts for club meets and activities.",
      "Edited promotional videos and reels resulting in increased club membership.",
      "Curated thematic newsletters and social media story designs."
    ]
  }
];
