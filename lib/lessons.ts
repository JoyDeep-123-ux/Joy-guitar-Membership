export type LessonSeed = {
  id: number;
  slug: string;
  title: string;
  level: "Beginner" | "Intermediate";
  topic: string;
  description: string;
  videoPath: string;
};

const beginner: Array<[string, string]> = [
  ["Meet Your Guitar and the Open Strings", "Parts of the guitar, holding the pick, strings E A D G B e"],
  ["Tuning & Picking Cleanly", "Natural notes, frets and finger numbers"],
  ["All Twelve Notes", "Easy two- and three-finger chord shapes"],
  ["Notes on the Low E & A Strings", "Essential open chords and clean changes"],
  ["First Chords: Em & Am", "Down-strums, counting and steady rhythm"],
  ["C and G Chords", "Em–Am–C–G practice loops"],
  ["The D Chord & Smooth Changes", "More open chords for popular songs"],
  ["Strumming Foundations", "Common beginner patterns with a metronome"],
  ["Your First Song Progression", "Diagrams, tablature and note labels"],
  ["Finger Exercises 1-2-3-4", "Playing a full song with open chords"],
  ["Notes on the D & G Strings", "Chromatic exercises and finger independence"],
  ["A, E & Dm Chords", "C major scale notes and practice"],
  ["Chord-Change Speed", "Am, Dm, Em progressions"],
  ["Strumming Patterns & Dynamics", "Using a capo, tuning by ear and app"],
  ["Fingerpicking Basics", "All beginner chords, notes and rhythms together"],
];
const intermediate: Array<[string, string]> = [
  ["The F Barre Chord", "Barre technique without buzzing"],
  ["Barre Chords Bm & F#m", "Root-fifth shapes across the neck"],
  ["Power Chords", "Am pentatonic pattern and phrasing"],
  ["The G Major Scale", "Connecting scale positions"],
  ["Am Pentatonic Scale, Box 1", "12-bar blues and shuffle rhythm"],
  ["Pentatonic Phrasing & Bends", "String bends, vibrato and call-and-response"],
  ["12-Bar Blues", "Thumb and fingers, Travis-style basics"],
  ["Fingerpicking Patterns", "Chords with melody notes"],
  ["Capo & Transposing Songs", "Legato techniques with correct notes"],
  ["Hammer-Ons, Pull-Offs & Slides", "E-shape and A-shape barre chords"],
  ["Chord Embellishments", "I–V–vi–IV and transposing with a capo"],
  ["Syncopation & Muting", "Picking chord notes one by one"],
  ["Reading Tab & Lead Lines", "Percussive strumming and dynamics"],
  ["Song Workshop", "Target notes, space and expression"],
  ["Play Your First Full Song", "Complete intermediate song, start to finish"],
];

export const LESSONS: LessonSeed[] = [...beginner, ...intermediate].map(
  ([title, topic], index) => {
    const id = index + 1;
    const slug = `lesson-${String(id).padStart(2, "0")}`;
    return {
      id,
      slug,
      title,
      level: id <= 15 ? "Beginner" : "Intermediate",
      topic,
      description: `${topic}. Hindi voiceover with an arrow pointing to each part taught. 10 minutes.`,
      videoPath: `${slug}.mp4`,
    };
  },
);

export const MEMBERSHIP_PRICE_INR = 199;
export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919394906834";
