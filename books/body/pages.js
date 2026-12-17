// MY AMAZING BODY: ten pages. A boy and a girl take turns. Each page is one big
// picture on its own layer over the stage (assets/js/page.js, the rocketcat
// pattern); a divider (assets/js/xray.js) slides from the outside to an x-ray of
// the inside; tags open short facts; small animations (assets/js/anim.js) show
// each part working.
//
// Positions (tag anchors x, y) are in the 1024 px coordinates of the reference
// pictures (tools/cut/body.json); they are estimates, tuned by eye.
// side: 'out' = a tag about the outside, 'in' = about the inside, 'any' = always.
(function () {
  'use strict';
  // prerender ON: page.js builds the next page's layer hidden and shows it at the turn
  window.BOOK_KEEP_PREV = false;   // the layer is rebuilt on a turn back anyway
  const T = (label, x, y, side, fact, at) => ({ label, x, y, side, fact, at });   // at: 'l' | 'r' pins the tag to one side
  const PAGES = [
    {
      title: 'My Amazing Body',
      body: 'Hello! We are a boy and a girl. Our bodies run, jump, think and grow. Turn the page and peek inside!',
      alt: 'A smiling boy in a blue T-shirt and a smiling girl in a yellow T-shirt stand side by side, arms open.',
      figs: [
        { kid: 'boy', anim: 'hello', tags: [
          T('Happy', 540, 470, 'out', 'When you feel happy, your face smiles all by itself. Smiles are catching: smile at a friend and see!'),
          T('Growing', 560, 760, 'out', 'Kids grow taller every year, mostly while they sleep!')] },
        { kid: 'girl', anim: 'hello', tags: [
          T('Feelings', 490, 480, 'out', 'Happy, sad, cross or scared: all feelings are OK. Your face and body show how you feel.', 'l'),
          T('Hair', 470, 120, 'out', 'Hair keeps your head warm. It grows a little bit every day, even while you sleep.')] }
      ]
    },
    {
      title: 'My Face',
      body: 'My face can see, hear, smell, taste and smile. Slide the line to look inside my head!',
      alt: 'The girl\u2019s face up close. Inside: her brain under the skull and the curly inner ears.',
      figs: [{ kid: 'head', xray: 'girl-head-inside', anim: 'face', tags: [
        T('Eyes', 392, 467, 'out', 'Your eyes see colours, shapes and light. Blinking keeps them clean and wet.'),
        T('Nose', 500, 545, 'out', 'Your nose smells flowers and cookies. It also warms the air you breathe in.'),
        T('Mouth', 470, 632, 'out', 'You taste, talk and smile with your mouth. Your tongue can tell sweet from sour.'),
        T('Brain', 600, 270, 'in', 'Your brain sits safe inside your hard skull. It is where you think and feel.'),
        T('Seeing', 617, 467, 'in', 'Light goes into the dark middle of your eye. Your brain turns it into a picture.'),
        T('Inner ear', 768, 527, 'in', 'Deep in your ear is a tiny curly tube. It helps you hear and keeps your balance.')
      ] }]
    },
    {
      title: 'Arms, Legs and Skin',
      body: 'Arms reach and hug. Legs walk, run and jump. Skin covers me from my head to my toes.',
      alt: 'The boy stands with his arms open. Tags point to his hands, elbows, knees, feet and skin.',
      figs: [{ kid: 'boy', anim: 'wave', tags: [
        T('Hands', 290, 652, 'any', 'Your hands can grab, hold, clap and wave. They are busy all day long!'),
        T('Fingers', 735, 652, 'any', 'Each hand has five fingers: four fingers and a thumb. Your thumb can touch every other finger, so you can pick up tiny things.'),
        T('Elbow', 680, 560, 'any', 'Your elbow is the bendy place in the middle of your arm.'),
        T('Skin', 360, 540, 'any', 'Skin is like a soft coat. It keeps germs out, feels hot and cold, and heals when you get a scrape.'),
        T('Knees', 560, 830, 'any', 'Your knees bend so you can sit, climb and jump.'),
        T('Feet', 430, 935, 'any', 'Your feet carry you everywhere. Your toes help you keep your balance.')
      ] }]
    },
    {
      title: 'My Skeleton',
      body: 'A grown-up has 206 bones. Kids have even more, because some bones join together as we grow. Bones hold me up and keep my soft insides safe.',
      alt: 'The girl with an x-ray of her skeleton: skull, ribs, backbone, hips and the bones of her arms and legs.',
      figs: [{ kid: 'girl', xray: 'girl-skeleton', anim: 'skeleton', tags: [
        T('Standing tall', 470, 560, 'out', 'Your bones hold you up, like the poles of a tent. Without them you would flop like a jelly!'),
        T('Growing', 560, 860, 'out', 'Your bones grow as you grow. Milk, cheese and running about help make them strong.'),
        T('Skull', 512, 175, 'in', 'Your skull is a hard helmet of bone. It keeps your brain safe.'),
        T('Ribs', 465, 470, 'in', 'Your ribs make a bendy cage around your heart and lungs.'),
        T('Backbone', 520, 560, 'in', 'Your backbone is a stack of small bones. It lets you bend and twist.'),
        T('Hand bones', 293, 613, 'in', 'Each of your hands has 27 little bones. That is why fingers can do so much!'),
        T('Finger bones', 735, 625, 'in', 'Each finger has 3 small bones and your thumb has 2. That makes 14 finger bones in one hand.'),
        T('Thigh bone', 555, 760, 'in', 'The bone in your thigh is the longest and strongest bone in your body.')
      ] }]
    },
    {
      title: 'Heart and Blood',
      body: 'Thump-thump! My heart pumps blood all around my body. In my lungs the blood picks up oxygen, and my heart sends it everywhere.',
      alt: 'The boy with an x-ray of his heart in the middle of his chest and red and blue blood vessels in his arms and legs.',
      figs: [{ kid: 'boy', xray: 'boy-heart', anim: 'heart', tags: [
        T('Pulse', 330, 600, 'out', 'Press two fingers gently on the inside of your wrist. That little bump-bump is your heartbeat!'),
        T('Feelings', 560, 450, 'out', 'When you are excited or scared, your heart beats faster. When you rest, it slows down.', 'l'),
        T('Heart', 505, 480, 'in', 'Your heart is a strong muscle about as big as your fist. It beats all day and all night.'),
        T('Oxygen', 445, 445, 'in', 'Blood goes to your lungs to pick up oxygen from the air you breathe in. Blue blood in the picture has used its oxygen, red blood is full of it.'),
        T('Red tubes', 345, 565, 'in', 'These tubes carry blood full of fresh air from your heart to every part of you.'),
        T('Blue tubes', 548, 800, 'in', 'These tubes bring blood back to your heart. Real blood is always red; pictures show it blue.')
      ] }]
    },
    {
      title: 'Breathing',
      body: 'Breathe in, breathe out. My lungs fill with air and take in oxygen, the part of air my body needs.',
      alt: 'The girl with an x-ray of her windpipe and her two pink lungs in her chest.',
      figs: [{ kid: 'girl', xray: 'girl-lungs', anim: 'lungs', tags: [
        T('Nose', 512, 290, 'any', 'Air goes in through your nose. Tiny hairs inside catch the dust.'),
        T('Chest', 560, 470, 'out', 'Put your hands on your chest and breathe in deeply. Can you feel it go up and out?'),
        T('Feelings', 470, 520, 'out', 'When you feel cross or scared, take three slow breaths. It helps you feel calm again.', 'l'),
        T('Windpipe', 512, 400, 'in', 'Your windpipe is a tube that takes air down to your lungs.'),
        T('Lungs', 455, 480, 'in', 'Your two lungs are soft and spongy. They fill up like balloons when you breathe in.'),
        T('Diaphragm', 560, 572, 'in', 'A flat muscle under your lungs. It pulls down to help you breathe in.')
      ] }]
    },
    {
      title: 'Where Food Goes',
      body: 'Crunch, munch, gulp! Food takes a long trip through my tummy. My body keeps the good bits to help me grow.',
      alt: 'The boy with an x-ray of his food pipe, stomach, liver and curly intestines.',
      figs: [{ kid: 'boy', xray: 'boy-digestion', anim: 'food', tags: [
        T('Mouth', 512, 325, 'any', 'Your teeth chop food into small bits. Spit makes it soft and slippery.'),
        T('Hungry', 560, 560, 'out', 'A rumbly tummy is your body saying: time to eat! Fruit and vegetables give you lots of energy.'),
        T('Water', 470, 360, 'out', 'Your body needs water every day. Drink a glass when you are thirsty, after you play.'),
        T('Food pipe', 512, 410, 'in', 'A tube that squeezes food down to your stomach. It works even upside down!'),
        T('Liver', 470, 470, 'in', 'Your liver is your biggest inside part. It cleans your blood and stores energy.'),
        T('Stomach', 550, 482, 'in', 'Your stomach is a stretchy bag. It mashes food into a thick soup.'),
        T('Intestines', 500, 580, 'in', 'A long, curly tube that takes the good bits from food into your blood. Stretched out, it is as long as a car!')
      ] }]
    },
    {
      title: 'Brain and Nerves',
      body: 'My brain is the boss of my body. It sends messages along my nerves, super fast. Wiggle your fingers!',
      alt: 'The girl with an x-ray of her brain and the thin nerves running down her back, arms and legs.',
      figs: [{ kid: 'girl', xray: 'girl-brain', anim: 'brain', tags: [
        T('Thinking', 470, 150, 'out', 'Every thought, idea and dream happens in your head. Your brain is busy all day long.', 'l'),
        T('Feelings', 560, 280, 'out', 'Your brain makes your feelings too: happy, sad, cross or excited. Talking about them helps.', 'l'),
        T('Touch', 293, 613, 'out', 'Your fingertips feel hot, cold, soft and rough. They send the message to your brain.'),
        T('Brain', 512, 172, 'in', 'Your brain thinks, remembers and dreams. It is busy even when you sleep.'),
        T('Spinal cord', 512, 470, 'in', 'A thick bundle of nerves inside your backbone. It carries messages up and down.'),
        T('Nerves', 360, 550, 'in', 'Nerves are thin threads, like tiny wires. They carry messages to and from your brain.'),
        T('Feeling', 555, 770, 'in', 'Step on something prickly and your nerves tell your brain right away. Ouch!')
      ] }]
    },
    {
      title: 'Muscles',
      body: 'I have more than 600 muscles! They pull on my bones so I can walk, jump and wave. A smile alone uses about 12!',
      alt: 'The boy with an x-ray of the red muscles of his arms, chest, tummy and legs.',
      figs: [{ kid: 'boy', xray: 'boy-muscles', anim: 'muscles', tags: [
        T('Smile', 540, 300, 'any', 'Your face has more than 40 small muscles. A big smile uses about 12 of them, all working together!'),
        T('Strong', 330, 560, 'out', 'Every time you lift, push or climb, your muscles get a little bit stronger.'),
        T('Jump', 560, 800, 'out', 'To jump, the big muscles in your legs pull hard all at once. Boing!'),
        T('Arm muscles', 390, 495, 'in', 'Bend your arm and feel it. Your muscle gets short and hard as it pulls.'),
        T('Chest', 560, 440, 'in', 'Your chest muscles help you hug, push and throw.'),
        T('Tummy', 512, 560, 'in', 'Your tummy muscles help you sit up and stand straight.'),
        T('Leg muscles', 470, 740, 'in', 'Your leg muscles are big and strong. They help you run, jump and kick a ball.')
      ] }]
    },
    {
      title: 'All Together',
      body: 'Bones, muscles, heart, lungs, brain and tummy all work together, every day. Eat well, play and sleep: take care of your amazing body!',
      alt: 'The boy and the girl side by side, half x-ray: his heart and blood vessels, her skeleton.',
      figs: [
        { kid: 'boy', xray: 'boy-heart', anim: 'heart', tags: [T('Play', 545, 760, 'out', 'Running, jumping and playing keep your heart, lungs and muscles strong.'), T('Heart', 505, 480, 'in', 'About 100 beats every minute for a child, more when you run!')] },
        { kid: 'girl', xray: 'girl-skeleton', anim: 'skeleton', tags: [T('Sleep', 490, 470, 'out', 'Kids need about 10 to 13 hours of sleep. Your body grows and fixes itself while you sleep.'), T('Bones', 555, 760, 'in', 'Your bones keep growing until you are grown up.')] }
      ]
    }
  ];
  // reading order: muscles right after the skeleton; the kids still take turns
  // (girl, boy, girl, boy ...): face, arms, skeleton, muscles, breathing, heart, brain, food
  const ORDER = ['My Amazing Body', 'My Face', 'Arms, Legs and Skin', 'My Skeleton', 'Muscles',
    'Breathing', 'Heart and Blood', 'Brain and Nerves', 'Where Food Goes', 'All Together'];
  PAGES.sort((a, b) => ORDER.indexOf(a.title) - ORDER.indexOf(b.title));
  window.BODY_PAGES = PAGES;
  window.BOOK_PAGES = PAGES.map((p, i) => ({
    title: p.title, body: p.body, layout: 'popup',
    build: () => window.buildBody(i)
  }));
})();
