/* ──────────────  EDIT YOUR DETAILS HERE  ────────────── */
window.WEDDING = {
  // Look: "emerald" (emerald green + gold) or "silver" (white, silver, ice blue)
  theme: "emerald",

  // Music: put your own copy of the song at this path (MP3 or M4A).
  music: "assets/audio/song.mp3",
  musicStartAt: 0,              // seconds to skip at the start
  quietDuringVerses: false,     // true = music pauses while guests read the Quran verses

  // Our Story video. If the file below exists it is played; otherwise the YouTube video is embedded.
  storyVideo: "assets/video/story.mp4",
  youtubeId: "8axXBBCOf7s",

  // Countdown target. No ceremony time was given, so this is midnight, Malaysia time (+08:00).
  // Example for 7 pm: "2027-03-20T19:00:00+08:00"
  dateTime: "2027-03-20T00:00:00+08:00",

  // Fill these in once the venue is confirmed.
  venueName: "",        // e.g. "The Glasshouse"
  venueAddress: "",     // e.g. "Jalan Example, 50000 Kuala Lumpur"
  mapsUrl: ""           // Google Maps share link, starting with https://
};
