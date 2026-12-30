'use strict';
// All the words in the game live here.
const J = {
  tips: [
    'You cannot be arrested while sitting in a box.',
    'The car has a brake now. The cat has decided not to discuss it.',
    'A fish truck is a car. A police van is a car. Everything is a car.',
    'Everybody you hit is fine. They get up and write a review.',
    'You have already been fed. Tell no one.',
    'If you break something and leave the room, it was the dog.',
    'Pigeons are not afraid of traffic. Traffic is afraid of paperwork.',
    'Press Q to look innocent. It works on judges.',
    'Jump, then jump again in the air. That is a flip. It solves nothing. Do it anyway.',
    'All guns in this city are loaded with lunch.',
    'You can shoot from inside a box. Nobody ever suspects the box.',
    'Raccoons are not garbage. They are garbage professionals.',
    'The Vet does not run. The Vet has never needed to run.',
    'The police are dogs. If you have a tennis ball, you do not need a lawyer.',
    'No police dog has ever seen through a fake mustache.',
    'Five stars is the Vet. Do not find out what six stars is.',
    'If your mother comes, look innocent. Then do it again. She breaks.'
  ],
  slapped: ['DID THAT CAT JUST SLAP ME?', 'I came here to RETIRE!', "I'm ALLERGIC!", 'This is going on Yelp!', "I'm telling Nextdoor!", '...I respect it.', 'Do it again.', 'I have a podcast about this!', 'My chiropractor is gonna be SO happy!', 'I was having a GOOD day!', 'He looked me in the EYES!', "What did I DO?!", 'I am a PIG, sir! I mean... not me. My friend.', 'Is this about the couch?!', 'I am TELLING my HUMAN!', 'I just got GROOMED!'],
  carhit: ["DON'T CALL AN AMBULANCE! I CAN'T AFFORD IT!", "I'M OKAY! PLEASE DON'T BILL ME!", 'IS HE IN MY NETWORK?!', 'I HAVE A $9,000 DEDUCTIBLE!', 'A CAT IS DRIVING!', 'WHO GAVE HIM A LICENSE?!', 'WAS THAT A PIGEON ON THE GAS?!', "I'LL WALK IT OFF!", 'JUST PUT ICE ON IT!', 'CALL ME AN UBER! NOT AN AMBULANCE!'],
  pooped: ['Was that rain? ...Warm rain?', "It's supposed to be good luck!", 'I just washed this HEAD!', 'Oh no. It has a TEMPERATURE.', 'NOT THE HAIR!', 'I paid $19 to park here!', 'My therapist will hear about this!', 'Mayonnaise? ...It is NOT mayonnaise.'],
  aww: ['Awww!', 'Who is this LITTLE GUY?', "He's just a baby!", 'He would never hurt anyone!', 'Look at his little shirt!', 'I forgive him.'],
  stroll: ['Is it always 97 degrees here?', "I'm not lost. I'm exploring.", 'Rent is $4,000. The apartment is a chair.', "It's not the heat, it's the humidity.", 'I moved here for the taxes.', 'Did that pigeon just wink at me?', "I'll have a salad. ...With fries.", 'Seventeen dollars for a smoothie?', 'My human is home alone. He is a good boy.', 'I got a human from the shelter. He was free. Now he needs a dentist.', 'We had our human fixed. He is calmer now.', 'My human sleeps eight hours. EIGHT. In ONE day.'],
  owner: ['MY LEASE!', 'I STILL OWE $41,000 ON THAT!', 'MY KID IS— no wait, just my golf clubs!', 'THE FRENCH FRIES ARE STILL IN THERE!', 'YOU CAN\'T EVEN REACH THE PEDALS!', 'THE CHECK ENGINE LIGHT IS ON!'],
  karen: ['I want to speak to your OWNER.', 'That is NOT an HOA-approved cat!', 'I pay TAXES! Unlike you! You\'re a CAT!'],
  florida: ['BEST DAY OF MY LIFE!', 'DO IT AGAIN, LITTLE BUDDY!', "I LOVE THIS STATE!", 'HOLD MY LEASH!'],
  // the gator who takes him for a walk
  walkies: ["He's friendly! He's FRIENDLY!", "He's a rescue. From Tampa.", 'HEEL! Steve, HEEL!', 'Sorry! He never does this!', 'He is on a diet. Do NOT feed him.', 'I just wanted a goldfish.', 'Drop it! Steve! We do NOT eat that!', 'He had a bath yesterday. You cannot tell.'],
  headlines: ['FLORIDA MAN SLAPPED BY CAT, PROPOSES TO IT', 'FLORIDA MAN HIT BY CAR, ASKS CAR IF IT IS OKAY', 'FLORIDA MAN SAYS CAT "STARTED IT," CAT AGREES', 'FLORIDA MAN RUNS FOR MAYOR AGAINST CAT, LOSES', 'FLORIDA MAN AND GATOR NOW "JUST FRIENDS"', 'GATOR WALKS FLORIDA MAN, PICKS UP AFTER HIM', 'FLORIDA MAN IS HOUSE-TRAINED, SAYS GATOR. ALMOST.'],
  grandma: ['HONK! I mean SHOO!', 'I raised FOUR BOYS!', 'Not on MY sidewalk!', "I'm 84 and I have ALL DAY!", 'I buried three husbands and FIVE brooms!'],
  spray: ['NO. BAD.', 'We talked about this!', 'Down! DOWN!', 'Pew! Pew pew!'],
  officer: ['STOP! IN THE NAME OF THE PAW!', 'Suspect is... fluffy. Repeat, FLUFFY!', 'Put the paws where I can see them!', "He's got a pigeon! HE'S GOT A PIGEON!", 'I went to OBEDIENCE SCHOOL for this!', 'STOP! SIT! STAY! ...It works on me!', 'I can smell the CRIME! And a sandwich!'],
  busted: ['By a $4 laser pointer.', 'He walked in by himself.', 'The dot is still at large.', 'It was a very good dot.'],
  dot: ['Relax. My wife is a cat.', 'DEPLOY THE DOT!', 'He can\'t resist the dot. NO ONE can.', 'Dot! Dot! DOT!'],
  vet: ["Who's a good boy?", 'This will only be a little cold.', "It's just a check-up.", 'I have treats.', 'You\'ve gained weight, Don.', 'Let\'s get his temperature.'],
  box: [['Huh.', 'Just a box.'], ['Is that box... purring?', 'Boxes purr, Dave.'], ['That box has a tail.', "It's a modern box."], ['He was RIGHT HERE!', 'All I see is a box.'], ['The box blinked at me.', 'Go home, Dave.'], ['Should we look inside the box?', 'We\'d need a warrant.']],
  meanwhileDon: ['Don had been staring at a wall for 40 minutes.', 'Don was asleep. He is always asleep.', 'Don was yelling at an empty bowl. It was full.', 'Don was sitting on somebody\'s taxes.', 'Don was stuck behind a door he had asked to be opened.', 'Don was losing a fight with his own foot.'],
  meanwhileCoo: ['Coo-lio was fighting his own reflection. He was losing.', 'Coo-lio was dating a mop.', 'Coo-lio was building a nest out of parking tickets.', 'Coo-lio was eating a cigarette. He thinks it is a fry.', 'Coo-lio was walking to the beach. He can fly.', 'Coo-lio was explaining crypto to a seagull.'],
  bathed: ['Shampoo used: Lavender Betrayal', 'Cause of bath: an 84-year-old woman', 'He was told it was a car ride.', 'They used the word "fluffy."', 'Kevin took photos. Kevin SENT the photos.', 'Conditioner was involved.'],
  shooed: ['A child ran at him. That was all it took.', 'He was told to "get." He got.', 'He walked away. He forgot he had wings.'],
  coned: ['He can no longer see his crimes.', 'He gets great radio reception now.', 'Do not lick it. That is the whole point.'],
  texts: [
    ['Kevin', 'did you take my car'], ['Kevin', 'why does my credit card say BOXES x14'], ['Kevin', 'the neighbor says you are on the news'], ['Kevin', 'who is Coo-lio'], ['Kevin', 'i found 60% of grandpa'],
    ['Better Call Paw', 'Do NOT talk to the police. You can\'t talk. This is a very strong position.'], ['Better Call Paw', 'I am a real lawyer. I have a tie.'],
    ['Unknown number', 'pspspspsps'], ['Unknown number', 'this is NOT the police. pspsps'],
    ['Bruno (dog)', 'HI HI HI HI HI HI'], ['Bruno (dog)', 'ARE YOU OUTSIDE?? WITHOUT ME???'], ['Bruno (dog)', 'I ATE A SOCK. DO NOT TELL KEVIN'],
    ['Your bank', 'Did you spend $3,200 at JUST BOXES? Reply MEOW for yes.'], ['Mom', 'Your brother is a lap cat with a dental plan. Just saying.'], ['Mom', 'I saw a cat on the news. He was driving. He looked thin.'], ['K-9 Unit', 'Sir you left your wallet at the crime. We licked it. Come get it'], ['Steve (human)', 'my gator will not let me on the couch'], ['LickTok', 'You are trending under #WhoseCatIsThis']
  ],
  radio: [
    'Police describe the suspect as orange, armed with paws, and, quote, honestly kind of adorable.',
    'Traffic update. There is a cat driving. That is the update.',
    'Police say the suspect got away again. In other news, police found a really good stick.',
    'Lost human. Answers to Steve. No shirt. If found, please do not feed him after midnight. Or before.',
    'Is your human sad? He may only need a walk. This message was paid for by a gator.',
    'Knocking things off tables costs Americans four billion dollars a year. Cats responded: keep talking.',
    'This next song goes out to Kevin, who is still looking for Grandpa.',
    'Weather for tonight. Warm, with a one hundred percent chance of pigeon.',
    'Were you slapped by a cat? You may be entitled to compensation. You are not. But call anyway. Better Call Paw.',
    'You are listening to Coo FM. Our guest today is a pigeon. Sir, what is your new book about? ... Coo. ... Powerful.',
    'Is your human closing the bathroom door? What are they hiding? Tonight at eleven.',
    'Breaking news. A witness says the pigeon was, quote, pushing the gas with his whole body.'
  ],
  // Kevin's things, in the order of the best way around the block: what the label says, the price, and what Kevin says after
  things: [
    { id: 'latte', c: 9, l: 'Oat milk latte', x: 'That was NINE DOLLARS!' },
    { id: 'phone', c: 1199, l: 'Phone (his boss is on it)', x: "Boss? ...BOSS?! He says I'm fired." },
    { id: 'castle', c: 850, l: 'Castle, 6 months, 7,541 pieces', x: 'SIX MONTHS, Don! That was SIX MONTHS!' },
    { id: 'laptop', c: 2400, l: 'Laptop (11 years of work)', x: 'My novel! ...It was about a cat.' },
    { id: 'mom', c: 45, l: 'Mom', x: "MOM! ...It's a photo. It's okay. It's just a photo." },
    { id: 'doug', c: 12, l: 'Doug (sourdough, age 4)', x: 'DOUG! He was only FOUR!' },
    { id: 'taxes', c: 0, l: 'Taxes, due today', x: 'My TAXES! ...You know what? Thank you.' },
    { id: 'cake', c: 60, l: 'Cake that says HAPPY BIRTHDAY DON', x: 'That was for YOUR BIRTHDAY!' }
  ],
  // what Kevin shouts while he runs behind the vacuum with a bowl of salmon
  beg: ['DON! Your DINNER is READY!', "It's the EXPENSIVE one! Come BACK!", 'It was FOUR! MINUTES!', 'I said I was SORRY!', 'Is Grandpa IN there?!', "That's a six hundred dollar VACUUM!", "It's getting COLD, Don!", 'WHY is it so FAST?!'],
  // ---- guns, flips and raccoons
  shot: {
    any: ['Did that cat just SHOOT me?', 'I have been SHOT! ...With lunch!', 'He has a BANANA!', 'Who sold him that?!', 'I am hit! I am... kind of hungry.', 'This is a five-star neighborhood!', 'My insurance covers cats. NOT bananas!', 'Tell my human... to feed himself.', 'Worst food truck EVER!', 'I only came here for the beach!'],
    hair: ['Is this HAIR?!', 'It is WET! Why is it WET?!', 'There is a whole cat in this hairball!', 'It has a little tag on it!'],
    kib: ['Is this chicken flavor?', 'I am covered in KIBBLE!', 'My dog is going to LOVE me!', 'Crunchy! OW! Crunchy!'],
    stick: ['FISH STICKS?!', 'I am allergic to FISH!', 'Not again! Not FISH STICKS!', 'Where is the tartar sauce?!'],
    fry: ['Hot fries! HOT FRIES!', 'He forgot the ketchup!', 'Free fries! OW! Free fries!', 'I am on a DIET!'],
    sard: ['The fish is shooting FISH!', 'How is that even LEGAL?!', 'It smells like Tuesday!'],
    fish: ['Was that a GOLDFISH?!', 'A fish just blew up my LUNCH!', 'Is the fish okay?!', 'I saw my whole life! It was mostly parking!']
  },
  nanshot: ['I have a pan for that!', 'You call that a gun, sonny?', 'Needs SALT!', 'I caught worse in the war!'],
  vetshot: ['Thank you. I will send this to the lab.', 'You need more fiber, Don.', 'Nice shot. Now open your mouth.'],
  // the one who was shot, and his partner
  boxshot: [['The BOX shot me!', 'Boxes do not shoot, Dave!'], ['That box has a GUN!', 'It has a permit, Dave.'], ['I have been shot by FURNITURE!', 'Did you say please?']],
  fishfly: ['Wheeeee!', 'For freedom!', 'I regret this!', 'Tell my bowl I love it!'],
  fish: ['Again! Again!', 'Where am I? Who are you?', 'Worth it.', 'I forgot why we did that.', 'I have a wife. I think.', 'Is this the ocean? It is very dry.'],
  dogs: ['BAD DOG', 'WHO IS A GOOD TARGET', 'SIT. STAY. FALL.', 'WOOF (his last)', 'NO MORE BALL'],
  ketchup: ['I am hit! I am... is this ketchup?', 'Tell Kevin... to buy the good food.', 'It is just a condiment. Walk it off.', 'My shirt! This is dry clean only!'],
  wow: ['WOW!', 'Did you SEE that?!', 'Ten out of ten!', 'My cat can barely find the stairs!', 'Is he single?', 'Somebody sign that cat!', 'That was BEAUTIFUL!'],
  landed: ['I meant to do that.', 'Sunglasses. Now.', 'Nobody clap. Okay. One clap.', 'And I did not even stretch.'],
  flopped: ['The ground attacked me.', 'Cats always land on their feet. Not today.', 'I was tired. I lay down.', 'Delete that.'],
  flop: ['0 points. He landed on his face.', 'Cats always land on their feet. This one has questions.', 'The ground won.', 'Medical bill: $6,000'],
  nana: ['4', '6', '9', 'Too thin', '8', 'Where are his pants?', '3', '7'],
  coon: ['Eat ketchup!', 'This is for the trash!', 'Squirt squirt!', 'You look like a snack!', 'I have not slept since March!'],
  coonhit: ['My good ear!', 'Ow! That was my eating hand!', 'Hey! I just washed that!', 'Is that a FISH STICK?'],
  coondown: ['Tell my trash I love her!', 'I might have RABIES! I am not sure!', 'We were going to SHARE!', 'I am too pretty for this!', 'Everything is spinning! I like it!'],
  coonbye: ['I am telling my MOM!', 'I quit! I am going to be a squirrel!', 'I need to lie down in something wet!'],
  coonbox: ['Ooh. A box. Is it trash?', 'Where did he go?', 'Can I have that box?'],
  rhonda: ['Come to MAMA!', 'I am going to WEAR you!', 'Hold my curlers!'],
  lid: ['Nice try, Fluffy!', 'I ate off this lid!', 'Not on MY lid!'],
  coach: ["LEFT! He's slow on his LEFT!", "I RAISED him! He can't catch!", 'FASTER! He runs like his MOTHER!', 'Eighty-one years I waited for this!', 'THAT is my boy! The CAT, Kevin!'],
  water: ['Don does not do water. It is in his contract.', 'No. Absolutely not. Never.', 'The ocean and Don are not speaking.'],
  crimes: {
    slap10: ['Ten slaps', 'Ten counts of paw. No remorse.'], roomba: ['Grand theft Roomba', 'He did not steal it. He was promoted.'], box: ['Boxed', 'The perfect crime. The perfect fit.'], ocean: ['Parked in the ocean', 'It had a spot right there.'],
    florida: ['Assault on a Florida Man', 'He said thank you.'], bath: ['First bath', 'We do not talk about it.'], stunt: ['Insane stunt bonus', 'The cat screamed the whole time.'], gang: ['Forty pigeons, no plan', 'Technically a parade.'],
    hydrant: ['Water crimes', 'He is afraid of what he has done.'], nip: ['Definitely oregano', 'He can hear colors. They are all orange.'], million: ['$50,000 in damages', 'Kevin has fainted.'], gary: ['The gnome incident', 'His name was Gary. He had a family.'], cop: ['Slapped an officer', 'Resisting a rest.'],
    gun: ['Armed with fruit', 'The banana was loaded.'], boxshot: ['Drive-by boxing', 'The box had no comment.'], juggle: ['Juggling people', 'The circus called. They want their act back.'], rpg: ['Fish crimes', 'The goldfish does not remember it.'], coons: ['Gang war', 'It was about shrimp.'], flip: ['Doing a flip', 'For no reason at all.'], combo: ['Showing off', 'In the first degree.'],
    fetch: ['Bribing an officer', 'With a ball. Case closed.'], stache: ['Identity theft', 'The identity was a mustache.'], viral: ['Going viral', 'Not the kind the Vet can fix.'], mom: ['Wanted by his mother', 'The only law he respects.'], air: ['Shot down air support', 'The pilot is a good boy. He is fine.'], hamster: ['Robbed back', 'He got 35 cents. It was a good day.'], goat: ['Stole a car, got a goat', 'He was on it. He is still on it.']
  },
  hints: { slap10: 'Slap ten people', roomba: 'Ride a vacuum cleaner', box: 'Hide in a box. They will look at the box', ocean: 'Park a car in the ocean', florida: 'Meet the man on the leash', bath: 'Get clean', stunt: 'Drive off a ramp', gang: 'Call forty pigeons', hydrant: 'Ask a hydrant for a lift', nip: 'Find the oregano', million: 'Break $50,000 of things', gary: 'Meet Gary the gnome', cop: 'Slap a police dog', gun: 'Shoot a banana', boxshot: 'Shoot from inside a box', juggle: 'Keep somebody in the air', rpg: 'Fire a goldfish', coons: 'Win a war about shrimp', flip: 'Do a flip', combo: 'Do too many flips', fetch: 'Slap a tennis ball near a dog', stache: 'Buy a new face', viral: 'Get 3 million views', mom: 'Six stars. Then be cute', air: 'Bring down a helicopter', hamster: 'Win against a tiny fork', goat: 'Steal a car with a goat on it' },
  // ---- the police are dogs
  ball: ['BALL! BALL! BALL!', 'Is that a BALL?!', 'MINE! MINE! MINE!', 'I am on DUTY! But BALL!'],
  gotit: ['Got it! ...Lost it! Got it!', 'BEST! CRIME! EVER!', 'Throw it! No take! Only throw!'],
  wait: ['Wait. What was I doing?', 'I had a job. I think it was a cat.', 'Nobody tell the captain.', 'Okay. Okay. Focus. Cat.'],
  leaf: ['False alarm. It was a mailbox.', 'It was a leaf. A FAST leaf.', 'It got away. They always get away.'],
  stached: ['He is now a different cat. Or a man.', 'It is not even straight.', 'The law has no answer to this.', 'His own mother would not... okay. She would.'],
  mustache: [['Good evening, sir.', '*Good evening, officer. I am a man.'], ['Have you seen an orange cat?', '*No. But I hear he is very handsome.'], ['Nice mustache, sir.', '*Thank you. I was born with it.'], ['We want a cat WITHOUT a mustache.', 'So it is not him, Dave.'], ['He smells like a cat.', 'He smells like a GENTLEMAN, Dave.'], ['Stay safe, sir. There is a cat out there.', '*In this city? Terrible.']],
  // ---- everybody films
  tok: {
    users: ['BrendaDoesBrunch', 'JustAGoose', 'NotAPhishingShark', 'HamsterDad85', 'LlamaDelRey', 'xX_Moo_Xx'], say: ['WORLDSTAR! I mean... are you okay?', 'I am filming this!', 'This is going on LICKTOK!', 'Do it again! The light was bad!', 'Nobody help him! It is CONTENT!'], done: ['And... posted!', 'I am FAMOUS!', 'Wait. I had it on selfie.'],
    any: ['orange cat does crime (gone wrong)', 'POV: you came here for brunch', 'why is he like this #orangecat'], trick: ['he did a FLIP and nobody asked #blessed', 'my cat: falls off couch. this cat:', 'rate his landing 1 to 10'], crash: ['cat reviews car (0 stars)', 'insurance hates this one simple cat', 'he does not have a license #fyp'], slap: ['SLAP CAM (free therapy)', 'he chose violence #mood', 'local cat ends man'], poop: ['bird does his business. business is good', 'free hair mask #skincare', 'it is good luck they said'], mom: ['HIS MOM CAME #storytime', 'the funeral is Sunday', 'she used the FULL NAME'], air: ['who gave dogs a helicopter', 'air bud is not ok', 'POV: gravity']
  , chat: [['kevin_the_golden', 'that is my roommate'], ['kevin_the_golden', 'is that my SHIRT'], ['mom', 'Donald.'], ['mom', 'Why is he so thin'], ['FBI_official', 'Which street is this'], ['steve_human', 'nice'], ['susan_the_plant', '...'], ['bettercallpaw', 'Do not post this. Also call me'], ['mayor_rich', 'This is not my city'], ['bruno_dog', 'HI HI HI'], ['bruno_dog', 'IS THERE A BALL'], ['crypto_carl', 'buy my coin'], ['the_vet', 'I see you'], ['goose84', 'In my day we just honked'], ['anon', 'the pigeon did it'], ['anon', 'orange cats share one brain cell. not his turn'], ['llama_brad', 'first'], ['llama_brad', 'MY LEASE'], ['raccoon4life', 'is he eating that'], ['sheldon_9lives11', 'first']] },
  // ---- his mother
  mom: ['You told me you were at the LIBRARY!', 'Your brother has a DENTAL PLAN!', 'I gave you NINE lives! And THIS is what you do?!', 'Is that a BANANA? Do you even EAT?', 'You never CALL!', 'I carried you by the NECK for eight weeks!', 'Wait until your father hears! WHEREVER he is!', 'Stand up STRAIGHT when you do a crime!'],
  momfar: ['Do NOT walk away from me!', 'I know all your hiding places, Donald!', 'I am not DONE!'],
  grounded: ['No crime for two weeks. No TV. No tuna.', 'She used the wet thumb. On his face. In public.', 'She told the police about his baby pictures.', 'She called him "Donnie." The whole city heard it.'],
  // ---- the helicopter
  pilot: ['WHO IS A BAD BOY? YOU ARE!', 'DROP IT! DROP THE CITY!', 'I CAN SEE MY HOUSE! HI, MOM!', 'THIS IS THE BEST CAR WINDOW EVER!', 'PUT YOUR PAWS UP! NO! THE OTHER PAWS!'],
  pilotlost: ['I SEE A BOX! GOOD BOX!', 'HE IS GONE! CHECK THE SMELL!', 'THE CAT IS NOW A BOX! I REPEAT! A BOX!'], pilothit: ['HEY! I just had this WASHED!', 'WHO THROWS FOOD AT A DOG?! ...Do it again!', 'I am TELLING!'],
  // ---- things that happen here
  why: [['Why am I crossing the road?', 'To get away from that QUESTION.'], ['I am going to the other side.', 'It is the same. It is the SAME over here!'], ['Everybody asks why I cross.', 'Nobody asks HOW I am.'], ['Do not ask me why.', 'My therapist said I should stop running. So I walk.'], ['The rent is cheaper over there!', 'It is NOT cheaper over here!'], ['I left the egg on that side!', 'Or did it come first?']],
  mug: ['Give me all your CHEESE!', 'I am NOT small! I am FAR AWAY!', 'I have done TIME! In a WHEEL!', 'Do not make me use the FORK!'],
  goat: ['I am the G.O.A.T. It is on my card.', 'This is my mountain now.', 'I can see your bald spot from here.', 'No, I do not know whose car this is.'], goatride: ['Is this an UBER?', 'Turn left. My GYM is left.', 'I am giving you FOUR stars!', 'I did NOT say stop!'], goatfall: ['I have FALLEN! From GRACE!', 'ONE STAR!', 'I meant to do that. I am a GOAT!'],
  spent: { cone: 'Traffic cone', trash: 'Trash can', hydrant: 'Fire hydrant', mail: 'Federal mailbox', meter: 'Parking meter', flamingo: 'Lawn flamingo', ball: 'Beach ball', tennis: 'Tennis ball (evidence)', scooter: 'Rental scooter', pot: 'Plant (her name was Susan)', chair: 'Chair', table: 'Table', lounger: 'Sun lounger', umbrella: 'Umbrella', news: 'Free newspapers', melon: 'Innocent watermelon', gnome: 'Gary the gnome', sign: 'Stop sign (ironic)', crate: 'Fragile. VERY fragile.' }
};
