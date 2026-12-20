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
  ["Notes on the Fretboard", "Natural notes, frets and finger numbers"],
  ["Your First Chords: Em and Am", "Easy two- and three-finger chord shapes"],
  ["C, G and D Chords", "Essential open chords and clean changes"],
  ["Strumming Basics", "Down-strums, counting and steady rhythm"],
  ["Chord Changes Without Stopping", "Em–Am–C–G practice loops"],
  ["A, E and Dm Chords", "More open chords for popular songs"],
  ["Down-Up Strumming Patterns", "Common beginner patterns with a metronome"],
  ["Reading Chord Diagrams and Tabs", "Diagrams, tablature and note labels"],
  ["First Song Practice", "Playing a full song with open chords"],
  ["Finger Exercises and Speed", "Chromatic exercises and finger independence"],
  ["The Major Scale in Open Position", "C major scale notes and practice"],
  ["Minor Chords and Sad Songs", "Am, Dm, Em progressions"],
  ["Capo, Tuning and Care", "Using a capo, tuning by ear and app"],
  ["Beginner Review and Performance", "All beginner chords, notes and rhythms together"],
];
const intermediate: Array<[string, string]> = [
  ["Barre Chords: F and Bm", "Barre technique without buzzing"],
  ["Power Chords", "Root-fifth shapes across the neck"],
  ["Pentatonic Scale Box 1", "Am pentatonic pattern and phrasing"],
  ["Pentatonic Across the Neck", "Connecting scale positions"],
  ["Blues Basics", "12-bar blues and shuffle rhythm"],
  ["Blues Licks and Bends", "String bends, vibrato and call-and-response"],
  ["Fingerpicking Patterns", "Thumb and fingers, Travis-style basics"],
  ["Fingerstyle Song Practice", "Chords with melody notes"],
  ["Hammer-Ons, Pull-Offs and Slides", "Legato techniques with correct notes"],
  ["Major and Minor Barre Shapes", "E-shape and A-shape barre chords"],
  ["Chord Progressions in Every Key", "I–V–vi–IV and transposing with a capo"],
  ["Arpeggios and Broken Chords", "Picking chord notes one by one"],
  ["Rhythm Guitar: Muting and Accents", "Percussive strumming and dynamics"],
  ["Lead Guitar Phrasing", "Target notes, space and expression"],
  ["Final Full-Song Performance", "Complete intermediate song, start to finish"],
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

export const MEMBERSHIP_PRICE_INR = 200;
export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919394906834";
