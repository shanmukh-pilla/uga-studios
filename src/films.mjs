// The three films. Facts come from each film and its YouTube description.
// "story" follows the camera positions in "shots" (src/set.js); the first shot is the title.
export const films = [
  {
    slug: 'kibo', title: 'Kibo', year: 2022, length: '7:52', language: 'Telugu',
    line: 'A boy builds a kite, gives it eyes, and it talks back.',
    still: 'k-rest', alt: 'A boy sits against a wall beside a kite with two large eyes',
    videos: [['Watch the film', 'hjrs6d-lBlE']], shots: ['kibo', 'made', 'flight', 'gone'],
    story: [['Made by hand', 'Paper, a bent stick, tape and two round eyes. By morning, the kite has a face and a voice.'], ['A day on the roof', 'The two of them have the wind, the string and the whole sky over the city.'], ['The string breaks', 'The kite drifts away, and the boy is left holding the reel.']],
    stills: [['k-wake', 'The kite glowing against a window, with the boy in silhouette'], ['k-eye', 'Hands cutting a circle out of white paper'], ['k-reel', 'A kite reel lying alone on a rooftop']],
    making: ['The kite is real', 'The film shows it being made on a bedroom floor. We shot at home and on a rooftop, with one boy on screen and Yogendra as the voice of the kite.'],
    credits: [['Directed by', 'Shanmukh Pilla and Varun Kumar Pilla'], ['Boy', 'S. Durga Sharan'], ['Voice of the kite', 'K. Yogendra'], ['Crew', 'P. Sriram, M. Rohit, K. Sriram'], ['Special thanks', 'Hanesh']],
  },
  {
    slug: 'repati-bharatham', title: 'Repati Bharatham', telugu: 'రేపటి భారతం', english: 'Tomorrow’s India', year: 2022, length: '2:01', language: 'Telugu, English subtitles',
    line: 'A boy forgets his homework. The question is India.',
    still: 'r-pen', alt: 'A hand writing in a notebook with a blue pen',
    videos: [['Watch the film', 'yEu3Ax1HCYI']], shots: ['bus', 'school', 'door', 'ride'],
    story: [['The day before Republic Day', 'The teacher sets the homework. Subhas has not written a word.'], ['He asks his mother', '“It is nothing but whatever you are seeing and listening.”'], ['So he looks', 'From the bus he sees a tea stall, a crowd and a man talking politics, and he writes it all down.']],
    stills: [['r-desk', 'The boy writing at a school desk by a window'], ['r-board', 'Chalk writing on a blackboard: Profession? 26th Jan Republic Day'], ['r-window', 'The boy in silhouette, looking out of a bus window']],
    making: ['A two-minute film about one question', 'It starts and ends in a classroom. In between it goes out into the city: onto the bus, past the tea stall and into the crowd.'],
    credits: [['Written, directed and edited by', 'Yogendra Koyelada'], ['Visuals', 'Shanmukh Pilla'], ['Assistant director', 'Subham'], ['Subhas', 'Gowtham'], ['Teacher', 'Tharun'], ['Special thanks', 'Sri Rama Krishna School']],
  },
  {
    slug: 'the-day-before-diwali', title: 'The Day Before Diwali', year: 2021, length: '3:23', language: 'English and Telugu',
    line: 'A young man remembers the festival as he saw it as a child.',
    still: 'd-wheel', alt: 'A smiling boy looks through a gap, a curved line of light beside him',
    videos: [['Watch in English', 'SoQf4uG-tMg'], ['Watch in Telugu', 'IrWMMEAD_2k']], shots: ['terrace', 'under', 'sky', 'after'],
    story: [['The lights go up', 'The festival is still a day away, and the terrace is ready for it.'], ['The sky he remembers', 'He looks back at Diwali the way he saw it as a boy.'], ['What stays', 'The festival lasts a day. The memory lasts much longer.']],
    stills: [['d-smile', 'A boy grinning up at the camera'], ['d-wave', 'The boy laughing on a terrace, his hand a blur'], ['d-throw', 'The boy throwing his hand forward on the terrace']],
    making: ['Shot entirely on an iPhone SE', 'We made this in 2021 with a phone, a terrace and a story, and finished it in two languages.'],
    credits: [['Written, narrated and directed by', 'K. Yogendra'], ['Visuals and editing', 'Shanmukh Pilla'], ['Cast', 'Subham, Praveen'], ['Uga filmmakers', 'Varun Kumar Pilla']],
  },
];
