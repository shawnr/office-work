// Real 20th century film, photographs and recordings from archive.org.
// Questions are written by someone who has never met a person.

import type { Broadcast } from "./broadcast";

const SOURCES = {
  duck: {
    source: "https://archive.org/details/DuckandC1951",
    title: "Duck and Cover",
    year: 1951,
    rights: "Made for the US Federal Civil Defense Administration. Archive.org item is marked public domain.",
  },
  trip: {
    source: "https://archive.org/details/TripDown1905",
    title: "A Trip Down Market Street Before the Fire",
    year: 1906,
    rights: "Published in 1906, so its US copyright has expired.",
  },
  tv: {
    source: "https://archive.org/details/Televisi1961",
    title: "Television Remote Control (Tuner)",
    year: 1961,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  lucky: {
    source: "https://archive.org/details/LuckyStr1948_2",
    title: "Lucky Strike Cigarette Commercial: Square Dance",
    year: 1948,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  eat: {
    source: "https://archive.org/details/GoodEati1951",
    title: "Good Eating Habits",
    year: 1951,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  spring: {
    source: "https://archive.org/details/CaseofSp1940",
    title: "A Case of Spring Fever",
    year: 1940,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  park: {
    source: "https://archive.org/details/ParkCons1938",
    title: "Park Conscious",
    year: 1938,
    rights: "Distributed by the US Department of the Interior. Archive.org item is marked public domain by the Prelinger Archives.",
  },
  story: {
    source: "https://archive.org/details/StoryofT1956",
    title: "The Story of Television",
    year: 1956,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  fdr: {
    source: "https://archive.org/details/FDR_Declares_War_19411208",
    title: "President Franklin D. Roosevelt Declares War on Japan",
    year: 1941,
    rights: "US government work. Archive.org item is marked public domain.",
  },
  ham: {
    source: "https://archive.org/details/GPN-2000-001002",
    title: "Ham",
    year: 1961,
    rights: "NASA image, a US government work.",
  },
  boot: {
    source: "https://archive.org/details/SPD-SLRSY-1794",
    title: "Apollo 11 Bootprint",
    year: 1969,
    rights: "NASA image, a US government work.",
  },
  sat: {
    source: "https://archive.org/details/GPN-2000-001115",
    title: "Apollo 15 Saturn V Launch",
    year: 1971,
    rights: "NASA image, a US government work.",
  },
  comp: {
    source: "https://archive.org/details/GPN-2000-001647",
    title: "Female Computer",
    year: 1964,
    rights: "NASA image, a US government work.",
  },
  ald: {
    source: "https://archive.org/details/AS11-40-5903",
    title: "Astronaut Edwin Aldrin walks near the Lunar Module",
    year: 1969,
    rights: "NASA image, a US government work. Archive.org item is marked public domain.",
  },
  bfast: {
    source: "https://archive.org/details/MSFC-6900561",
    title: "Apollo 11 Astronauts Review Lunar Charts During Breakfast",
    year: 1969,
    rights: "NASA image, a US government work.",
  },
  sneeze: {
    source: "https://archive.org/details/fred-otts-sneeze",
    title: "Fred Ott's Sneeze",
    year: 1894,
    rights: "Published in 1894, so its US copyright has expired.",
  },
  boxing: {
    source: "https://archive.org/details/the-boxing-cats-prof.-weltons-1894",
    title: "The Boxing Cats (Prof. Welton's)",
    year: 1894,
    rights: "Published in 1894, so its US copyright has expired.",
  },
  sandow: {
    source: "https://archive.org/details/sandow-the-modern-hercules",
    title: "Sandow, the Modern Hercules",
    year: 1894,
    rights: "Published in 1894, so its US copyright has expired.",
  },
  wings: {
    source: "https://archive.org/details/annabelle-butterfly-dance-1894",
    title: "Annabelle Butterfly Dance",
    year: 1894,
    rights: "Published in 1894, so its US copyright has expired.",
  },
  kiss: {
    source: "https://archive.org/details/Irwin-RiceKiss",
    title: "The Kiss",
    year: 1896,
    rights: "Published in 1896, so its US copyright has expired.",
  },
  street: {
    source: "https://archive.org/details/What_Happened_1901",
    title: "What Happened on Twenty-Third Street, New York City",
    year: 1901,
    rights: "Published in 1901, so its US copyright has expired.",
  },
  skate: {
    source: "https://archive.org/details/CEP_00_002",
    title: "Skaters in Central Park",
    year: 1902,
    rights: "Published in 1902, so its US copyright has expired.",
  },
  cake: {
    source: "https://archive.org/details/LeCake-walkInfernal",
    title: "Le Cake-Walk Infernal",
    year: 1903,
    rights: "Published in 1903, so its US copyright has expired.",
  },
  nicotine: {
    source: "https://archive.org/details/princess_nicotine_1909",
    title: "Princess Nicotine",
    year: 1909,
    rights: "Published in 1909, so its US copyright has expired.",
  },
  fly: {
    source: "https://archive.org/details/Fleischer_The_Tantalizing_Fly_1919",
    title: "Out of the Inkwell: The Tantalizing Fly",
    year: 1919,
    rights: "Published in 1919, so its US copyright has expired.",
  },
  dial: {
    source: "https://archive.org/details/HowtoUse1927",
    title: "How to Use the Dial Phone",
    year: 1927,
    rights: "Published in 1927, so its US copyright has expired.",
  },
  eggs: {
    source: "https://archive.org/details/Petaluma1932",
    title: "Petaluma Chicken Promotional Film",
    year: 1932,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  cat: {
    source: "https://archive.org/details/PrivateL1947",
    title: "The Private Life of a Cat",
    year: 1947,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  march: {
    source: "https://archive.org/details/LuckyStr1948",
    title: "Lucky Strike Cigarette Commercial: Marching Cigarettes",
    year: 1948,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  hen: {
    source: "https://archive.org/details/Chickeno1948",
    title: "The Chicken of Tomorrow",
    year: 1948,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  leap: {
    source: "https://archive.org/details/WhyPlayL1949",
    title: "Why Play Leap Frog?",
    year: 1949,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  manners: {
    source: "https://archive.org/details/OfficeEt1950",
    title: "Office Etiquette",
    year: 1950,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  posture: {
    source: "https://archive.org/details/HealthYo1953",
    title: "Health: Your Posture",
    year: 1953,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  wife: {
    source: "https://archive.org/details/RelaxedW1957",
    title: "The Relaxed Wife",
    year: 1957,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  dream: {
    source: "https://archive.org/details/Designfo1956",
    title: "Design for Dreaming",
    year: 1956,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  g1: {
    source: "https://archive.org/details/mma_dumb_bells_from_the_gymnastic_exercises_series_n77_for_duke_brand_cigaret_421062",
    title: "Dumb Bells, a card from a packet of cigarettes",
    year: 1887,
    rights: "Published in 1887, so its US copyright has expired. The Metropolitan Museum of Art lists it as public domain.",
  },
  g2: {
    source: "https://archive.org/details/mma_slow_pull_up_from_the_gymnastic_exercises_series_n77_for_duke_brand_cigar_421048",
    title: "Slow Pull Up, a card from a packet of cigarettes",
    year: 1887,
    rights: "Published in 1887, so its US copyright has expired. The Metropolitan Museum of Art lists it as public domain.",
  },
  g3: {
    source: "https://archive.org/details/mma_backward_knee_swing_from_the_gymnastic_exercises_series_n77_for_duke_bran_421053",
    title: "Backward Knee Swing, a card from a packet of cigarettes",
    year: 1887,
    rights: "Published in 1887, so its US copyright has expired. The Metropolitan Museum of Art lists it as public domain.",
  },
  g4: {
    source: "https://archive.org/details/mma_indian_clubs_from_the_gymnastic_exercises_series_n77_for_duke_brand_cigar_421055",
    title: "Indian Clubs, a card from a packet of cigarettes",
    year: 1887,
    rights: "Published in 1887, so its US copyright has expired. The Metropolitan Museum of Art lists it as public domain.",
  },
  g6: {
    source: "https://archive.org/details/mma_fencing_from_the_gymnastic_exercises_series_n77_for_duke_brand_cigarettes_421065",
    title: "Fencing, a card from a packet of cigarettes",
    year: 1887,
    rights: "Published in 1887, so its US copyright has expired. The Metropolitan Museum of Art lists it as public domain.",
  },
  fl: {
    source: "https://archive.org/details/mma_african_flamingo_from_the_birds_of_the_tropics_series_n5_for_allen__gint_406840",
    title: "African Flamingo, a card from a packet of cigarettes",
    year: 1889,
    rights: "Published in 1889, so its US copyright has expired.",
  },
  map: {
    source: "https://archive.org/details/dr_united-states-weather-map-january-25-1901-published-by-authority-of-th-9734026",
    title: "United States Weather Map, January 25, 1901",
    year: 1901,
    rights: "Published in 1901, so its US copyright has expired. It is also a work of the US government.",
  },
  p78: {
    source: "https://archive.org/details/C-1945-9678",
    title: "NACA safety poster: Careful, This Can Be You",
    year: 1945,
    rights: "Made by NACA, now NASA. Archive.org item is marked public domain.",
  },
  p79: {
    source: "https://archive.org/details/C-1945-9679",
    title: "NACA safety poster: Danger, Keep Out",
    year: 1945,
    rights: "Made by NACA, now NASA. Archive.org item is marked public domain.",
  },
  sam: {
    source: "https://archive.org/details/GPN-2002-000042",
    title: "Sam the Monkey After His Ride in the Little Joe 2 Spacecraft",
    year: 1959,
    rights: "NASA photograph. Works of the US government have no copyright.",
  },
  baker: {
    source: "https://archive.org/details/MSFC-5909731",
    title: "Monkey Baker with a Model Jupiter Vehicle",
    year: 1959,
    rights: "NASA photograph. Works of the US government have no copyright.",
  },
  laugh: {
    source: "https://archive.org/details/JohnsonsLaughingSong1898",
    title: "George W. Johnson: Laughing Song",
    year: 1898,
    rights: "Recorded in 1898. US recordings from before 1926 are public domain.",
  },
  yodel: {
    source: "https://archive.org/details/EDIS-SRP-0194-14",
    title: "Jere Sanford's Yodeling and Whistling Specialty",
    year: 1910,
    rights: "Recorded in 1910. US recordings from before 1926 are public domain.",
  },
  whistle: {
    source: "https://archive.org/details/toutpasse1911",
    title: "Tout Passe Waltz (Whistling Solo)",
    year: 1911,
    rights: "Recorded in 1911. US recordings from before 1926 are public domain.",
  },
  birds: {
    source: "https://archive.org/details/charles_gorst_birds",
    title: "Charles Gorst: Bird Imitations",
    year: 1915,
    rights: "Recorded in 1915. US recordings from before 1926 are public domain.",
  },
  okeh: {
    source: "https://archive.org/details/78_the-okeh-laughing-record_gbia0046783a",
    title: "The Okeh Laughing Record",
    year: 1922,
    rights: "Recorded in 1922. US recordings from before 1926 are public domain.",
  },
  code: {
    source: "https://archive.org/details/U.S._Armed_Forces_Institute_Basic_Radio_Code_ca1942",
    title: "US Armed Forces Institute: Basic Radio Code",
    year: 1942,
    rights: "Made by the US War Department. Works of the US government have no copyright.",
  },
  love: {
    source: "https://archive.org/details/HowDoYou1950",
    title: "How Do You Know It's Love?",
    year: 1950,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  snack: {
    source: "https://archive.org/details/lets_make_a_sandwich",
    title: "Let's Make a Sandwich",
    year: 1950,
    rights: "Archive.org item is marked public domain by A/V Geeks.",
  },
  table: {
    source: "https://archive.org/details/GoodTabl1951",
    title: "Good Table Manners",
    year: 1951,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  desk: {
    source: "https://archive.org/details/promotion_bypass",
    title: "Promotion Bypass",
    year: 1958,
    rights: "Archive.org item is marked public domain by A/V Geeks.",
  },
  bike: {
    source: "https://archive.org/details/bicycle_clown",
    title: "Bicycle Clown",
    year: 1958,
    rights: "Archive.org item is marked public domain by A/V Geeks.",
  },
  bounce: {
    source: "https://archive.org/details/BigBounc1960",
    title: "The Big Bounce",
    year: 1960,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  fat: {
    source: "https://archive.org/details/OneGotFa1963",
    title: "One Got Fat: Bicycle Safety",
    year: 1963,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  mood: {
    source: "https://archive.org/details/match_your_mood",
    title: "Match Your Mood",
    year: 1968,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  phone: {
    source: "https://archive.org/details/Televisi1970",
    title: "Television Commercials: Telephone",
    year: 1970,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  sharp: {
    source: "https://archive.org/details/sharp_calculator_2",
    title: "Sharp ELSI-8 Calculator Commercial",
    year: 1971,
    rights: "Archive.org item is marked public domain by the Prelinger Archives. Dated 1970s.",
  },
  army: {
    source: "https://archive.org/details/gov.dod.dimoc.30294",
    title: "The US Army in Space and Under the Sea",
    year: 1971,
    rights: "Archive.org item is marked public domain. Works of the US government have no copyright.",
  },
  steps: {
    source: "https://archive.org/details/gov.archives.arc.1162395",
    title: "Small Steps, Giant Strides",
    year: 1973,
    rights: "Archive.org item is marked public domain. Works of the US government have no copyright.",
  },
  teeth: {
    source: "https://archive.org/details/munchers",
    title: "The Munchers: A Fable",
    year: 1973,
    rights: "Archive.org item is marked public domain by A/V Geeks.",
  },
  danger: {
    source: "https://archive.org/details/ShakeHan1970",
    title: "Shake Hands With Danger",
    year: 1975,
    rights: "Archive.org item is marked public domain by the Prelinger Archives. Dated 1970s.",
  },
  sac: {
    source: "https://archive.org/details/gov.dod.dimoc.51341",
    title: "SAC: The Global Shield",
    year: 1980,
    rights: "Archive.org item is marked public domain. Works of the US government have no copyright.",
  },
  back: {
    source: "https://archive.org/details/gov.wa.lni.v0146",
    title: "Back Your Back: Back and Muscle Injury Prevention",
    year: 1992,
    rights: "Made by the Washington State Department of Labor and Industries. Archive.org item is marked CC0.",
  },
  fema: {
    source: "https://archive.org/details/gov.dhs.fema.usfa.e202",
    title: "Safety in the After Disaster Environment",
    year: 2006,
    rights: "Archive.org item is marked public domain. Works of the US government have no copyright.",
  },
  storm: {
    source: "https://archive.org/details/gov.epa.841-c-06-001",
    title: "After the Storm",
    year: 2006,
    rights: "Made for the US Environmental Protection Agency. Archive.org item is marked CC0.",
  },
  iss: {
    source: "https://archive.org/details/OurWorldSleepingOnBoardTheInternationalSpaceStation",
    title: "Our World: Sleeping on Board the International Space Station",
    year: 2010,
    rights: "NASA video. Works of the US government have no copyright.",
  },
  hamC: {
    source: "https://archive.org/details/SPD-SLRSY-683",
    title: "Welcome Home, Ham",
    year: 1961,
    rights: "NASA photograph. Works of the US government have no copyright.",
  },
  bath: {
    source: "https://archive.org/details/sl3-108-1295",
    title: "Astronaut Jack Lousma taking hot bath",
    year: 1973,
    rights: "NASA photograph. Works of the US government have no copyright.",
  },
  suit: {
    source: "https://archive.org/details/467808main_ax_5_astronaut",
    title: "AX-5 Astronaut Suit",
    year: 1988,
    rights: "NASA photograph. Works of the US government have no copyright.",
  },
  tunnel: {
    source: "https://archive.org/details/GPN-2003-00065",
    title: "JPL's Hypersonic Wind Tunnel",
    year: 1959,
    rights: "NASA photograph. Works of the US government have no copyright.",
  },
  orch: {
    source: "https://archive.org/details/LhommeOrchestre",
    title: "L'homme orchestre (The One-Man Band)",
    year: 1900,
    rights: "Published in 1900, so its US copyright has expired.",
  },
  monster: {
    source: "https://archive.org/details/LeMonstre",
    title: "Le Monstre (The Monster)",
    year: 1903,
    rights: "Published in 1903, so its US copyright has expired.",
  },
  pot: {
    source: "https://archive.org/details/LeChaudronInfernal",
    title: "Le Chaudron Infernal (The Infernal Boiling Pot)",
    year: 1903,
    rights: "Published in 1903, so its US copyright has expired.",
  },
  mesmer: {
    source: "https://archive.org/details/A_Mesmerian_Experiment",
    title: "A Mesmerian Experiment",
    year: 1905,
    rights: "Published in 1905, so its US copyright has expired.",
  },
  hotel: {
    source: "https://archive.org/details/ElHotelElectrico",
    title: "El Hotel Electrico (The Electric Hotel)",
    year: 1908,
    rights: "Published in 1908, so its US copyright has expired.",
  },
  gertie: {
    source: "https://archive.org/details/Gertie",
    title: "Gertie the Dinosaur",
    year: 1914,
    rights: "Published in 1914, so its US copyright has expired.",
  },
  roll: {
    source: "https://archive.org/details/LeaveItt1940",
    title: "Leave It to Roll-Oh",
    year: 1940,
    rights: "Archive.org item is marked public domain by the Prelinger Archives.",
  },
  snafu: {
    source: "https://archive.org/details/booby_traps",
    title: "Private Snafu: Booby Traps",
    year: 1944,
    rights: "Made by the US Army. Works of the US government have no copyright.",
  },
  felix: {
    source: "https://archive.org/details/felix-the-cat-1919",
    title: "Felix the Cat: Non-Stop Fright",
    year: 1927,
    rights: "Published in 1927, so its US copyright has expired.",
  },
  farm: {
    source: "https://archive.org/details/rural_civil_defense_tv_spots_1965",
    title: "Rural Civil Defense TV Spots",
    year: 1965,
    rights: "Made by the US Office of Civil Defense. Works of the US government have no copyright.",
  },
  toys: {
    source: "https://archive.org/details/physics_of_toys_in_space",
    title: "Physics of Toys in Space",
    year: 1993,
    rights: "Made by NASA. Works of the US government have no copyright.",
  },
};

export const broadcasts: Broadcast[] = [
  {
    id: "heavy", kind: "sent", file: "heavy.jpg", ...SOURCES.g1,
    questions: [
      {
        ask: "Why does it keep picking these up?", options: ["They are its young", "To become stronger", "It dropped them"],
        accepts: [0, 1, 2], finds: ["weights.young", "weights.strong", "weights.dropped"],
      },
      { ask: "Which of these can it put down?", options: ["1", "2", "3"], accepts: [1], marks: [[0.49, 0.12], [0.62, 0.24], [0.51, 0.86]] },
    ],
  },
  {
    id: "leaning", kind: "sent", file: "leaning.jpg", ...SOURCES.g2,
    questions: [
      { ask: "What is holding this one up?", options: ["Its hair", "The table", "The writing"], accepts: [1, 2] },
      { ask: "What is it looking at so carefully?", options: ["A meal", "A friend", "Nothing"], accepts: [1, 2] },
    ],
  },
  {
    id: "inverted", kind: "sent", file: "inverted.jpg", ...SOURCES.g3,
    questions: [
      { ask: "Which end does it think with?", options: ["1", "2", "3"], accepts: [0, 2], marks: [[0.6, 0.1], [0.66, 0.46], [0.44, 0.83]] },
      { ask: "Was it stored this way?", options: ["No, it did this itself", "Yes", "Only overnight"], accepts: [0, 2] },
    ],
  },
  {
    id: "clubs", kind: "sent", file: "clubs.jpg", ...SOURCES.g4,
    questions: [
      { ask: "Who is it going to hit?", options: ["You", "Nobody", "The floor"], accepts: [1, 2] },
      { ask: "Is it angry?", options: ["Yes", "No, this is for health", "It is too soon to say"], accepts: [1, 2] },
    ],
  },
  {
    id: "fencing", kind: "sent", file: "fencing.jpg", ...SOURCES.g6,
    questions: [
      { ask: "Which of these goes over the face?", options: ["1", "2", "3"], accepts: [1], marks: [[0.47, 0.1], [0.7, 0.83], [0.44, 0.46]] },
      { ask: "Where is the other one it is fighting?", options: ["Under the floor", "Behind you", "It has not come"], accepts: [1, 2] },
    ],
  },
  {
    id: "pink", kind: "sent", file: "pink.jpg", ...SOURCES.fl,
    questions: [
      { ask: "How many legs is it using?", options: ["2", "1", "4"], accepts: [0] },
      { ask: "Which part goes in the water first?", options: ["1", "2", "3"], accepts: [0], marks: [[0.37, 0.16], [0.68, 0.45], [0.64, 0.68]] },
    ],
  },
  {
    id: "sneeze", kind: "moving", file: "sneeze.mp4", ...SOURCES.sneeze,
    questions: [
      { ask: "What left the face?", options: ["Air", "A smaller one", "Nothing"], accepts: [0, 1] },
      { ask: "What should the others say to this one now?", options: ["Nothing", "Thank you", "A blessing"], accepts: [1, 2] },
    ],
  },
  {
    id: "boxing", kind: "moving", file: "boxing.mp4", ...SOURCES.boxing,
    questions: [
      { ask: "Who put the gloves on these two?", options: ["They did", "The one behind", "The gloves grew"], accepts: [1, 2] },
      { ask: "Which one is in charge?", options: ["1", "2", "3"], accepts: [1, 2], marks: [[0.2, 0.2], [0.47, 0.52], [0.85, 0.55]] },
      { ask: "How many mittens are in use?", options: ["2", "4", "6"], accepts: [1] },
    ],
  },
  {
    id: "strong", kind: "moving", file: "strong.mp4", ...SOURCES.sandow,
    questions: [
      { ask: "What is stored in the arms?", options: ["Meat", "Water", "Eggs"], accepts: [0, 2] },
      { ask: "Which part is this one proud of?", options: ["The curtain", "The floor", "All of it"], accepts: [2] },
      { ask: "Which of these is for sitting?", options: ["1", "2", "3"], accepts: [2], marks: [[0.52, 0.12], [0.82, 0.33], [0.5, 0.86]] },
    ],
  },
  {
    id: "wings", kind: "moving", file: "wings.mp4", ...SOURCES.wings,
    questions: [
      { ask: "Are the wings attached?", options: ["Yes", "Only at night", "No, they are cloth"], accepts: [0, 2] },
      { ask: "What is it doing with all this cloth?", options: ["Drying it", "Dancing", "Hiding a friend"], accepts: [1, 2] },
    ],
  },
  {
    id: "mouths", kind: "moving", file: "mouths.mp4", ...SOURCES.kiss,
    questions: [
      {
        ask: "What are the two mouths exchanging?", options: ["Food", "Words, very close up", "Nothing we can find"],
        accepts: [0, 1, 2], finds: ["mouths.food", "mouths.words", "mouths.checked"],
      },
      { ask: "Does either one need help?", options: ["No, both agreed to it", "Yes, the left one", "Yes, the right one"], accepts: [0, 2] },
    ],
  },
  {
    id: "laughing", kind: "record", file: "laughing.mp3", ...SOURCES.laugh,
    transcript: "[A man sings about his own laugh, and then he laughs.]",
    questions: [
      {
        ask: "What is the matter with this one?", options: ["It hurts, and it likes that", "It is trying to start", "It is letting the air out"],
        accepts: [0, 1, 2], finds: ["laugh.pain", "laugh.starting", "laugh.emptying"],
      },
      { ask: "How should you respond to this sound?", options: ["Leave quickly", "Apologize", "Join in"], accepts: [1, 2] },
    ],
  },
  {
    id: "sixofme", kind: "moving", file: "sixofme.mp4", ...SOURCES.orch,
    questions: [
      { ask: "How are these related?", options: ["They are all the same one", "By marriage", "They met today"], accepts: [0, 1] },
      { ask: "Who do you thank after the music?", options: ["The chairs", "One of them. It will pass it on", "All of them, by name"], accepts: [1, 2] },
    ],
  },
  {
    id: "fanned", kind: "moving", file: "fanned.mp4", ...SOURCES.orch,
    questions: [
      { ask: "What is behind the fan?", options: ["A larger fan", "The rent", "Somebody was, a moment ago"], accepts: [0, 2] },
      { ask: "Is it warm in there?", options: ["The fan thinks so", "No", "It is snowing"], accepts: [0, 1] },
    ],
  },
  {
    id: "grate", kind: "moving", file: "grate.mp4", ...SOURCES.street,
    questions: [
      { ask: "Where is the wind coming from?", options: ["The sky", "The tall one", "The floor"], accepts: [1, 2] },
      { ask: "How does the one in the skirt feel about the wind?", options: ["Amused", "Hungry", "Asleep"], accepts: [0] },
    ],
  },
  {
    id: "patches", kind: "sent", file: "patches.jpg", ...SOURCES.map,
    questions: [
      { ask: "What is happening in the dark patches?", options: ["It is late there", "Somebody lives there", "It is wet there"], accepts: [1, 2] },
      { ask: "Is this a picture of a face?", options: ["Yes, a tired one", "No", "Yes, from the side"], accepts: [0, 1] },
    ],
  },
  {
    id: "sliding", kind: "moving", file: "sliding.mp4", ...SOURCES.skate,
    questions: [
      { ask: "They move without walking. Why?", options: ["They are being pulled", "The ground is ice", "They are on wheels"], accepts: [0, 1] },
      { ask: "Is this how they go to work?", options: ["No, they do this for nothing", "Yes", "It is the work"], accepts: [0, 2] },
    ],
  },
  {
    id: "legs", kind: "moving", file: "legs.mp4", ...SOURCES.cake,
    questions: [
      { ask: "The arms and legs have gone. Is this usual?", options: ["No", "Yes, at night", "Yes, after a meal"], accepts: [0, 2] },
      { ask: "Should somebody collect the pieces?", options: ["Yes, at once", "They are not ours", "No, they come back"], accepts: [0, 2] },
    ],
  },
  {
    id: "bony", kind: "moving", file: "bony.mp4", ...SOURCES.monster,
    questions: [
      { ask: "Does this one know it is supposed to be lying down?", options: ["It was told", "It does not care", "It is lying down"], accepts: [0, 1] },
      { ask: "What is it missing?", options: ["Everything soft", "A hat", "Its keys"], accepts: [0, 1] },
    ],
  },
  {
    id: "simmer", kind: "moving", file: "simmer.mp4", ...SOURCES.pot,
    questions: [
      { ask: "Was that one invited into the pot?", options: ["Yes", "It is the cook", "No, it was put there"], accepts: [1, 2] },
      { ask: "Is dinner ready?", options: ["We should leave", "Nearly", "It is lunch"], accepts: [0, 1] },
    ],
  },
  {
    id: "statues", kind: "moving", file: "statues.mp4", ...SOURCES.mesmer,
    questions: [
      { ask: "How long can they hold still?", options: ["A century", "Not very long", "They are furniture"], accepts: [0, 1] },
      { ask: "Which one moved?", options: ["You did", "None", "More than one"], accepts: [0, 2] },
    ],
  },
  {
    id: "hauling", kind: "moving", file: "hauling.mp4", ...SOURCES.trip,
    questions: [
      { ask: "Which one is pulling?", options: ["The seated one", "The four-legged one", "Neither"], accepts: [0, 1] },
      { ask: "Was the four-legged one asked?", options: ["No", "Yes, in writing", "It asked us"], accepts: [0, 2] },
    ],
  },
  {
    id: "newsboys", kind: "moving", file: "newsboys.mp4", ...SOURCES.trip,
    questions: [
      {
        ask: "What is on top of each of these?", options: ["A lid", "A small roof", "The rest of the head"],
        accepts: [0, 1, 2], finds: ["lids.lid", "lids.roof", "lids.brim"],
      },
      { ask: "Do they know they are being recorded?", options: ["Yes", "No", "They are asleep"], accepts: [0, 1] },
    ],
  },
  {
    id: "shoebrush", kind: "moving", file: "shoebrush.mp4", ...SOURCES.hotel,
    questions: [
      { ask: "Who is holding the brush?", options: ["Nobody. It works here", "The shoe", "A very small one"], accepts: [0, 2] },
      { ask: "Should the brush be thanked?", options: ["It has no feelings", "Yes, to be safe", "It is angry already"], accepts: [0, 1] },
    ],
  },
  {
    id: "combed", kind: "moving", file: "combed.mp4", ...SOURCES.hotel,
    questions: [
      { ask: "What has got into the hair?", options: ["A bird", "Rain", "A comb, with nobody on it"], accepts: [1, 2] },
      { ask: "Does this one mind?", options: ["It is used to being looked after", "Yes", "It is a picture"], accepts: [0, 1] },
    ],
  },
  {
    id: "lathered", kind: "moving", file: "lathered.mp4", ...SOURCES.hotel,
    questions: [
      { ask: "Something is touching this face. What should it do?", options: ["Bite", "Stay very still", "Run"], accepts: [1, 2] },
      { ask: "What will be gone afterward?", options: ["The nose", "The memory", "The hair on its chin"], accepts: [1, 2] },
    ],
  },
  {
    id: "selfwriting", kind: "moving", file: "selfwriting.mp4", ...SOURCES.hotel,
    questions: [
      { ask: "Who is writing this?", options: ["The pen", "Its mother", "You"], accepts: [0, 1] },
      { ask: "Is it private?", options: ["It is a menu", "Yes, and we are reading it", "No"], accepts: [1, 2] },
    ],
  },
  {
    id: "switches", kind: "moving", file: "switches.mp4", ...SOURCES.hotel,
    questions: [
      { ask: "What happens if it pulls the wrong one?", options: ["A bell", "It has done so before", "Everybody upstairs moves"], accepts: [1, 2] },
      { ask: "Which one is the light?", options: ["It does not remember either", "The big one", "There is no light"], accepts: [0, 1] },
    ],
  },
  {
    id: "rose", kind: "moving", file: "rose.mp4", ...SOURCES.nicotine,
    questions: [
      { ask: "What is growing in the flower?", options: ["Seeds", "A small one", "Another flower"], accepts: [1, 2] },
      { ask: "Is it polite to live in a flower?", options: ["Only if you are very small", "Yes, always", "Never"], accepts: [0, 2] },
    ],
  },
  {
    id: "rolling", kind: "moving", file: "rolling.mp4", ...SOURCES.nicotine,
    questions: [
      { ask: "Who is rolling these leaves?", options: ["A hand", "The wind", "Nobody"], accepts: [1, 2] },
      { ask: "What will these leaves be used for?", options: ["Bedding", "Smoke", "A letter"], accepts: [0, 1] },
    ],
  },
  {
    id: "smokebox", kind: "moving", file: "smokebox.mp4", ...SOURCES.nicotine,
    questions: [
      {
        ask: "Why would smoke come out of one of these?", options: ["It is warm in there", "It is on fire", "It has finished a thought"],
        accepts: [0, 1, 2], finds: ["smoke.warm", "smoke.burning", "smoke.thought"],
      },
      { ask: "Where is the smoke going?", options: ["Into the small one", "Around the small one", "Into the box"], accepts: [0, 1] },
      { ask: "Is this one enjoying the smoke?", options: ["It does not smoke", "It is asleep", "No"], accepts: [0, 2] },
    ],
  },
  {
    id: "yodel", kind: "record", file: "yodel.mp3", ...SOURCES.yodel,
    transcript: "[A man sings. His voice keeps breaking on purpose.]",
    questions: [
      { ask: "The voice keeps breaking. Should it be fixed?", options: ["No, it is meant to", "Yes, today", "It is too late"], accepts: [0, 2] },
      { ask: "Is somebody meant to answer?", options: ["No, but you may", "Yes, on the next hill", "It is a question for the cows"], accepts: [0, 2] },
    ],
  },
  {
    id: "whistled", kind: "record", file: "whistled.mp3", ...SOURCES.whistle,
    transcript: "[A tune with no words, made by blowing.]",
    questions: [
      { ask: "Which part of the body makes this tune?", options: ["The knees", "The lips", "The ears"], accepts: [1, 2] },
      { ask: "What are the words?", options: ["They are private", "They are about soup", "There are none"], accepts: [0, 2] },
    ],
  },
  {
    id: "bowing", kind: "moving", file: "bowing.mp4", ...SOURCES.gertie,
    questions: [
      { ask: "Is this one real?", options: ["Yes, but shy", "No, it is made of lines", "It is behind the paper"], accepts: [1, 2] },
      { ask: "What did somebody just ask it to do?", options: ["To leave", "To pay", "To bow"], accepts: [2] },
    ],
  },
  {
    id: "weeping", kind: "moving", file: "weeping.mp4", ...SOURCES.gertie,
    questions: [
      { ask: "Why is it crying?", options: ["Somebody was short with it", "It is hungry", "It is raining"], accepts: [0, 1] },
      { ask: "What would you give it?", options: ["A form", "A pumpkin", "A chair"], accepts: [1, 2] },
    ],
  },
  {
    id: "dancing", kind: "moving", file: "dancing.mp4", ...SOURCES.gertie,
    questions: [
      { ask: "How much does this one weigh?", options: ["As much as a chair", "Less when it is happy", "Nothing. It is drawn"], accepts: [1, 2] },
      { ask: "Can the ground take it?", options: ["So far", "No", "The ground left"], accepts: [0, 1] },
    ],
  },
  {
    id: "sleepy", kind: "moving", file: "sleepy.mp4", ...SOURCES.gertie,
    questions: [
      { ask: "What is it drinking?", options: ["The road", "The whole lake", "Soup"], accepts: [1] },
      { ask: "Did it leave any for the others?", options: ["Half", "A cup", "No"], accepts: [1, 2] },
    ],
  },
  {
    id: "birdcalls", kind: "record", file: "birdcalls.mp3", ...SOURCES.birds,
    transcript: "[A man pretends to be several birds.]",
    questions: [
      { ask: "How many birds are in this recording?", options: ["None", "6", "3"], accepts: [0, 1] },
      { ask: "Who is making these sounds?", options: ["A bird", "A man", "A man and a bird"], accepts: [1, 2] },
      { ask: "Which one is this meant to sound like?", options: ["The pink one", "The boxers", "The two faces"], accepts: [0], pictures: ["pink", "boxing", "mouths"] },
    ],
  },
  {
    id: "nose", kind: "moving", file: "nose.mp4", ...SOURCES.fly,
    questions: [
      { ask: "What does the small one want from the large one?", options: ["A place to stand", "An apology", "A meal"], accepts: [0, 1] },
      { ask: "Was the nose asked first?", options: ["No", "Yes", "It is not a nose"], accepts: [0, 2] },
    ],
  },
  {
    id: "inkwell", kind: "moving", file: "inkwell.mp4", ...SOURCES.fly,
    questions: [
      { ask: "Where did the drawn one go?", options: ["Home", "Under the paper", "Into the bottle"], accepts: [1, 2] },
      { ask: "Will it be dry when it comes out?", options: ["Yes", "No, it is mostly ink", "It is never coming out"], accepts: [1, 2] },
    ],
  },
  {
    id: "hysterics", kind: "record", file: "hysterics.mp3", ...SOURCES.okeh,
    transcript: "[A horn plays a slow, sad tune. Somebody starts to laugh and cannot stop.]",
    questions: [
      { ask: "What is wrong with the music?", options: ["It is too short", "It is hungry", "Somebody is laughing at it"], accepts: [1, 2] },
      { ask: "Can the laughing one stop?", options: ["No", "Yes", "It is paid to continue"], accepts: [0, 2] },
      { ask: "Which part makes this sound?", options: ["The map", "The dancer", "The two faces"], accepts: [2], pictures: ["patches", "legs", "mouths"] },
    ],
  },
  {
    id: "finger", kind: "moving", file: "finger.mp4", ...SOURCES.dial,
    questions: [
      { ask: "What is the finger doing to the wheel?", options: ["Feeding it", "Turning it", "Comforting it"], accepts: [1, 2] },
      { ask: "How many fingers does this job take?", options: ["6", "3", "1"], accepts: [2] },
    ],
  },
  {
    id: "listening", kind: "moving", file: "listening.mp4", ...SOURCES.dial,
    questions: [
      {
        ask: "Who is this one talking to?", options: ["Somebody inside the object", "The object", "Somebody far away"],
        accepts: [0, 1, 2], finds: ["voice.inside", "voice.object", "voice.far"],
      },
      { ask: "Why does it hold the object so close?", options: ["To hear", "To warm it", "To keep it from others"], accepts: [0, 2] },
    ],
  },
  {
    id: "prizemoney", kind: "moving", file: "prizemoney.mp4", ...SOURCES.felix,
    questions: [
      { ask: "What is this one doing with the numbers?", options: ["Eating them", "Working something out", "Selling them"], accepts: [1, 2] },
      { ask: "Is it the right kind of animal for this?", options: ["It is the only one who applied", "No", "Ask it again in winter"], accepts: [0, 2] },
    ],
  },
  {
    id: "cloudhorse", kind: "moving", file: "cloudhorse.mp4", ...SOURCES.felix,
    questions: [
      { ask: "What is the small one standing on?", options: ["A hill", "A letter", "Something large and soft that has not noticed"], accepts: [0, 2] },
      { ask: "Should the large one be told?", options: ["Yes, but not now", "It knows", "There is no small one"], accepts: [0, 1] },
    ],
  },
  {
    id: "openwide", kind: "moving", file: "openwide.mp4", ...SOURCES.felix,
    questions: [
      { ask: "What is the large one saying?", options: ["Goodbye", "Ah", "A number"], accepts: [1, 2] },
      { ask: "Who asked it to?", options: ["Nobody", "The small one", "The furniture"], accepts: [0, 1] },
    ],
  },
  {
    id: "stamping", kind: "moving", file: "stamping.mp4", ...SOURCES.eggs,
    questions: [
      { ask: "What is under the feet?", options: ["Eggs", "Snow", "Smaller ones"], accepts: [0, 1] },
      { ask: "Has everybody agreed to this?", options: ["Yes", "The eggs were not asked", "It is a vote"], accepts: [1, 2] },
    ],
  },
  {
    id: "hen", kind: "moving", file: "hen.mp4", ...SOURCES.eggs,
    questions: [
      { ask: "Is this one in charge of the others?", options: ["No, it is being held", "Yes", "It has resigned"], accepts: [0, 1] },
      { ask: "What does it want the camera to know?", options: ["Its age", "Its secret", "Nothing"], accepts: [1, 2] },
    ],
  },
  {
    id: "omelet", kind: "moving", file: "omelet.mp4", ...SOURCES.eggs,
    questions: [
      { ask: "What are they all stirring?", options: ["Laundry", "Paint", "Food"], accepts: [1, 2] },
      { ask: "How many of them will this feed?", options: ["More than one", "One", "None, it is for looking at"], accepts: [0, 2] },
    ],
  },
  {
    id: "dock", kind: "moving", file: "dock.mp4", ...SOURCES.park,
    questions: [
      {
        ask: "Why does the one on the left go into the water?", options: ["It lives there", "It was too dry", "To get away from the others"],
        accepts: [0, 1, 2], finds: ["water.home", "water.dry", "water.away"],
      },
      { ask: "Will this one be dry again?", options: ["No, it is wet now for good", "Yes, in time", "It was never dry"], accepts: [0, 1] },
    ],
  },
  {
    id: "boat", kind: "moving", file: "boat.mp4", ...SOURCES.park,
    questions: [
      { ask: "How many are in the vessel?", options: ["One", "Three", "Six"], accepts: [1] },
      { ask: "Is it rude to share a boat?", options: ["Yes", "It is a small table", "Not if you both face forward"], accepts: [1, 2] },
    ],
  },
  {
    id: "caller", kind: "moving", file: "caller.mp4", ...SOURCES.spring,
    questions: [
      { ask: "What did this one just put down?", options: ["A small animal", "Its lunch", "A device for talking"], accepts: [0, 2] },
      { ask: "Did the call go well?", options: ["It is hard to say from the back", "It is still ringing", "The object is dead"], accepts: [0, 1] },
    ],
  },
  {
    id: "stick", kind: "moving", file: "stick.mp4", ...SOURCES.spring,
    questions: [
      { ask: "What is the stick for?", options: ["Walking", "Hitting a ball", "Cooking"], accepts: [0, 1] },
    ],
  },
  {
    id: "flying", kind: "moving", file: "flying.mp4", ...SOURCES.spring,
    questions: [
      { ask: "What is holding this up?", options: ["The air", "A cable", "Nothing"], accepts: [0, 2] },
      { ask: "Does it flap?", options: ["Yes", "Only one side", "No"], accepts: [1, 2] },
    ],
  },
  {
    id: "steering", kind: "moving", file: "steering.mp4", ...SOURCES.spring,
    questions: [
      { ask: "Which one is steering?", options: ["The one on the left", "The ones in back", "The one on the right"], accepts: [0, 2] },
      { ask: "Where would you like to sit?", options: ["On top", "Not at the wheel", "Under it"], accepts: [0, 1] },
    ],
  },
  {
    id: "metalface", kind: "moving", file: "metalface.mp4", ...SOURCES.roll,
    questions: [
      { ask: "What is this one feeling?", options: ["The face does not change", "Joy", "It misses the kitchen"], accepts: [0, 2] },
      { ask: "Would you let it hold something you love?", options: ["It is already holding it", "Not the first day", "Yes"], accepts: [0, 1] },
    ],
  },
  {
    id: "greeter", kind: "moving", file: "greeter.mp4", ...SOURCES.roll,
    questions: [
      { ask: "Why is the visitor leaving so quickly?", options: ["It is late", "It is a race", "It met who lives here"], accepts: [0, 2] },
      { ask: "Was the large one rude?", options: ["No, it only opened the door", "Yes", "It apologized"], accepts: [0, 1] },
    ],
  },
  {
    id: "orders", kind: "moving", file: "orders.mp4", ...SOURCES.roll,
    questions: [
      { ask: "Which button would you like to be told?", options: ["Get hat", "I would rather be asked", "Scram"], accepts: [1, 2] },
      { ask: "What do the buttons do?", options: ["They play music", "They are candies", "They tell the large one what to do"], accepts: [1, 2] },
    ],
  },
  {
    id: "yesterday", kind: "sound", file: "yesterday.mp3", ...SOURCES.fdr,
    transcript: "“Yesterday, December 7th, 1941, a date which will live in infamy, the United States of America…”",
    questions: [
      { ask: "Which day does the voice describe?", options: ["The day before", "The same day", "The next day"], accepts: [0] },
      { ask: "How does the voice describe the date?", options: ["It was pleasant", "It will be remembered badly", "It has not happened"], accepts: [1] },
    ],
  },
  {
    id: "dots", kind: "code", file: "dots.mp3", ...SOURCES.code,
    beats: [8, 5, 8, 6, 8, 6, 8, 131, 8, 6, 8, 6, 8, 7, 8, 123, 9, 6, 8, 6, 7, 7, 8, 125, 8, 7, 7, 7, 9, 7, 8, 121, 8, 6, 8, 7, 9, 6, 8, 48],
    transcript: "[Tones and gaps. There are no words.]",
    questions: [
      { ask: "How many short sounds are in each group?", options: ["3", "4", "6"], accepts: [1] },
      { ask: "What is it trying to say?", options: ["The same thing again", "It is asleep", "Several different things"], accepts: [0, 2] },
    ],
  },
  {
    id: "dashes", kind: "code", file: "dashes.mp3", ...SOURCES.code,
    beats: [8, 5, 23, 4, 23, 5, 23, 126, 7, 6, 23, 4, 25, 4, 22, 116, 8, 6, 24, 4, 23, 4, 23, 68],
    transcript: "[Tones and gaps. There are no words.]",
    questions: [
      { ask: "How does each group begin?", options: ["With a long sound", "With a cough", "With a short sound"], accepts: [2] },
      { ask: "How many long sounds are in each group?", options: ["3", "1", "5"], accepts: [0] },
    ],
  },
  {
    id: "taps", kind: "code", file: "taps.mp3", ...SOURCES.code,
    beats: [7, 7, 8, 7, 24, 127, 8, 6, 8, 8, 23, 121, 7, 5, 9, 6, 24, 119, 8, 6, 8, 7, 24, 112, 7, 7, 8, 8, 23, 44],
    transcript: "[Tones and gaps. There are no words.]",
    questions: [
      { ask: "How does each group end?", options: ["With an apology", "With a long sound", "It does not end"], accepts: [1] },
      { ask: "Is this one in pain?", options: ["Yes", "Only at the end", "No, it is practicing"], accepts: [1, 2] },
    ],
  },
  {
    id: "hoofed", kind: "moving", file: "hoofed.mp4", ...SOURCES.snafu,
    questions: [
      { ask: "How many are in this picture?", options: ["2", "1", "6"], accepts: [0] },
      { ask: "Does the thirsty one know whose milk that is?", options: ["It asked", "It has not looked up", "It is its own"], accepts: [1, 2] },
    ],
  },
  {
    id: "chewing", kind: "moving", file: "chewing.mp4", ...SOURCES.snafu,
    questions: [
      { ask: "What does this face mean?", options: ["It agrees", "It is singing", "It knows something you do not"], accepts: [0, 2] },
      { ask: "Should you wait for it to finish?", options: ["It will not finish", "Yes", "It has finished"], accepts: [0, 1] },
    ],
  },
  {
    id: "haloed", kind: "moving", file: "haloed.mp4", ...SOURCES.snafu,
    questions: [
      { ask: "Where is this one now?", options: ["At lunch", "Up there, and it is sorry", "In bed"], accepts: [1] },
      { ask: "What did it touch?", options: ["Nothing", "A friend", "The wrong thing"], accepts: [1, 2] },
    ],
  },
  {
    id: "careful", kind: "sent", file: "careful.jpg", ...SOURCES.p78,
    questions: [
      { ask: "What does this page promise you?", options: ["This can be you", "This is not you", "This was a friend"], accepts: [0, 2] },
      { ask: "Which part should be on the inside?", options: ["1", "2", "3"], accepts: [1, 2], marks: [[0.38, 0.3], [0.62, 0.32], [0.51, 0.68]] },
    ],
  },
  {
    id: "keepout", kind: "sent", file: "keepout.jpg", ...SOURCES.p79,
    questions: [
      { ask: "Which part of it has seen the danger?", options: ["1", "2", "3"], accepts: [1], marks: [[0.35, 0.55], [0.51, 0.38], [0.7, 0.72]] },
      { ask: "What is it holding in with the hand?", options: ["Its food", "Its teeth", "A loud noise"], accepts: [1, 2] },
    ],
  },
  {
    id: "thinking", kind: "moving", file: "thinking.mp4", ...SOURCES.cat,
    questions: [
      { ask: "What is this one thinking about?", options: ["You", "It will not say", "Money"], accepts: [1, 2] },
      { ask: "Has it blinked for you?", options: ["It has six eyes", "It does not owe you that", "It has no eyes"], accepts: [1] },
    ],
  },
  {
    id: "kittens", kind: "moving", file: "kittens.mp4", ...SOURCES.cat,
    questions: [
      { ask: "Are these two fighting?", options: ["They are practicing", "Yes, to the end", "There is only one"], accepts: [0, 1] },
      { ask: "Who taught them to do this?", options: ["A school", "You", "Nobody"], accepts: [0, 2] },
    ],
  },
  {
    id: "boxed", kind: "moving", file: "boxed.mp4", ...SOURCES.cat,
    questions: [
      { ask: "Who put them in the box?", options: ["They were delivered", "Their mother", "They are for sale"], accepts: [0, 1] },
      { ask: "Is the box large enough?", options: ["For them, yes", "No, it is for shoes", "It is not a box"], accepts: [0, 1] },
    ],
  },
  {
    id: "upthere", kind: "moving", file: "upthere.mp4", ...SOURCES.cat,
    questions: [
      { ask: "How did this one get up there?", options: ["It was hung to dry", "It fell", "It climbed"], accepts: [0, 2] },
      { ask: "Can it get down again?", options: ["It lives there now", "Probably, but not with dignity", "It is not up"], accepts: [0, 1] },
    ],
  },
  {
    id: "window", kind: "moving", file: "window.mp4", ...SOURCES.cat,
    questions: [
      { ask: "What is this one waiting for?", options: ["Nothing in particular", "Its turn", "A document"], accepts: [0, 1] },
      { ask: "What would it do if the window opened?", options: ["Pay", "Close it", "It has not decided"], accepts: [1, 2] },
    ],
  },
  {
    id: "smokes", kind: "moving", file: "smokes.mp4", ...SOURCES.lucky,
    questions: [
      { ask: "Are these alive?", options: ["Yes", "Only the tall one", "No"], accepts: [0, 2] },
      { ask: "What are they doing?", options: ["Dancing", "Eating", "Resting"], accepts: [0, 2] },
    ],
  },
  {
    id: "marching", kind: "moving", file: "marching.mp4", ...SOURCES.march,
    questions: [
      { ask: "What happens to these after the march?", options: ["They go home", "They are burned", "They rest"], accepts: [1, 2] },
      { ask: "Who is leading them?", options: ["Nobody", "The tall one", "You"], accepts: [0, 1] },
    ],
  },
  {
    id: "chicks", kind: "moving", file: "chicks.mp4", ...SOURCES.hen,
    questions: [
      { ask: "Have these been introduced to each other?", options: ["Yes, by name", "They are all one", "There was no time"], accepts: [1, 2] },
      { ask: "Which of these did they come out of?", options: ["The typists", "The egg box", "The foot"], accepts: [1], pictures: ["typing", "stamping", "foot"] },
    ],
  },
  {
    id: "hatching", kind: "moving", file: "hatching.mp4", ...SOURCES.hen,
    questions: [
      { ask: "Who is coming out?", options: ["A new one", "Breakfast", "The owner"], accepts: [0, 1] },
      { ask: "Which one will it become?", options: ["The young ones", "The bird", "The marchers"], accepts: [1], pictures: ["kittens", "hen", "marching"] },
    ],
  },
  {
    id: "wet", kind: "moving", file: "wet.mp4", ...SOURCES.hen,
    questions: [
      { ask: "How long has this one been alive?", options: ["Many years", "A few minutes", "It has not begun"], accepts: [1, 2] },
      { ask: "Which one does it belong to?", options: ["The boxers", "The young ones", "The bird"], accepts: [2], pictures: ["boxing", "kittens", "hen"] },
    ],
  },
  {
    id: "queen", kind: "moving", file: "queen.mp4", ...SOURCES.hen,
    questions: [
      { ask: "Why is there metal on this head?", options: ["To hold it on", "For the rain", "It was chosen"], accepts: [0, 2] },
      { ask: "Which part can be taken off at night?", options: ["1", "2", "3"], accepts: [0], marks: [[0.3, 0.17], [0.45, 0.42], [0.2, 0.8]] },
    ],
  },
  {
    id: "award", kind: "moving", file: "award.mp4", ...SOURCES.hen,
    questions: [
      { ask: "Which one is being congratulated?", options: ["The bird", "The paper", "The building"], accepts: [0, 1] },
      { ask: "Which one won?", options: ["1", "2", "3"], accepts: [1], marks: [[0.22, 0.2], [0.24, 0.68], [0.72, 0.2]] },
    ],
  },
  {
    id: "chicken", kind: "sound", file: "chicken.mp3", ...SOURCES.hen,
    transcript: "“Make mine chicken. Chicken of Tomorrow, that is.”",
    questions: [
      { ask: "What does the voice want?", options: ["Tomorrow's chicken", "Yesterday's chicken", "To be a chicken"], accepts: [0, 2] },
      { ask: "Which one does the voice want?", options: ["The young ones", "The bird", "The finger"], accepts: [1], pictures: ["kittens", "hen", "finger"] },
    ],
  },
  {
    id: "painted", kind: "moving", file: "painted.mp4", ...SOURCES.leap,
    questions: [
      { ask: "Does this one mind being painted?", options: ["Yes", "It is not alive", "It asked for more"], accepts: [0, 1] },
      { ask: "Is the paint also not alive?", options: ["It is alive", "It is thinking about it", "Correct"], accepts: [1, 2] },
    ],
  },
  {
    id: "ticket", kind: "moving", file: "ticket.mp4", ...SOURCES.leap,
    questions: [
      { ask: "How many times will this one make the trip?", options: ["Every day", "It has no plans", "Once"], accepts: [0, 2] },
      { ask: "Which part of the trip is this?", options: ["The beginning", "The end", "The accident"], accepts: [0, 1] },
    ],
  },
  {
    id: "copies", kind: "moving", file: "copies.mp4", ...SOURCES.leap,
    questions: [
      { ask: "Are these all the same one?", options: ["No, but it is hard to say", "Yes", "They are related by marriage"], accepts: [0, 1] },
      { ask: "Which one would you like to be?", options: ["The left one", "There is no difference", "The right one"], accepts: [0, 1] },
    ],
  },
  {
    id: "typing", kind: "moving", file: "typing.mp4", ...SOURCES.manners,
    questions: [
      { ask: "What are they all making?", options: ["Music", "Letters", "Food"], accepts: [0, 1] },
      { ask: "May they talk to each other?", options: ["Constantly", "Only by letter", "Not while the machines are going"], accepts: [1, 2] },
    ],
  },
  {
    id: "lunch", kind: "moving", file: "lunch.mp4", ...SOURCES.manners,
    questions: [
      { ask: "Is this one permitted to eat here?", options: ["Yes", "Only the paper", "No"], accepts: [1, 2] },
      { ask: "Who will find the crumbs?", options: ["The next person to open this file", "The bird", "Nobody ever"], accepts: [0, 1] },
    ],
  },
  {
    id: "boss", kind: "moving", file: "boss.mp4", ...SOURCES.manners,
    questions: [
      { ask: "Is this your supervisor?", options: ["No", "Yes", "It has not said"], accepts: [0, 2] },
      { ask: "Should you look busy?", options: ["No", "Yes", "You are not here"], accepts: [1, 2] },
    ],
  },
  {
    id: "nameplate", kind: "moving", file: "nameplate.mp4", ...SOURCES.manners,
    questions: [
      { ask: "What is the small sign for?", options: ["Holding paper down", "Telling them apart", "It is a price"], accepts: [1, 2] },
      { ask: "What if two of them have the same name?", options: ["One must leave", "The sign gets longer", "They manage"], accepts: [1, 2] },
    ],
  },
  {
    id: "fan", kind: "moving", file: "fan.mp4", ...SOURCES.manners,
    questions: [
      { ask: "What is the machine giving this one?", options: ["Orders", "Food", "Air"], accepts: [0, 2] },
      { ask: "Has the paper been warned?", options: ["No", "Yes", "The paper asked for this"], accepts: [0, 2] },
    ],
  },
  {
    id: "attitude", kind: "sound", file: "attitude.mp3", ...SOURCES.manners,
    transcript: "“This is your first course in preparing for an office job. You're starting a new career. It can be fun, or it can be hard. It all depends on the way you look at things. Your attitude.”",
    questions: [
      { ask: "What decides whether the job is fun?", options: ["The pay", "The way you look at it", "The furniture"], accepts: [1] },
      { ask: "Is this voice speaking about you?", options: ["Yes", "No", "We cannot discuss it"], accepts: [0, 2] },
    ],
  },
  {
    id: "symptoms", kind: "sound", file: "symptoms.mp3", ...SOURCES.love,
    transcript: "“Several times, before I got so I could recognize the symptoms.” “Several times?” “And each time I thought I'd found my Prince Charming. Most people fall in love quite a few times in their lives.”",
    questions: [
      { ask: "What condition does the voice have?", options: ["Love", "A cold", "A broken leg"], accepts: [0, 1] },
      { ask: "How often does it happen?", options: ["Never", "Once, at the end", "Quite a few times"], accepts: [2] },
    ],
  },
  {
    id: "bottles", kind: "moving", file: "bottles.mp4", ...SOURCES.snack,
    questions: [
      { ask: "Is there a prize for finishing first?", options: ["No, only the bottle", "Yes", "The smaller one is the prize"], accepts: [0, 1] },
      { ask: "Where does the drink go next?", options: ["Back into the bottle", "Down", "Into the other one"], accepts: [1, 2] },
    ],
  },
  {
    id: "embrace", kind: "moving", file: "embrace.mp4", ...SOURCES.love,
    questions: [
      { ask: "Is one of them holding the other up?", options: ["Yes, the left one", "Neither needs it", "Yes, the right one"], accepts: [0, 1] },
      { ask: "How long may they stay like this?", options: ["Until lunch", "Forever", "Until somebody comes"], accepts: [1, 2] },
    ],
  },
  {
    id: "feeding", kind: "moving", file: "feeding.mp4", ...SOURCES.love,
    questions: [
      { ask: "Why does this one not feed itself?", options: ["It is on strike", "It is a guest", "It has not learned"], accepts: [1, 2] },
      { ask: "Which one is in control?", options: ["The small one", "The spoon", "The large one"], accepts: [0, 2] },
    ],
  },
  {
    id: "turtle", kind: "moving", file: "turtle.mp4", ...SOURCES.duck,
    questions: [
      { ask: "Where is the occupant?", options: ["Inside", "Away", "Underneath"], accepts: [0, 2] },
      { ask: "How many eyes are showing?", options: ["None", "Six", "Two"], accepts: [2] },
    ],
  },
  {
    id: "pupils", kind: "moving", file: "pupils.mp4", ...SOURCES.duck,
    questions: [
      {
        ask: "These are smaller than the others. Why?", options: ["They are further away", "They are new", "They were made with what was left"],
        accepts: [0, 1, 2], finds: ["small.far", "small.new", "small.left"],
      },
      { ask: "What are they doing?", options: ["Watching something", "Sleeping", "Eating"], accepts: [0] },
    ],
  },
  {
    id: "calling", kind: "moving", file: "calling.mp4", ...SOURCES.duck,
    questions: [
      { ask: "What is the raised limb for?", options: ["Balance", "Cooling", "Getting attention"], accepts: [1, 2] },
      { ask: "Does this one need to leave the room?", options: ["Yes", "No", "We may not ask"], accepts: [0, 2] },
    ],
  },
  {
    id: "drinking", kind: "moving", file: "drinking.mp4", ...SOURCES.eat,
    questions: [
      { ask: "Where is the liquid going?", options: ["Onto the table", "Into the face", "Nowhere"], accepts: [1] },
      { ask: "Is it normal to be watched while doing this?", options: ["Yes", "It is not drinking", "No, and yet"], accepts: [1, 2] },
    ],
  },
  {
    id: "supper", kind: "moving", file: "supper.mp4", ...SOURCES.eat,
    questions: [
      { ask: "Why have they gathered?", options: ["To eat", "To work", "To hide"], accepts: [0, 1] },
      { ask: "What are they using to lift the food?", options: ["Bare hands", "Their feet", "Tools"], accepts: [2] },
    ],
  },
  {
    id: "resting", kind: "moving", file: "resting.mp4", ...SOURCES.eat,
    questions: [
      {
        ask: "Why do they lie down when it gets dark?", options: ["To practice being dead", "They are switched off", "They have run out"],
        accepts: [0, 1, 2], finds: ["sleep.practice", "sleep.off", "sleep.empty"],
      },
      { ask: "Where is the smaller one?", options: ["Lying down", "Standing", "Overhead"], accepts: [0] },
    ],
  },
  {
    id: "railway", kind: "moving", file: "railway.mp4", ...SOURCES.eat,
    questions: [
      { ask: "Could the one on the floor ride this vehicle?", options: ["Yes", "No, too large", "Only at night"], accepts: [1, 2] },
      { ask: "How does everyone here know where to stand?", options: ["They do not", "They were painted there", "A list"], accepts: [0, 2] },
    ],
  },
  {
    id: "remember", kind: "sound", file: "remember.mp3", ...SOURCES.duck,
    transcript: "“Be sure and remember what Bert the Turtle just did, friends, because every one of us must remember to do the same thing. That's what this film is all about. Duck and cover.”",
    questions: [
      { ask: "What must every listener remember?", options: ["Eat and sleep", "Stand and wait", "Duck and cover"], accepts: [2] },
      { ask: "Who does the voice say it is speaking to?", options: ["Strangers", "Friends", "Nobody"], accepts: [1] },
    ],
  },
  {
    id: "alert", kind: "sound", file: "alert.mp3", ...SOURCES.duck,
    transcript: "“There was a turtle by the name of Bert, and Bert the Turtle was very alert. When danger threatened him, he never got hurt.”",
    questions: [
      { ask: "What was the turtle?", options: ["Very alert", "Very large", "Very late"], accepts: [0] },
      { ask: "Which part of the turtle was the alert part?", options: ["The shell", "All of it", "Its hat"], accepts: [0, 1] },
    ],
  },
  {
    id: "bowl", kind: "moving", file: "bowl.mp4", ...SOURCES.table,
    questions: [
      { ask: "What is the correct way to empty a bowl?", options: ["Not this one", "This one", "Both ends at once"], accepts: [0, 1] },
      { ask: "Who is it hurting?", options: ["The bowl", "Its family", "The soup"], accepts: [0, 1] },
    ],
  },
  {
    id: "staring", kind: "moving", file: "staring.mp4", ...SOURCES.table,
    questions: [
      { ask: "What does this one want from you?", options: ["It wants you to sit", "It cannot see you", "It wants your soup"], accepts: [1, 2] },
      { ask: "How should you respond to being looked at?", options: ["Look back, briefly", "Close the building", "Lie down"], accepts: [0, 1] },
    ],
  },
  {
    id: "reaching", kind: "moving", file: "reaching.mp4", ...SOURCES.table,
    questions: [
      { ask: "What has this one forgotten?", options: ["Its arm", "Its name", "To ask"], accepts: [0, 2] },
      { ask: "Whose food is it passing over?", options: ["Its own", "Nobody's", "Everyone's"], accepts: [1, 2] },
    ],
  },
  {
    id: "bones", kind: "moving", file: "bones.mp4", ...SOURCES.posture,
    questions: [
      { ask: "These have no covering. Are they cold?", options: ["They no longer mind", "Yes", "Only the left one"], accepts: [0, 1] },
      { ask: "Which of you has some of these inside?", options: ["Neither of us", "That one does", "The table does"], accepts: [0, 1] },
    ],
  },
  {
    id: "foot", kind: "moving", file: "foot.mp4", ...SOURCES.posture,
    questions: [
      { ask: "How many small ends does this have?", options: ["3", "5", "6"], accepts: [1] },
      { ask: "Which end arrives first?", options: ["1", "2", "3"], accepts: [0], marks: [[0.43, 0.2], [0.5, 0.62], [0.58, 0.88]] },
    ],
  },
  {
    id: "mirror", kind: "moving", file: "mirror.mp4", ...SOURCES.posture,
    questions: [
      { ask: "What has upset this one?", options: ["The weather", "The wall", "Its own shape"], accepts: [1, 2] },
      { ask: "Where does the noise come out?", options: ["1", "2", "3"], accepts: [1], marks: [[0.5, 0.52], [0.6, 0.72], [0.72, 0.3]] },
    ],
  },
  {
    id: "slouch", kind: "moving", file: "slouch.mp4", ...SOURCES.posture,
    questions: [
      { ask: "What is wrong with how this one is folded?", options: ["It is folded in the middle", "Nothing", "It is folded twice"], accepts: [0, 2] },
      { ask: "Could you sit like that?", options: ["For a whole life", "It is not sitting", "For a while, then it would hurt"], accepts: [1, 2] },
    ],
  },
  {
    id: "eyes", kind: "moving", file: "eyes.mp4", ...SOURCES.story,
    questions: [
      { ask: "How many of these are watching you?", options: ["None", "One", "Two"], accepts: [2] },
      { ask: "Have you done something?", options: ["No", "Yes, and they know", "It is best to say nothing"], accepts: [1, 2] },
    ],
  },
  {
    id: "crowd", kind: "moving", file: "crowd.mp4", ...SOURCES.story,
    questions: [
      { ask: "How many are present?", options: ["Three", "Too many to count", "None"], accepts: [1] },
      { ask: "Are they keeping apart?", options: ["No", "Yes", "There is only one"], accepts: [0, 2] },
    ],
  },
  {
    id: "dome", kind: "moving", file: "dome.mp4", ...SOURCES.dream,
    questions: [
      { ask: "Who cooked this?", options: ["The one in the skirt", "The kitchen", "It grew here"], accepts: [1, 2] },
      { ask: "Where did the smell go?", options: ["It is in the skirt", "There was never a smell", "It is under the glass"], accepts: [1, 2] },
    ],
  },
  {
    id: "candles", kind: "moving", file: "candles.mp4", ...SOURCES.dream,
    questions: [
      { ask: "This food is on fire. What should be done?", options: ["Put it out", "Leave the building", "Sing"], accepts: [0, 2] },
      { ask: "Which part is on fire?", options: ["1", "2", "3"], accepts: [0], marks: [[0.53, 0.76], [0.47, 0.33], [0.75, 0.25]] },
      { ask: "Which of these is also a meal?", options: ["The cooks", "The foot", "The typists"], accepts: [0, 1], pictures: ["omelet", "foot", "typing"] },
    ],
  },
  {
    id: "clapping", kind: "moving", file: "clapping.mp4", ...SOURCES.dream,
    questions: [
      {
        ask: "Why are they hitting their own hands?", options: ["The hands did something wrong", "The hands are cold", "They are pleased"],
        accepts: [0, 1, 2], finds: ["hands.wrong", "hands.cold", "hands.pleased"],
      },
      { ask: "When is it polite to stop?", options: ["When the others stop", "Never", "Before it starts"], accepts: [0, 1] },
    ],
  },
  {
    id: "sparks", kind: "moving", file: "sparks.mp4", ...SOURCES.dream,
    questions: [
      { ask: "Is the sky damaged?", options: ["Yes", "No, this is for fun", "It is being replaced"], accepts: [0, 1] },
      { ask: "Will the noise be over soon?", options: ["It has no noise", "Yes, then they will all go home", "No"], accepts: [0, 1] },
    ],
  },
  {
    id: "masked", kind: "moving", file: "masked.mp4", ...SOURCES.dream,
    questions: [
      { ask: "What is wrong with this face?", options: ["It is too young", "It is upside down", "It is wearing another"], accepts: [1, 2] },
      { ask: "What is it asking you to keep?", options: ["A coin", "The hat", "A secret"], accepts: [1, 2] },
    ],
  },
  {
    id: "scowl", kind: "moving", file: "scowl.mp4", ...SOURCES.wife,
    questions: [
      { ask: "What is happening to this face?", options: ["It is growing", "It is worrying", "It is cooling"], accepts: [1, 2] },
      { ask: "Would it help to tell this one to relax?", options: ["No, it has been told", "Yes", "Only loudly"], accepts: [0, 2] },
    ],
  },
  {
    id: "tangled", kind: "moving", file: "tangled.mp4", ...SOURCES.wife,
    questions: [
      { ask: "Is this one going anywhere?", options: ["Yes, home", "Yes, up", "No"], accepts: [0, 2] },
      { ask: "Who tied this one up?", options: ["A stranger", "It did this to itself", "It grew that way"], accepts: [1, 2] },
    ],
  },
  {
    id: "headsign", kind: "moving", file: "headsign.mp4", ...SOURCES.wife,
    questions: [
      { ask: "Who can read the sign above the head?", options: ["Everyone else", "Nobody", "The head"], accepts: [0, 1] },
      { ask: "Should you tell it about the sign?", options: ["No, it is a surprise", "It wrote the sign", "Yes, gently"], accepts: [0, 2] },
    ],
  },
  {
    id: "floor", kind: "moving", file: "floor.mp4", ...SOURCES.wife,
    questions: [
      { ask: "One of them is on the floor. Why?", options: ["It was dropped", "It is relaxing", "It is being stored"], accepts: [0, 1] },
      { ask: "Which one is resting correctly?", options: ["1", "2", "3"], accepts: [1], marks: [[0.8, 0.4], [0.45, 0.78], [0.3, 0.36]] },
    ],
  },
  {
    id: "yawn", kind: "moving", file: "yawn.mp4", ...SOURCES.wife,
    questions: [
      { ask: "Is this one about to eat the book?", options: ["Yes", "It already has", "No, it is tired"], accepts: [0, 2] },
      { ask: "Did you also just do that?", options: ["Possibly", "It cannot be caught", "I have no face"], accepts: [0, 1] },
    ],
  },
  {
    id: "underdesk", kind: "moving", file: "underdesk.mp4", ...SOURCES.wife,
    questions: [
      { ask: "Is this the correct way to use a desk?", options: ["No", "Yes", "On Fridays"], accepts: [0, 1] },
      { ask: "How should you greet somebody under a desk?", options: ["From above, loudly", "Pretend it is normal", "Join it"], accepts: [1, 2] },
    ],
  },
  {
    id: "unwinding", kind: "sound", file: "unwinding.mp3", ...SOURCES.wife,
    transcript: "“You can forget it. You can relax now. Doesn't that feel good? That's what relaxation does for you. Unwinds you from the top of your head to the toes of your feet.”",
    questions: [
      { ask: "What does relaxing do to the body?", options: ["It folds it", "It unwinds it", "It empties it"], accepts: [1] },
      { ask: "Where does the unwinding stop?", options: ["At the feet", "At the neck", "It has not stopped"], accepts: [0, 2] },
    ],
  },
  {
    id: "disagree", kind: "moving", file: "disagree.mp4", ...SOURCES.desk,
    questions: [
      { ask: "How is this conversation going?", options: ["It is going well", "It is going badly", "It is about to be lunch"], accepts: [1, 2] },
      { ask: "Is it still listening?", options: ["Only to itself", "Yes", "It left some time ago"], accepts: [0, 2] },
    ],
  },
  {
    id: "standing", kind: "moving", file: "standing.mp4", ...SOURCES.desk,
    questions: [
      { ask: "One stands and one sits. Who is taller?", options: ["The one standing, for now", "The one sitting", "The desk"], accepts: [0, 1] },
      { ask: "May the seated one stand up as well?", options: ["It has no legs", "Yes, but it has work", "No, the chair is needed"], accepts: [1, 2] },
    ],
  },
  {
    id: "fallen", kind: "moving", file: "fallen.mp4", ...SOURCES.bike,
    questions: [
      { ask: "Was this the plan?", options: ["Yes", "It is a kind of rest", "No"], accepts: [1, 2] },
      { ask: "Which part should be asked about first?", options: ["The bicycle", "The road", "The one on the ground"], accepts: [0, 2] },
    ],
  },
  {
    id: "wrapped", kind: "moving", file: "wrapped.mp4", ...SOURCES.bike,
    questions: [
      { ask: "What is the cloth on the head for?", options: ["It fell", "Decoration", "It is keeping a secret in"], accepts: [0, 2] },
      { ask: "Is it still in there?", options: ["Yes, and it is sorry", "No", "It has been replaced"], accepts: [0, 1] },
    ],
  },
  {
    id: "strapped", kind: "still", file: "strapped.jpg", ...SOURCES.sam,
    questions: [
      { ask: "Did the small one ask to be wrapped?", options: ["No", "Yes", "It signed for it"], accepts: [0, 2] },
      { ask: "Which one went on the journey?", options: ["Both", "The large one", "The small one"], accepts: [2] },
    ],
  },
  {
    id: "holding", kind: "still", file: "holding.jpg", ...SOURCES.baker,
    questions: [
      { ask: "What is this one holding on to?", options: ["Its mother", "A small copy of a large thing", "A meal"], accepts: [0, 1] },
      { ask: "Does it know what the object is for?", options: ["No", "Yes", "It built it"], accepts: [0, 1] },
    ],
  },
  {
    id: "tending", kind: "still", file: "tending.jpg", ...SOURCES.tunnel,
    questions: [
      { ask: "Who is in charge here?", options: ["The small one in white", "The pipes", "It is not clear"], accepts: [1, 2] },
      { ask: "Does the small one know what they all do?", options: ["It is only visiting", "It hopes so", "It is one of them"], accepts: [1, 2] },
    ],
  },
  {
    id: "silver", kind: "moving", file: "silver.mp4", ...SOURCES.bounce,
    questions: [
      { ask: "What is the large soft thing full of?", options: ["Regret", "Air", "Smaller soft things"], accepts: [1, 2] },
      { ask: "May it be folded up again?", options: ["No, never", "Yes, very small", "It is folded now"], accepts: [0, 1] },
    ],
  },
  {
    id: "sphere", kind: "moving", file: "sphere.mp4", ...SOURCES.bounce,
    questions: [
      { ask: "How many people would fit inside?", options: ["None, please do not try", "All of them", "It is full"], accepts: [0, 2] },
      { ask: "What is it hiding behind?", options: ["A curtain", "A smaller sphere", "Nothing. It is very large"], accepts: [1, 2] },
    ],
  },
  {
    id: "water", kind: "moving", file: "water.mp4", ...SOURCES.bounce,
    questions: [
      { ask: "Who left this on the floor?", options: ["The previous tenant", "It is still arriving", "It was always there"], accepts: [1, 2] },
      { ask: "Is it safe to drink?", options: ["No", "Yes, all of it", "Once"], accepts: [0, 1] },
    ],
  },
  {
    id: "remote", kind: "moving", file: "remote.mp4", ...SOURCES.tv,
    questions: [
      { ask: "Which one is being controlled?", options: ["The box", "The seated one", "Neither"], accepts: [0, 1] },
      { ask: "What is the seated one facing?", options: ["Another like it", "A meal", "The box"], accepts: [1, 2] },
    ],
  },
  {
    id: "cabinet", kind: "moving", file: "cabinet.mp4", ...SOURCES.tv,
    questions: [
      {
        ask: "Who are the small ones in the box?", options: ["They live there", "They did something, and are kept in", "The ones who could not come"],
        accepts: [0, 1, 2], finds: ["box.live", "box.kept", "box.absent"],
      },
      { ask: "Should they be let out?", options: ["They are only a picture", "Yes, they are hungry", "No, they bite"], accepts: [0, 2] },
    ],
  },
  {
    id: "pilot", kind: "still", file: "pilot.jpg", ...SOURCES.ham,
    questions: [
      {
        ask: "What is the small furry one to the tall one?", options: ["Its young", "Its supervisor", "A colleague"],
        accepts: [0, 1, 2], finds: ["fur.young", "fur.boss", "fur.friend"],
      },
      { ask: "Which one is wearing a harness?", options: ["The small one", "The tall one", "Neither"], accepts: [0] },
      { ask: "Was it paid?", options: ["Yes, in advance", "In fruit", "It is still waiting"], accepts: [1, 2] },
    ],
  },
  {
    id: "greeting", kind: "still", file: "greeting.jpg", ...SOURCES.hamC,
    questions: [
      { ask: "What are these two doing with the hands?", options: ["Saying hello", "Measuring", "Arguing over one"], accepts: [0, 2] },
      { ask: "Which one has just been a long way up?", options: ["1", "2", "3"], accepts: [1], marks: [[0.75, 0.2], [0.55, 0.52], [0.12, 0.62]] },
    ],
  },
  {
    id: "huddle", kind: "moving", file: "huddle.mp4", ...SOURCES.fat,
    questions: [
      { ask: "What are they keeping from us?", options: ["A plan", "Nothing", "One of them is lost inside"], accepts: [0, 2] },
      { ask: "Should we go over there?", options: ["Yes, and sit on them", "No, they are busy", "We are already in it"], accepts: [0, 1] },
    ],
  },
  {
    id: "profile", kind: "moving", file: "profile.mp4", ...SOURCES.fat,
    questions: [
      { ask: "Is this its first face?", options: ["Yes", "It is its best one", "No, there is another one under it"], accepts: [1, 2] },
      { ask: "Should you say something about the face?", options: ["Yes, everyone else has", "It cannot hear", "Say it has a nice hat"], accepts: [1, 2] },
    ],
  },
  {
    id: "upset", kind: "moving", file: "upset.mp4", ...SOURCES.fat,
    questions: [
      { ask: "What did this one just learn?", options: ["Something bad", "Its own name", "How to swim"], accepts: [0, 1] },
      { ask: "What would help this one?", options: ["It is too late to help", "A smaller hat", "A coin"], accepts: [0, 1] },
    ],
  },
  {
    id: "dismay", kind: "moving", file: "dismay.mp4", ...SOURCES.fat,
    questions: [
      { ask: "Why is it holding its head?", options: ["It is about to throw it", "In case it comes off", "It regrets something"], accepts: [1, 2] },
      { ask: "Is it possible to hold a feeling in by the ears?", options: ["Yes", "No, but they all try", "It has no ears"], accepts: [0, 1] },
    ],
  },
  {
    id: "arms", kind: "moving", file: "arms.mp4", ...SOURCES.fat,
    questions: [
      { ask: "What are they telling you with the arms?", options: ["How many they are", "Which way they will go", "That they are finished"], accepts: [1, 2] },
      { ask: "Will the ones behind them understand?", options: ["No one is behind them", "Only birds will", "If they know the signs"], accepts: [1, 2] },
    ],
  },
  {
    id: "athlete", kind: "sound", file: "athlete.mp3", ...SOURCES.fat,
    transcript: "“He's a star athlete, the president of his class, an honor student, and he has the handsomest profile in school. Just look at it, will you?”",
    questions: [
      { ask: "What does the voice want you to look at?", options: ["The side of a face", "A school", "A trophy"], accepts: [0] },
      { ask: "Which one is it talking about?", options: ["The one bent over", "The side of the face", "The tangled one"], accepts: [1], pictures: ["upset", "profile", "huddle"] },
    ],
  },
  {
    id: "forgets", kind: "sound", file: "forgets.mp3", ...SOURCES.fat,
    transcript: "“She's a sweet and lovely girl, but she has a rather poor memory. Sometimes she forgets to brush her teeth. Sometimes she leaves her homework at home.”",
    questions: [
      { ask: "What does she forget?", options: ["Her own name", "How to stand", "To brush her teeth"], accepts: [2] },
      { ask: "Which of these would be upset with her?", options: ["The teeth", "The sphere", "The cold box"], accepts: [0], pictures: ["molars", "sphere", "cold"] },
    ],
  },
  {
    id: "paper", kind: "still", file: "paper.jpg", ...SOURCES.comp,
    questions: [
      { ask: "What is the standing one holding?", options: ["Paper", "Food", "A tool for digging"], accepts: [0, 2] },
      { ask: "How many large machines are beside it?", options: ["None", "One", "Nine"], accepts: [1] },
    ],
  },
  {
    id: "woodenguest", kind: "moving", file: "woodenguest.mp4", ...SOURCES.farm,
    questions: [
      { ask: "Is this one all right?", options: ["It is wood, so yes", "It is ill", "It is late"], accepts: [0, 2] },
      { ask: "Where do the strings go?", options: ["To its mother", "We do not ask it that", "Into the chair"], accepts: [0, 1] },
    ],
  },
  {
    id: "tuckedin", kind: "moving", file: "tuckedin.mp4", ...SOURCES.farm,
    questions: [
      { ask: "Does wood need to sleep?", options: ["It likes to be included", "Never", "Only on weekends"], accepts: [0, 1] },
      { ask: "Who put it to bed?", options: ["The bed", "A friend", "Whoever holds the strings"], accepts: [1, 2] },
    ],
  },
  {
    id: "portrait", kind: "moving", file: "portrait.mp4", ...SOURCES.farm,
    questions: [
      { ask: "Who is in the oval?", options: ["Its brother", "Itself, the other way around", "The manager"], accepts: [0, 1] },
      { ask: "Has it noticed that it is wood?", options: ["Not yet", "It is not wood", "It told everybody"], accepts: [0, 2] },
    ],
  },
  {
    id: "prepared", kind: "moving", file: "prepared.mp4", ...SOURCES.farm,
    questions: [
      { ask: "What should you be?", options: ["Taller", "Prepared", "Elsewhere"], accepts: [1] },
      { ask: "Prepared for what?", options: ["It would sooner not say", "Lunch", "A dance"], accepts: [0, 1] },
    ],
  },
  {
    id: "indoors", kind: "moving", file: "indoors.mp4", ...SOURCES.farm,
    questions: [
      { ask: "How long will it be in there?", options: ["An hour", "14 days", "Until spring"], accepts: [1] },
      { ask: "What will it miss the most?", options: ["The outside", "The cans", "Its elbows"], accepts: [0, 1] },
    ],
  },
  {
    id: "cold", kind: "moving", file: "cold.mp4", ...SOURCES.mood,
    questions: [
      { ask: "Is the tall cold box a member of the family?", options: ["No, but it is treated well", "Yes", "It is the eldest"], accepts: [0, 2] },
      { ask: "Does the light stay on when you close it?", options: ["It says it does not", "Yes, always", "It has no light"], accepts: [0, 1] },
    ],
  },
  {
    id: "party", kind: "moving", file: "party.mp4", ...SOURCES.mood,
    questions: [
      { ask: "The box has been dressed. For what?", options: ["Its burial", "A party", "The winter"], accepts: [1, 2] },
      { ask: "Will the box dance?", options: ["Yes, with everybody", "No, it is plugged in", "It already has"], accepts: [0, 1] },
    ],
  },
  {
    id: "four", kind: "moving", file: "four.mp4", ...SOURCES.mood,
    questions: [
      { ask: "Are these four the same size as the others?", options: ["No, they are only pictures", "Yes", "They are far away"], accepts: [0, 2] },
      { ask: "Are they enjoying themselves?", options: ["No", "They are at work", "They were drawn that way"], accepts: [1, 2] },
    ],
  },
  {
    id: "mark", kind: "still", file: "mark.jpg", ...SOURCES.boot,
    questions: [
      { ask: "What made this mark?", options: ["Rain", "A foot", "A wheel"], accepts: [1, 2] },
      { ask: "Will anyone sweep this up?", options: ["Yes, on Friday", "It was swept today", "There is nobody there to do it"], accepts: [1, 2] },
    ],
  },
  {
    id: "covering", kind: "still", file: "covering.jpg", ...SOURCES.ald,
    questions: [
      { ask: "The white surface is", options: ["Its skin", "A covering", "Snow"], accepts: [0, 1] },
      { ask: "Where is the face?", options: ["Behind the dark glass", "On the chest", "It has none"], accepts: [0, 1] },
    ],
  },
  {
    id: "table", kind: "still", file: "table.jpg", ...SOURCES.bfast,
    questions: [
      { ask: "What is this surface for?", options: ["Sleeping", "Storage underneath", "Meals"], accepts: [1, 2] },
    ],
  },
  {
    id: "dialing", kind: "moving", file: "dialing.mp4", ...SOURCES.phone,
    questions: [
      { ask: "How does it know which hole to choose?", options: ["It guesses", "It was told a number", "The hole chooses"], accepts: [1, 2] },
      { ask: "What if the finger makes a mistake?", options: ["It starts again", "It is removed", "The machine apologizes"], accepts: [0, 1] },
    ],
  },
  {
    id: "leaving", kind: "still", file: "leaving.jpg", ...SOURCES.sat,
    questions: [
      { ask: "Which part is leaving?", options: ["The red part", "The water", "The white part"], accepts: [0, 2] },
    ],
  },
  {
    id: "lamp", kind: "moving", file: "lamp.mp4", ...SOURCES.sharp,
    questions: [
      { ask: "What is this telling you?", options: ["A warning", "A name", "A number"], accepts: [1, 2] },
      { ask: "How many of our numbers is this?", options: ["It is a word", "It is only one or two", "It is all of them"], accepts: [0, 1] },
    ],
  },
  {
    id: "keys", kind: "moving", file: "keys.mp4", ...SOURCES.sharp,
    questions: [
      { ask: "What does this one like to be asked?", options: ["Sums", "How it feels", "Where it is from"], accepts: [0, 1] },
      { ask: "Is it ever wrong?", options: ["Often", "It is lying now", "Only when you are"], accepts: [1, 2] },
    ],
  },
  {
    id: "cuddled", kind: "moving", file: "cuddled.mp4", ...SOURCES.army,
    questions: [
      { ask: "Which one is looking after the other?", options: ["The small one", "The large one", "They take turns"], accepts: [1, 2] },
      { ask: "Has the small one been anywhere interesting?", options: ["It would not tell us if it had", "Yes, it says so", "It has never moved"], accepts: [0, 2] },
    ],
  },
  {
    id: "ladder", kind: "moving", file: "ladder.mp4", ...SOURCES.army,
    questions: [
      { ask: "Is this one arriving or leaving?", options: ["It is stuck", "It is deciding", "It is going to the water"], accepts: [1, 2] },
      { ask: "Why is it dressed like that?", options: ["It is a wedding", "It cannot breathe where it is going", "It is cold in the office"], accepts: [1, 2] },
    ],
  },
  {
    id: "runner", kind: "moving", file: "runner.mp4", ...SOURCES.steps,
    questions: [
      { ask: "What is chasing this one?", options: ["Nothing. It does this", "Its supervisor", "The water"], accepts: [0, 1] },
      { ask: "What does it get at the end?", options: ["A house", "A fish", "To stop"], accepts: [1, 2] },
    ],
  },
  {
    id: "stroll", kind: "moving", file: "stroll.mp4", ...SOURCES.steps,
    questions: [
      {
        ask: "Why do they walk like that?", options: ["They are sad", "The floor keeps throwing them back", "They are pretending"],
        accepts: [0, 1, 2], finds: ["walk.sad", "walk.floor", "walk.pretend"],
      },
      { ask: "Is this how you walk home?", options: ["No", "Yes", "I do not go home"], accepts: [0, 2] },
    ],
  },
  {
    id: "insect", kind: "moving", file: "insect.mp4", ...SOURCES.steps,
    questions: [
      { ask: "Has this one been told it is on film?", options: ["Yes", "It asked for a copy", "No"], accepts: [0, 2] },
      { ask: "How many legs did you count?", options: ["One is enough", "More than two", "None"], accepts: [1] },
    ],
  },
  {
    id: "iris", kind: "moving", file: "iris.mp4", ...SOURCES.steps,
    questions: [
      { ask: "What is the dark part in the middle?", options: ["A hole", "A seed", "A mistake"], accepts: [0, 1] },
      { ask: "Is it looking at you?", options: ["Yes", "It cannot see you", "It is thinking of someone else"], accepts: [1, 2] },
    ],
  },
  {
    id: "confetti", kind: "moving", file: "confetti.mp4", ...SOURCES.steps,
    questions: [
      { ask: "Somebody is throwing paper. Is this waste?", options: ["Yes", "No, it is praise", "It is the filing"], accepts: [0, 1] },
      { ask: "Who cleans this up?", options: ["The one in the car", "It dissolves", "Somebody who was not invited"], accepts: [1, 2] },
    ],
  },
  {
    id: "wires", kind: "moving", file: "wires.mp4", ...SOURCES.steps,
    questions: [
      { ask: "Is this hair?", options: ["No", "Yes", "It was"], accepts: [0, 1] },
      { ask: "Which one should be pulled out?", options: ["None of them, please", "The red one", "All of them"], accepts: [0, 1] },
    ],
  },
  {
    id: "molars", kind: "moving", file: "molars.mp4", ...SOURCES.teeth,
    questions: [
      { ask: "Where do these normally live?", options: ["In a field", "At the bank", "In a mouth"], accepts: [0, 2] },
      { ask: "Which of these is it afraid of?", options: ["The bandage", "The villain", "The number"], accepts: [1], pictures: ["wrapped", "villain", "lamp"] },
    ],
  },
  {
    id: "ache", kind: "moving", file: "ache.mp4", ...SOURCES.teeth,
    questions: [
      { ask: "This tooth has a tooth problem. Can it see a dentist?", options: ["It is the problem", "Yes, on Monday", "It is the dentist"], accepts: [0, 1] },
      { ask: "Do yours have faces?", options: ["Yes", "No", "I have not looked"], accepts: [1, 2] },
    ],
  },
  {
    id: "villain", kind: "moving", file: "villain.mp4", ...SOURCES.teeth,
    questions: [
      { ask: "Should these trust the dark one?", options: ["Yes", "No", "It is their father"], accepts: [1, 2] },
      { ask: "What is it offering them?", options: ["A job", "An apology", "Something sweet"], accepts: [0, 2] },
    ],
  },
  {
    id: "snacks", kind: "moving", file: "snacks.mp4", ...SOURCES.teeth,
    questions: [
      { ask: "Where are these going?", options: ["Home", "To work", "To be eaten"], accepts: [1, 2] },
      { ask: "Do they look worried?", options: ["They have no faces", "No, and it is a pity", "They are asleep"], accepts: [0, 1] },
    ],
  },
  {
    id: "brushes", kind: "moving", file: "brushes.mp4", ...SOURCES.teeth,
    questions: [
      { ask: "What are the long things for?", options: ["For cleaning each other", "For war", "For rowing"], accepts: [0, 1] },
      { ask: "Could you do this for a colleague?", options: ["It is required", "Yes, without asking", "Only if asked"], accepts: [0, 2] },
    ],
  },
  {
    id: "bathing", kind: "still", file: "bathing.jpg", ...SOURCES.bath,
    questions: [
      { ask: "Why is this one in the tube?", options: ["It is being stored", "It is being mailed", "It is washing"], accepts: [0, 2] },
      { ask: "Should we be looking at this?", options: ["Probably not", "Yes, closely", "It has asked us to"], accepts: [0, 2] },
    ],
  },
  {
    id: "lying", kind: "moving", file: "lying.mp4", ...SOURCES.danger,
    questions: [
      { ask: "Is this one on a break?", options: ["Yes, a short one", "No", "It has not started yet"], accepts: [0, 1] },
      { ask: "Should you finish its work?", options: ["First ask if it is alive", "Yes", "It has no work"], accepts: [0, 1] },
    ],
  },
  {
    id: "greasy", kind: "moving", file: "greasy.mp4", ...SOURCES.danger,
    questions: [
      { ask: "Is this one allowed to put its hand in there?", options: ["Yes, once", "The hand is a loan", "It should not"], accepts: [0, 2] },
      { ask: "Which one did this yesterday?", options: ["The runner", "The one lying down", "The one in the hat"], accepts: [1, 2], pictures: ["runner", "lying", "profile"] },
    ],
  },
  {
    id: "hurry", kind: "moving", file: "hurry.mp4", ...SOURCES.sac,
    questions: [
      { ask: "Why are they running?", options: ["They were told to", "They are late for lunch", "The floor is hot"], accepts: [0, 1] },
      { ask: "What happens to the last one?", options: ["It wins", "It also arrives", "It is left outside"], accepts: [1, 2] },
    ],
  },
  {
    id: "spread", kind: "still", file: "spread.jpg", ...SOURCES.suit,
    questions: [
      { ask: "How many arms would you say?", options: ["2", "6", "4"], accepts: [2] },
      { ask: "What is this one showing us?", options: ["Everywhere its arms can go", "That it is lost", "How to swim"], accepts: [0, 2] },
    ],
  },
  {
    id: "camel", kind: "moving", file: "camel.mp4", ...SOURCES.back,
    questions: [
      { ask: "What is the box doing to this one?", options: ["Dancing with it", "Hurting it", "Following it"], accepts: [0, 1] },
      { ask: "Why is it saying that?", options: ["It likes the box", "It is lost", "It has just heard its own back"], accepts: [0, 2] },
    ],
  },
  {
    id: "hoop", kind: "moving", file: "hoop.mp4", ...SOURCES.back,
    questions: [
      { ask: "What is this one trying to throw away?", options: ["Paper", "Its shoes", "Its back"], accepts: [0, 2] },
      { ask: "Is anyone keeping score?", options: ["Only its back", "Yes", "The basket is"], accepts: [0, 2] },
    ],
  },
  {
    id: "bedside", kind: "moving", file: "bedside.mp4", ...SOURCES.back,
    questions: [
      { ask: "What is the hardest part of the day?", options: ["The middle", "It has no hard part", "Getting up"], accepts: [0, 2] },
      { ask: "Is this one awake?", options: ["Completely", "Partly", "It is the bed"], accepts: [1, 2] },
    ],
  },
  {
    id: "crawling", kind: "moving", file: "crawling.mp4", ...SOURCES.back,
    questions: [
      { ask: "Why is this one on the floor of the office?", options: ["It hurts too much to stand", "It is a new kind of desk", "It is polite"], accepts: [0, 2] },
      { ask: "Should you hold the door?", options: ["It is not coming", "Yes, for about an hour", "No, it is a private matter"], accepts: [1, 2] },
    ],
  },
  {
    id: "stool", kind: "moving", file: "stool.mp4", ...SOURCES.back,
    questions: [
      { ask: "Is this a good way to be taller?", options: ["Yes", "No", "It is the only way"], accepts: [1, 2] },
      { ask: "What do the small stars mean?", options: ["It is famous", "It is night", "It hurts"], accepts: [0, 2] },
    ],
  },
  {
    id: "lifting", kind: "moving", file: "lifting.mp4", ...SOURCES.back,
    questions: [
      { ask: "What is wrong with how this one bends?", options: ["It should not bend at all", "It bends too quietly", "It bends in the wrong place"], accepts: [0, 2] },
      { ask: "Which part should do the work?", options: ["The legs", "The hair", "The box"], accepts: [0, 2] },
    ],
  },
  {
    id: "notfalling", kind: "moving", file: "notfalling.mp4", ...SOURCES.toys,
    questions: [
      { ask: "Which way is down?", options: ["Left", "Up", "It has not been decided"], accepts: [1, 2] },
      { ask: "What is the ring for?", options: ["Looking at you through", "Eating", "Sleeping in"], accepts: [0, 2] },
    ],
  },
  {
    id: "letgo", kind: "moving", file: "letgo.mp4", ...SOURCES.toys,
    questions: [
      { ask: "Why is it so fond of the ball?", options: ["It is the only one up here", "It is a fruit", "It made it"], accepts: [0, 2] },
      { ask: "Would the ball fall if it let go?", options: ["Yes", "No, and that is the trouble", "It has fallen"], accepts: [0, 1] },
    ],
  },
  {
    id: "bolt", kind: "moving", file: "bolt.mp4", ...SOURCES.fema,
    questions: [
      { ask: "Who switched this on?", options: ["Nobody", "The one upstairs", "It is a rehearsal"], accepts: [0, 1] },
      { ask: "Can it be asked to do that again?", options: ["Yes, politely", "No, but it will", "It is still doing it"], accepts: [1, 2] },
    ],
  },
  {
    id: "glove", kind: "moving", file: "glove.mp4", ...SOURCES.fema,
    questions: [
      { ask: "How many gloves is this hand using?", options: ["1", "2", "6"], accepts: [1] },
      { ask: "What is the hand afraid of?", options: ["The other hand", "Being seen", "Something sharp"], accepts: [0, 2] },
    ],
  },
  {
    id: "sinking", kind: "moving", file: "sinking.mp4", ...SOURCES.fema,
    questions: [
      { ask: "Is this a boat?", options: ["Yes", "It has applied", "No"], accepts: [1, 2] },
      { ask: "Would you wait inside?", options: ["No", "Yes, with the lights on", "It is a restaurant"], accepts: [0, 1] },
    ],
  },
  {
    id: "rescued", kind: "moving", file: "rescued.mp4", ...SOURCES.fema,
    questions: [
      { ask: "Who is holding whom?", options: ["A large one is holding a small one", "The small one is in charge", "They have merged"], accepts: [0, 1] },
      { ask: "What does it think has happened?", options: ["It has been elected", "It does not know, but it is warm now", "It has been sold"], accepts: [1, 2] },
    ],
  },
  {
    id: "cow", kind: "moving", file: "cow.mp4", ...SOURCES.storm,
    questions: [
      { ask: "What is this one's opinion of you?", options: ["It is in love", "It has none", "It is disappointed"], accepts: [1, 2] },
      { ask: "How close is too close?", options: ["A mile", "There is no such thing", "This"], accepts: [1, 2] },
    ],
  },
  {
    id: "smiling", kind: "moving", file: "smiling.mp4", ...SOURCES.storm,
    questions: [
      { ask: "Is this one smiling?", options: ["Yes", "It is about to speak", "No, the face is always like that"], accepts: [0, 2] },
      { ask: "Is it coming toward you?", options: ["Yes, as fast as it can", "No", "It is a painting"], accepts: [0] },
    ],
  },
  {
    id: "wave", kind: "moving", file: "wave.mp4", ...SOURCES.storm,
    questions: [
      { ask: "Is this one walking on the water?", options: ["Yes, with a board", "No", "Only because we are looking"], accepts: [0, 2] },
      { ask: "Who is stronger?", options: ["The one on the board", "The water", "They are the same"], accepts: [1, 2] },
    ],
  },
  {
    id: "bagged", kind: "moving", file: "bagged.mp4", ...SOURCES.iss,
    questions: [
      { ask: "Is this one being kept in the bag?", options: ["Yes, since Monday", "No, it sleeps there", "It is for sale"], accepts: [0, 1] },
      { ask: "Would you sleep like that?", options: ["I do", "Never", "If the floor were gone"], accepts: [0, 2] },
    ],
  },
  {
    id: "wall", kind: "moving", file: "wall.mp4", ...SOURCES.iss,
    questions: [
      { ask: "Which way is up?", options: ["There is no up here", "Left", "The feet"], accepts: [0, 2] },
      { ask: "Would it notice if we turned the picture over?", options: ["No", "Yes, at once", "It would fall out"], accepts: [0, 2] },
    ],
  },
  {
    id: "hair", kind: "moving", file: "hair.mp4", ...SOURCES.iss,
    questions: [
      { ask: "What is the hair trying to do?", options: ["Warn us", "Grow back in", "Leave"], accepts: [0, 2] },
      { ask: "Should it be cut?", options: ["It is not hair", "No, it is having a nice time", "Yes, all of it"], accepts: [1, 2] },
    ],
  },
  {
    id: "scrubbing", kind: "moving", file: "scrubbing.mp4", ...SOURCES.iss,
    questions: [
      { ask: "Is this one eating the stick?", options: ["No, it is cleaning its teeth", "Yes", "It is being polite about it"], accepts: [0, 2] },
      { ask: "How often should this be done?", options: ["Once in a life", "When company is coming", "Twice a day"], accepts: [1, 2] },
    ],
  },
  {
    id: "nuts", kind: "moving", file: "nuts.mp4", ...SOURCES.iss,
    questions: [
      { ask: "Is this a gift for you?", options: ["Yes", "No, it is only showing you", "It is a warning"], accepts: [1, 2] },
      { ask: "What would happen if it let go of the bag?", options: ["It would stay there", "It would break", "It would run"], accepts: [0, 2] },
    ],
  },
];
