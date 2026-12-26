// The three films. Facts come from each film and its YouTube description.
export const films = [
  {
    slug: 'kibo', title: 'Kibo', year: 2022, length: '7:52', language: 'Telugu',
    line: 'A boy builds a kite, gives it eyes, and it talks back.',
    still: 'k-rest', alt: 'A boy sits against a wall beside a kite with two large eyes', shape: 'kite',
    videos: [['Watch the film', 'hjrs6d-lBlE']],
    beats: [
      { shape: 'eyes', h: 'First, two circles.', p: 'He draws them on white paper, cuts them out and colours in the middle.', still: 'k-eye', alt: 'Hands cutting a circle out of white paper', side: 1 },
      { shape: 'kite', h: 'Held up to the window, it looks back.', p: 'Paper, a bent stick and some tape. Now it has a face, and a voice.', still: 'k-wake', alt: 'The kite glowing against a window, with the boy in silhouette', side: -1 },
      { shape: 'sky', h: 'On the roof, it flies.', p: 'All that is left is the string, the wind and the two of them.', still: 'k-sky', alt: 'A tiny kite against a wide cloudy sky', side: 1 },
      { shape: 'reel', h: 'Then the string breaks.', p: 'The kite is gone, and he is left with the reel.', still: 'k-reel', alt: 'A kite reel lying alone on a rooftop', side: -1, turn: 0.55, tilt: 0.15 },
    ],
    making: { h: 'The lead actor was made on the bedroom floor.', p: 'Kibo is a real kite, and the film shows it being made: the circles for the eyes, the glue, the bent stick, the tape. We shot it at home and on a rooftop, with one boy on screen and Yogendra as the voice of the kite.', still: 'k-look', alt: 'The boy seen from above, tying the finished kite' },
    credits: [['Directed by', 'Shanmukh Pilla and Varun Kumar Pilla'], ['The boy', 'S. Durga Sharan'], ['Voice of the kite', 'K. Yogendra'], ['Crew', 'P. Sriram, M. Rohit, K. Sriram'], ['Thanks to', 'Hanesh']],
  },
  {
    slug: 'repati-bharatham', title: 'Repati Bharatham', telugu: 'రేపటి భారతం', english: 'Tomorrow’s India', year: 2022, length: '2:01', language: 'Telugu with English subtitles',
    line: 'A boy forgets his homework. The question was India.',
    still: 'r-pen', alt: 'A hand writing in a notebook with a blue pen', shape: 'notebook',
    videos: [['Watch the film', 'yEu3Ax1HCYI']],
    beats: [
      { shape: 'board', h: 'Tomorrow is Republic Day.', p: 'The teacher writes it on the board. Subhas has not done his homework.', still: 'r-board', alt: 'Chalk writing on a blackboard: Profession? 26th Jan Republic Day', side: 1 },
      { shape: 'door', h: 'He asks his mother what India is.', p: '“It is nothing but whatever you are seeing and listening.”', side: -1, size: 0.84 },
      { shape: 'bus', h: 'So he looks out of the bus.', p: 'A tea stall. A crowd crossing the road. Someone asking for change. A man on the phone, talking politics.', still: 'r-window', alt: 'The boy in silhouette, looking out of a bus window', side: 1, turn: -0.28, size: 0.86 },
      { shape: 'notebook', h: 'And he writes down what he sees.', p: 'By the time he is back in class, he has an answer.', still: 'r-desk', alt: 'The boy writing at a school desk by a window', side: -1, tilt: -0.75, turn: 0.2 },
    ],
    making: { h: 'A two-minute film about one question.', p: 'It starts and ends in a classroom. In between it goes out into the city: onto the bus, past the tea stall, into the crowd. The blue in this whole website is taken from the pen he writes with.', still: 'r-pen', alt: 'The blue pen on the page' },
    credits: [['Written, directed and edited by', 'Yogendra Koyelada'], ['Visuals', 'Shanmukh Pilla'], ['Assistant director', 'Subham'], ['Subhas', 'Gowtham'], ['Teacher', 'Tharun'], ['Thanks to', 'Sri Rama Krishna School']],
  },
  {
    slug: 'the-day-before-diwali', title: 'The Day Before Diwali', year: 2021, length: '3:23', language: 'English and Telugu',
    line: 'He remembers the festival as he saw it when he was small.',
    still: 'd-wheel', alt: 'A smiling boy looks through a gap, a curved line of light beside him', shape: 'sparkler',
    videos: [['Watch in English', 'SoQf4uG-tMg'], ['Watch in Telugu', 'IrWMMEAD_2k']],
    beats: [
      { shape: 'burst', back: true, h: 'Memory runs backwards.', p: 'The light, the noise and the smoke are pulled back into one spark.', side: 1 },
      { shape: 'face', h: 'And there he is.', p: 'The boy he used to be, with a grin too big for the frame.', still: 'd-smile', alt: 'A boy grinning up at the camera', side: -1, gain: 0.5 },
      { shape: 'ring', back: true, h: 'A line of light.', p: 'It is the only bright thing in the shot, and it is enough.', still: 'd-wheel', alt: 'The boy beside a curved line of light', side: 1, turn: 0.35 },
      { shape: 'sparkler', h: 'One terrace, one afternoon.', p: 'Childhood, the way it stays with you: in black and white, and always in motion.', still: 'd-wave', alt: 'The boy laughing on a terrace, his hand a blur', side: -1 },
    ],
    making: { h: 'Shot from start to finish on an iPhone SE.', p: 'This was 2021. We had a phone, a terrace and a story, and that was enough to finish a film in two languages.', still: 'd-throw', alt: 'The boy throwing his hand forward on the terrace' },
    credits: [['Written, narrated and directed by', 'K. Yogendra'], ['Visuals and editing', 'Shanmukh Pilla'], ['Cast', 'Subham, Praveen'], ['Uga filmmakers', 'Varun Kumar Pilla']],
  },
];
