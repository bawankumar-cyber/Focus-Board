/* Focus Board — Class 12 Arts Question Bank: English (Rainbow Part-2 + Story of English) & Home Science
 * Loaded right after class_switcher.js — merges cleanly into allQuestions without touching existing 4 subjects.
 */
(function () {
  "use strict";
  if (typeof allQuestions === "undefined" || !allQuestions) return;

  function setQs(subject, chapter, list) {
    if (!allQuestions[subject]) allQuestions[subject] = {};
    allQuestions[subject][chapter] = list;
  }

  /* ================= CLASS 12 ENGLISH: PROSE (11 Chapters) ================= */
  setQs("English", "Prose 1: Indian Civilization and Culture", [
    { q: "Who wrote 'Indian Civilization and Culture'?", options: ["Dr. Zakir Hussain", "Mahatma Gandhi", "Manohar Malgonkar", "Martin Luther King Jr."], answer: 1 },
    { q: "According to Mahatma Gandhi, civilization is that mode of conduct which points out to man:", options: ["The path of wealth", "The path of duty", "The path of luxury", "The path of power"], answer: 1 },
    { q: "Gandhiji's autobiography is titled:", options: ["Discovery of India", "My Experiments with Truth", "Hind Swaraj", "Gitanjali"], answer: 1 },
    { q: "Which ancient civilization is still alive according to Gandhiji?", options: ["Roman", "Greek", "Indian", "Babylonian"], answer: 2 },
    { q: "According to Gandhiji, 'Mind is a restless _____'.", options: ["Bird", "River", "Lion", "Tree"], answer: 0 },
    { q: "Our ancestors set a limit to our indulgences because happiness is largely a _____ condition.", options: ["Physical", "Mental", "Financial", "Social"], answer: 1 },
    { q: "European civilization is suited for:", options: ["India", "Europeans", "China", "Africa"], answer: 1 },
    { q: "Simple living and high thinking is the base of:", options: ["Western civilization", "Indian civilization", "Modern machines", "Urban life"], answer: 1 },
    { q: "Mahatma Gandhi was born in:", options: ["1865", "1869", "1875", "1880"], answer: 1 },
    { q: "The Gujarati equivalent for civilization means:", options: ["Good conduct", "Rich food", "Big cities", "Fast travel"], answer: 0 }
  ]);

  setQs("English", "Prose 2: Bharat Is My Home", [
    { q: "Who delivered the speech 'Bharat Is My Home'?", options: ["Mahatma Gandhi", "Dr. Zakir Hussain", "Dr. Rajendra Prasad", "Jawaharlal Nehru"], answer: 1 },
    { q: "Dr. Zakir Hussain took oath as the _____ of India in 1967.", options: ["Prime Minister", "President", "Governor", "Chief Justice"], answer: 1 },
    { q: "Before becoming President, Dr. Zakir Hussain served as Governor of:", options: ["Uttar Pradesh", "Bihar", "Maharashtra", "West Bengal"], answer: 1 },
    { q: "What did Dr. Zakir Hussain call the prime instrument of national purpose?", options: ["Industry", "Education", "Army", "Trade"], answer: 1 },
    { q: "Dr. Radhakrishnan brought to the Presidency a:", options: ["Mental equipment & scholarship", "Military rule", "Business plan", "Foreign policy"], answer: 0 },
    { q: "According to Dr. Zakir Hussain, the whole of Bharat is his:", options: ["Office", "Home", "Garden", "School"], answer: 1 },
    { q: "The past is not dead and static; it is:", options: ["Lost forever", "Alive and dynamic", "Dangerous", "Unimportant"], answer: 1 },
    { q: "Dr. Zakir Hussain talks about two aspects of work: individual and:", options: ["Financial", "Social", "Political", "Religious"], answer: 1 },
    { q: "Power should be used only for:", options: ["Personal gain", "Moral purposes", "Revenge", "Show off"], answer: 1 },
    { q: "Dr. Zakir Hussain was born in:", options: ["1897", "1902", "1910", "1920"], answer: 0 }
  ]);

  setQs("English", "Prose 3: A Pinch of Snuff", [
    { q: "Who wrote 'A Pinch of Snuff'?", options: ["Manohar Malgonkar", "Bertrand Russell", "Shiga Naoya", "H.E. Bates"], answer: 0 },
    { q: "Who is the main comic character in 'A Pinch of Snuff'?", options: ["Ratiram", "Nanukaka", "Sohanlal", "Barkat Ali"], answer: 1 },
    { q: "Nanukaka was the narrator's:", options: ["Uncle (maternal)", "Father", "Brother", "Friend"], answer: 0 },
    { q: "Nanukaka came to Delhi to meet:", options: ["A doctor", "Some ministers", "A teacher", "A lawyer"], answer: 1 },
    { q: "The narrator worked as an Under-Secretary on:", options: ["Permanent basis", "Probation", "Contract", "Deputation"], answer: 1 },
    { q: "What did Nanukaka take out from his silver snuffbox?", options: ["A coin", "A pinch of snuff", "A ring", "A leaf"], answer: 1 },
    { q: "Nanukaka travelled in a _____ class carriage with a third-class ticket.", options: ["First", "Second", "AC", "Sleeper"], answer: 1 },
    { q: "Who was Sohanlal Ratiram?", options: ["Party boss in Delhi", "A minister", "A driver", "A station master"], answer: 0 },
    { q: "What kind of car did Nanukaka arrange to impress the Welfare Minister?", options: ["A small jeep", "A huge foreign car (Sikka Auto)", "A taxi", "A truck"], answer: 1 },
    { q: "'A Pinch of Snuff' is a _____ story.", options: ["Tragic", "Humorous", "Horror", "Historical"], answer: 1 }
  ]);

  setQs("English", "Prose 4: I Have a Dream", [
    { q: "Who delivered the famous speech 'I Have a Dream'?", options: ["Abraham Lincoln", "Martin Luther King Jr.", "Nelson Mandela", "Barack Obama"], answer: 1 },
    { q: "In which year was 'I Have a Dream' delivered?", options: ["1955", "1960", "1963", "1968"], answer: 2 },
    { q: "Where did Martin Luther King Jr. deliver this speech?", options: ["London", "Lincoln Memorial, Washington D.C.", "New York", "Chicago"], answer: 1 },
    { q: "Martin Luther King Jr. won the Nobel Peace Prize in:", options: ["1962", "1964", "1966", "1968"], answer: 1 },
    { q: "His dream was mainly about the freedom and equality of:", options: ["Negroes (African Americans)", "Farmers", "Soldiers", "Merchants"], answer: 0 },
    { q: "Which state is mentioned as 'sweltering with the heat of injustice'?", options: ["Texas", "Mississippi", "California", "Florida"], answer: 1 },
    { q: "King Jr. wanted children to be judged by the content of their:", options: ["Skin colour", "Wealth", "Character", "Family name"], answer: 2 },
    { q: "Martin Luther King Jr. followed the non-violent path of:", options: ["Napoleon", "Mahatma Gandhi", "Hitler", "Alexander"], answer: 1 },
    { q: "The Emancipation Proclamation was signed by:", options: ["George Washington", "Abraham Lincoln", "John F. Kennedy", "Woodrow Wilson"], answer: 1 },
    { q: "Which phrase is repeated throughout the speech?", options: ["We must fight", "Let freedom ring", "Leave the country", "Be silent"], answer: 1 }
  ]);

  setQs("English", "Prose 5: Ideas That Have Helped Mankind", [
    { q: "Who wrote 'Ideas That Have Helped Mankind'?", options: ["Bertrand Russell", "Anton Chekhov", "Germaine Greer", "Pearl S. Buck"], answer: 0 },
    { q: "Bertrand Russell was a famous British:", options: ["Doctor", "Philosopher and mathematician", "Painter", "Pilot"], answer: 1 },
    { q: "Russell won the Nobel Prize in Literature in:", options: ["1945", "1950", "1955", "1960"], answer: 1 },
    { q: "According to Russell, the most important invention before writing was:", options: ["Wheel", "Language", "Fire", "Boat"], answer: 1 },
    { q: "What helped early man to protect himself from wild animals and cook food?", options: ["Iron", "Fire", "Glass", "Paper"], answer: 1 },
    { q: "The taming of domestic animals made human life:", options: ["More pleasant and secure", "Shorter", "Darker", "Poorer"], answer: 0 },
    { q: "Which animal does Russell say first got domesticated around grain?", options: ["Horse", "Dog/Sheep/Cattle", "Lion", "Tiger"], answer: 1 },
    { q: "Ideas that helped mankind are divided into two kinds: knowledge/technique and:", options: ["Money/power", "Moral/politics", "War/weapons", "Fashion/art"], answer: 1 },
    { q: "Survival of mankind has increased greatly due to:", options: ["Intelligence and cooperation", "Laziness", "Anger", "Luck alone"], answer: 0 },
    { q: "Russell belonged to which country?", options: ["USA", "Britain", "France", "Germany"], answer: 1 }
  ]);

  setQs("English", "Prose 6: The Artist", [
    { q: "Who wrote 'The Artist'?", options: ["Shiga Naoya", "H.E. Bates", "Dorothy L. Sayers", "Mahatma Gandhi"], answer: 0 },
    { q: "Shiga Naoya was a famous writer from:", options: ["China", "Japan", "Korea", "India"], answer: 1 },
    { q: "Who is the young protagonist of 'The Artist'?", options: ["Kiku", "Seibei", "Kenji", "Taro"], answer: 1 },
    { q: "What was Seibei's unique hobby?", options: ["Painting walls", "Collecting and polishing gourds", "Flying kites", "Singing songs"], answer: 1 },
    { q: "How old was Seibei?", options: ["10 years", "12 years", "15 years", "18 years"], answer: 1 },
    { q: "What did Seibei's father do for a living?", options: ["Teacher", "Carpenter", "Farmer", "Doctor"], answer: 1 },
    { q: "Where did Seibei buy his special five-inch gourd for ten sen?", options: ["From an old woman's stall", "From a mall", "From his school", "From a friend"], answer: 0 },
    { q: "Who confiscated Seibei's gourd in class?", options: ["The Principal", "The Ethics teacher", "The Maths teacher", "A classmate"], answer: 1 },
    { q: "Later, the curio-dealer sold Seibei's gourd to a wealthy collector for:", options: ["50 yen", "100 yen", "600 yen", "1000 yen"], answer: 2 },
    { q: "After his father smashed his gourds, Seibei began:", options: ["Painting pictures", "Studying law", "Playing football", "Writing novels"], answer: 0 }
  ]);

  setQs("English", "Prose 7: A Child Is Born", [
    { q: "Who wrote 'A Child Is Born'?", options: ["Germaine Greer", "Pearl S. Buck", "Dorothy L. Sayers", "Kamala Das"], answer: 0 },
    { q: "Germaine Greer is a famous writer from:", options: ["Australia", "Japan", "Canada", "India"], answer: 0 },
    { q: "The essay compares childbirth customs in Western societies and:", options: ["Traditional societies", "Space stations", "Offices", "Factories"], answer: 0 },
    { q: "In traditional societies, a pregnant woman is strongly supported by:", options: ["Her husband's and her own family", "Strangers", "Only machines", "Banks"], answer: 0 },
    { q: "In Bangladesh, children under five are looked after by:", options: ["Only the father", "The whole family", "A school", "A hospital"], answer: 1 },
    { q: "In Sylhet (Bangladesh), a woman goes to her mother's house for the:", options: ["Last stage of pregnancy", "Wedding", "Job", "Exam"], answer: 0 },
    { q: "According to Greer, Western technological childbirth sometimes makes the mother feel:", options: ["Isolated and lonely", "Very rich", "Like a queen", "Free of pain forever"], answer: 0 },
    { q: "What is the name of the Bangladeshi fairy-tale genre mentioned?", options: ["Rupkotha", "Haiku", "Sonnet", "Epic"], answer: 0 },
    { q: "The naming ceremony in traditional families is held when the baby is _____ days old.", options: ["Seven", "Thirty", "Hundred", "One"], answer: 0 },
    { q: "In many traditional societies, a woman gains full status after:", options: ["Becoming a mother", "Buying a car", "Travelling abroad", "Winning a race"], answer: 0 }
  ]);

  setQs("English", "Prose 8: How Free Is the Press", [
    { q: "Who wrote 'How Free Is the Press'?", options: ["Dorothy L. Sayers", "Germaine Greer", "Bertrand Russell", "Anton Chekhov"], answer: 0 },
    { q: "Dorothy L. Sayers was one of the first women to graduate from:", options: ["Cambridge", "Oxford", "Harvard", "Yale"], answer: 1 },
    { q: "According to Sayers, a free press is the watch-dog of:", options: ["Democracy", "Cricket", "Cinema", "Cooking"], answer: 0 },
    { q: "What are the two main factors that control a newspaper's freedom?", options: ["Advertisers and the proprietor (owner)", "Weather and road", "Students and teachers", "Farmers and cooks"], answer: 0 },
    { q: "When is the press completely free from censorship in Britain?", options: ["During peace time", "During war", "During elections only", "Never"], answer: 0 },
    { q: "Why do newspapers avoid criticizing big businesses?", options: ["They depend on advertising revenue", "They are friends", "They have no ink", "It is illegal"], answer: 0 },
    { q: "Sensational headlines are often used to:", options: ["Sell more copies", "Teach grammar", "Save paper", "Help farmers"], answer: 0 },
    { q: "Misrepresentation by the press can:", options: ["Mislead the public", "Always tell the truth", "Improve health", "Stop rain"], answer: 0 },
    { q: "In a free country, ordinary citizens should be able to:", options: ["Question and criticize the press", "Never read newspapers", "Ban all books", "Burn printing presses"], answer: 0 },
    { q: "The press enjoys more freedom in:", options: ["Democratic countries", "Dictatorships", "Military rule", "Monarchies only"], answer: 0 }
  ]);

  setQs("English", "Prose 9: The Earth", [
    { q: "Who wrote 'The Earth'?", options: ["H.E. Bates", "Shiga Naoya", "Manohar Malgonkar", "Pearl S. Buck"], answer: 0 },
    { q: "Who are the parents in 'The Earth'?", options: ["Johnson and his wife", "Smith and Mary", "Brown and Anne", "Tom and Lisa"], answer: 0 },
    { q: "What is the name of Johnson's simple-minded son?", options: ["Jack", "Benjy", "Harry", "Peter"], answer: 1 },
    { q: "What did the doctor advise Johnson to give Benjy to keep him busy?", options: ["Some books", "Some hens to rear", "A bicycle", "A shop"], answer: 1 },
    { q: "Benjy turned out to be very good at:", options: ["Saving money and selling eggs", "Singing", "Swimming", "Dancing"], answer: 0 },
    { q: "Who was Florence?", options: ["A girl Benjy married", "Benjy's sister", "A teacher", "A doctor"], answer: 0 },
    { q: "Why did Johnson's wife dislike Florence?", options: ["She thought Florence was ugly and selfish", "She lived far away", "She was rich", "She didn't like hens"], answer: 0 },
    { q: "Who bought the land that Johnson had rented?", options: ["Benjy", "The doctor", "Sanders", "The mayor"], answer: 0 },
    { q: "At the end of the story, Benjy drove his parents:", options: ["To a palace", "Out of their own house", "To a hospital", "To London"], answer: 1 },
    { q: "H.E. Bates was an _____ author.", options: ["American", "English", "Indian", "French"], answer: 1 }
  ]);

  setQs("English", "Prose 10: India Through a Traveller's Eyes", [
    { q: "Who wrote 'India Through a Traveller's Eyes'?", options: ["Pearl S. Buck", "Germaine Greer", "Dorothy L. Sayers", "Kamala Das"], answer: 0 },
    { q: "Pearl S. Buck was an _____ writer.", options: ["American", "British", "Russian", "Japanese"], answer: 0 },
    { q: "Pearl S. Buck won the Nobel Prize in Literature in:", options: ["1935", "1938", "1945", "1950"], answer: 1 },
    { q: "The essay describes the real India found in:", options: ["Big hotels", "Villages and among intellectuals", "Airports", "Cinema halls"], answer: 1 },
    { q: "Which Indian leader's non-violent struggle deeply impressed Pearl S. Buck?", options: ["Mahatma Gandhi", "Subhash Chandra Bose", "Bhagat Singh", "Tilak"], answer: 0 },
    { q: "What did the writer admire about Indian villages?", options: ["Warm hospitality and deep spirituality", "Tall skyscrapers", "Bullet trains", "Shopping malls"], answer: 0 },
    { q: "What did the author learn from her Indian family doctor?", options: ["History of India", "Music", "Cooking", "Cricket"], answer: 0 },
    { q: "What was the main reason for Indian poverty during British rule, according to Buck?", options: ["Colonization / British exploitation", "Lack of rivers", "Cold weather", "Too many forests"], answer: 0 },
    { q: "Pearl S. Buck visited India to see and listen to:", options: ["Young intellectuals and peasants", "Only kings", "Tourists", "Soldiers"], answer: 0 },
    { q: "Who wrote 'The Good Earth'?", options: ["Pearl S. Buck", "Jane Austen", "H.E. Bates", "Mark Twain"], answer: 0 }
  ]);

  setQs("English", "Prose 11: A Marriage Proposal", [
    { q: "Who wrote 'A Marriage Proposal'?", options: ["Anton Chekhov", "Leo Tolstoy", "William Shakespeare", "G.B. Shaw"], answer: 0 },
    { q: "Anton Chekhov was a famous _____ playwright and story writer.", options: ["Russian", "French", "English", "German"], answer: 0 },
    { q: "Who is the young man who comes to propose?", options: ["Chubukov", "Lomov", "Ivanov", "Mironov"], answer: 1 },
    { q: "Who is Chubukov's daughter?", options: ["Natalya", "Olga", "Sonia", "Maria"], answer: 0 },
    { q: "What is the first thing Lomov and Natalya quarrel about?", options: ["Oxen Meadows", "A car", "Gold coins", "Clothes"], answer: 0 },
    { q: "What is the second thing they quarrel about?", options: ["Their hunting dogs (Guess and Squeezer)", "Their houses", "Their horses", "Their books"], answer: 0 },
    { q: "How old is Lomov in the play?", options: ["25", "30", "35", "40"], answer: 2 },
    { q: "What is the name of Lomov's dog?", options: ["Squeezer", "Guess", "Bruno", "Max"], answer: 1 },
    { q: "What is the name of Natalya's dog?", options: ["Guess", "Squeezer", "Tiger", "Spot"], answer: 1 },
    { q: "'A Marriage Proposal' is a one-act _____.", options: ["Tragedy", "Farce / Comedy", "Epic poem", "Novel"], answer: 1 }
  ]);

  /* ================= CLASS 12 ENGLISH: POETRY (10 Chapters) ================= */
  setQs("English", "Poetry 1: Sweetest Love I Do Not Goe", [
    { q: "Who composed 'Sweetest Love I Do Not Goe'?", options: ["John Donne", "Walt Whitman", "W.H. Auden", "John Keats"], answer: 0 },
    { q: "John Donne is known as a _____ poet.", options: ["Romantic", "Metaphysical", "War", "Nature"], answer: 1 },
    { q: "In the poem, the poet is leaving his beloved because he:", options: ["Is tired of her", "Wants to practise for the final parting (death)", "Found a new love", "Hates home"], answer: 1 },
    { q: "Who is the beloved addressed in this poem?", options: ["His wife, Anne More", "His mother", "His sister", "His daughter"], answer: 0 },
    { q: "The poet compares himself to the:", options: ["Sun", "Moon", "Sea", "Cloud"], answer: 0 },
    { q: "According to Donne, man's power is very _____ if good fortune falls.", options: ["Strong", "Feeble (weak)", "Infinite", "Magic"], answer: 1 },
    { q: "What does the poet ask his wife NOT to do when he leaves?", options: ["Cook food", "Sigh and weep", "Read books", "Open the door"], answer: 1 },
    { q: "Those who keep one another alive in their hearts:", options: ["Can never be parted", "Always quarrel", "Become rich", "Forget quickly"], answer: 0 },
    { q: "John Donne was born in:", options: ["1572", "1600", "1650", "1700"], answer: 0 },
    { q: "The sun has no _____ nor sense, yet it returns.", options: ["Light", "Desire", "Heat", "Shape"], answer: 1 }
  ]);

  setQs("English", "Poetry 2: Song of Myself", [
    { q: "Who wrote 'Song of Myself'?", options: ["Walt Whitman", "John Donne", "T.S. Eliot", "Rupert Brooke"], answer: 0 },
    { q: "Walt Whitman is known as the 'People's Poet' of:", options: ["England", "America", "India", "France"], answer: 1 },
    { q: "'Song of Myself' is taken from Whitman's famous collection:", options: ["Leaves of Grass", "Lyrical Ballads", "The Waste Land", "Gitanjali"], answer: 0 },
    { q: "How old is the speaker in 'Song of Myself'?", options: ["25", "30", "37", "45"], answer: 2 },
    { q: "The speaker says: 'Every atom belonging to me as good belongs to _____.'", options: ["Nature", "You", "God", "Kings"], answer: 1 },
    { q: "What does the speaker loaf and invite his soul to observe?", options: ["A spear of summer grass", "A tall tower", "A busy market", "A ship"], answer: 0 },
    { q: "The speaker hopes to continue his energy until:", options: ["Tomorrow", "Death", "Winter", "Noon"], answer: 1 },
    { q: "Walt Whitman worked during the American Civil War as a:", options: ["Volunteer nurse", "General", "Pilot", "King"], answer: 0 },
    { q: "The poem celebrates:", options: ["Individualism and universal brotherhood", "War and hate", "Wealth", "Silence"], answer: 0 },
    { q: "Whitman is famous for writing in:", options: ["Free verse", "Haiku", "Sonnets only", "Couplets only"], answer: 0 }
  ]);

  setQs("English", "Poetry 3: Now the Leaves Are Falling Fast", [
    { q: "Who wrote 'Now the Leaves Are Falling Fast'?", options: ["W.H. Auden", "John Keats", "Walter de la Mare", "D.H. Lawrence"], answer: 0 },
    { q: "Falling leaves symbolize:", options: ["Growing old and approaching death", "Heavy rain", "Good harvest", "New school year"], answer: 0 },
    { q: "What are the 'whispering neighbours' in the poem?", options: ["Agents of death", "Birds", "Friends", "Farmers"], answer: 0 },
    { q: "The prams go rolling on, symbolizing:", options: ["Continuation of human life", "War", "Traffic", "Games"], answer: 0 },
    { q: "Which bird is 'dumb' in the poem?", options: ["The nightingale", "The eagle", "The crow", "The sparrow"], answer: 0 },
    { q: "W.H. Auden won the Pulitzer Prize for:", options: ["The Age of Anxiety", "Leaves of Grass", "The Soldier", "Snake"], answer: 0 },
    { q: "What does 'Trolls' refer to in the poem?", options: ["Scandinavian mythological creatures", "Cars", "Trees", "Clouds"], answer: 0 },
    { q: "Cold, impossible, ahead lifts the mountain's lovely _____.", options: ["Head", "River", "Tree", "Bird"], answer: 0 },
    { q: "Whose white waterfall could bless travellers in their last distress?", options: ["The mountain's", "The desert's", "The village's", "The city's"], answer: 0 },
    { q: "The mood of the poem is:", options: ["Frustration and mortality", "Pure comedy", "Party joy", "Anger"], answer: 0 }
  ]);

  setQs("English", "Poetry 4: Ode to Autumn", [
    { q: "Who wrote 'Ode to Autumn'?", options: ["John Keats", "P.B. Shelley", "William Wordsworth", "Lord Byron"], answer: 0 },
    { q: "John Keats was a great _____ poet.", options: ["Romantic", "Metaphysical", "Victorian", "Modern"], answer: 0 },
    { q: "Autumn is called the close bosom-friend of the maturing:", options: ["Moon", "Sun", "Sea", "Star"], answer: 1 },
    { q: "Autumn is the season of mists and mellow:", options: ["Coldness", "Fruitfulness", "Darkness", "Storms"], answer: 1 },
    { q: "Where can Autumn be seen sitting carelessly?", options: ["On a granary floor", "In a palace", "On a boat", "In a market"], answer: 0 },
    { q: "Who asks 'Where are the songs of Spring?'", options: ["The poet", "A farmer", "A bird", "A child"], answer: 0 },
    { q: "Which insect sings among the river sallows in Autumn?", options: ["Small gnats", "Ants", "Butterflies", "Bees"], answer: 0 },
    { q: "Which bird whistles with treble soft from the garden-croft?", options: ["Red-breast", "Eagle", "Peacock", "Crow"], answer: 0 },
    { q: "John Keats died at the young age of:", options: ["25", "35", "45", "55"], answer: 0 },
    { q: "'Ode to Autumn' celebrates the beauty and music of:", options: ["Nature", "Machines", "Cities", "Wars"], answer: 0 }
  ]);

  setQs("English", "Poetry 5: An Epitaph", [
    { q: "Who wrote 'An Epitaph'?", options: ["Walter de la Mare", "John Donne", "Rupert Brooke", "T.S. Eliot"], answer: 0 },
    { q: "What is an epitaph?", options: ["An inscription on a tomb", "A love letter", "A fairy tale", "A funny song"], answer: 0 },
    { q: "In the poem, a lady lies buried in the:", options: ["West Country", "East India", "North Pole", "South Africa"], answer: 0 },
    { q: "According to the poet, the lady was the most _____ woman in the West Country.", options: ["Wealthy", "Beautiful", "Famous", "Clever"], answer: 1 },
    { q: "What is the main theme of 'An Epitaph'?", options: ["Beauty vanishes with time", "Money is everything", "War brings peace", "Travel is fun"], answer: 0 },
    { q: "Who was light of step and heart?", options: ["The lady", "The poet", "A child", "A bird"], answer: 0 },
    { q: "The poet wonders who will remember her after:", options: ["He crumbles (dies)", "Tomorrow", "Next week", "Winter"], answer: 0 },
    { q: "Walter de la Mare is famous for writing poems for:", options: ["Children and the supernatural", "Soldiers only", "Scientists", "Politicians"], answer: 0 },
    { q: "Walter de la Mare received the Order of Merit from Queen Elizabeth II in:", options: ["1953", "1940", "1960", "1920"], answer: 0 },
    { q: "The tone of 'An Epitaph' is:", options: ["Melancholic and reflective", "Angry", "Comic", "Triumphant"], answer: 0 }
  ]);

  setQs("English", "Poetry 6: The Soldier", [
    { q: "Who wrote 'The Soldier'?", options: ["Rupert Brooke", "W.H. Auden", "T.S. Eliot", "Keki N. Daruwalla"], answer: 0 },
    { q: "Rupert Brooke is remembered as a:", options: ["War poet", "Nature poet", "Comedy poet", "Child poet"], answer: 0 },
    { q: "'The Soldier' is a _____ (14-line poem).", options: ["Sonnet", "Ode", "Ballad", "Epic"], answer: 0 },
    { q: "If the soldier dies abroad, that corner of a foreign field shall be forever:", options: ["England", "France", "Germany", "India"], answer: 0 },
    { q: "What shaped and made the soldier aware?", options: ["England", "Rome", "Paris", "Athens"], answer: 0 },
    { q: "The poem expresses deep:", options: ["Patriotism", "Hatred", "Fear", "Greed"], answer: 0 },
    { q: "In the soldier's heart under an English heaven, there will be:", options: ["Peace", "Anger", "Darkness", "Pain"], answer: 0 },
    { q: "Rupert Brooke died during which war?", options: ["World War I", "World War II", "Boer War", "Cold War"], answer: 0 },
    { q: "In what year did Rupert Brooke die?", options: ["1914", "1915", "1918", "1920"], answer: 1 },
    { q: "A pulse in the eternal mind gives back the thoughts by _____ given.", options: ["England", "Nature", "Friends", "Books"], answer: 0 }
  ]);

  setQs("English", "Poetry 7: Macavity: The Mystery Cat", [
    { q: "Who wrote 'Macavity: The Mystery Cat'?", options: ["T.S. Eliot", "John Keats", "D.H. Lawrence", "Kamala Das"], answer: 0 },
    { q: "Macavity is also called:", options: ["The Hidden Paw", "The Golden Lion", "The Lazy Dog", "The Fast Bird"], answer: 0 },
    { q: "What baffles Scotland Yard?", options: ["Macavity", "A thief", "A king", "A storm"], answer: 0 },
    { q: "Macavity is compared to which famous villain?", options: ["Napoleon of Crime", "Hitler", "Robin Hood", "Hamlet"], answer: 0 },
    { q: "When you reach the scene of crime, Macavity is:", options: ["Not there!", "Sleeping", "Eating", "Laughing"], answer: 0 },
    { q: "Macavity is a _____ cat.", options: ["Ginger", "Black", "White", "Blue"], answer: 0 },
    { q: "T.S. Eliot won the Nobel Prize in Literature in:", options: ["1945", "1948", "1952", "1960"], answer: 1 },
    { q: "Macavity breaks every human law, including the law of:", options: ["Gravity", "Traffic only", "Taxes only", "School"], answer: 0 },
    { q: "What is the tone of 'Macavity: The Mystery Cat'?", options: ["Playful and humorous", "Tragic", "Angry", "Boring"], answer: 0 },
    { q: "The poem is taken from:", options: ["Old Possum's Book of Practical Cats", "Leaves of Grass", "The Waste Land", "Gitanjali"], answer: 0 }
  ]);

  setQs("English", "Poetry 8: Fire-Hymn", [
    { q: "Who wrote 'Fire-Hymn'?", options: ["Keki N. Daruwalla", "Kamala Das", "D.H. Lawrence", "T.S. Eliot"], answer: 0 },
    { q: "Keki N. Daruwalla belongs to which religion?", options: ["Parsi (Zoroastrian)", "Buddhist", "Christian", "Jain"], answer: 0 },
    { q: "Where do Parsis place their dead according to their tradition?", options: ["Tower of Silence", "Ganges", "Desert", "Sea"], answer: 0 },
    { q: "In the poem, the burning ghat was seen along the:", options: ["River bank", "Highway", "Mountain top", "Market"], answer: 0 },
    { q: "Why did the poet feel guilty about the fire?", options: ["Because he consigned his first-born child to flames", "Because he started a forest fire", "Because he burnt a book", "Because he broke a lamp"], answer: 0 },
    { q: "Fire sometimes 'forgets its dead', leaving:", options: ["Half-burnt limbs", "Gold coins", "Flowers", "Clothes"], answer: 0 },
    { q: "Who was walking with the poet at the burning ghat?", options: ["His father", "His brother", "His friend", "His teacher"], answer: 0 },
    { q: "The poet swore to save fire from the sin of:", options: ["Forgetfulness", "Heat", "Smoke", "Light"], answer: 0 },
    { q: "Keki N. Daruwalla received the Sahitya Akademi Award in:", options: ["1984", "1975", "1990", "2000"], answer: 0 },
    { q: "What colour is the fire's 'debauchery' described as?", options: ["Red", "Green", "Blue", "Yellow"], answer: 0 }
  ]);

  setQs("English", "Poetry 9: Snake", [
    { q: "Who wrote 'Snake'?", options: ["D.H. Lawrence", "T.S. Eliot", "John Keats", "Rupert Brooke"], answer: 0 },
    { q: "Why did the snake come to the poet's water-trough?", options: ["To drink water on a hot day", "To sleep", "To attack", "To hide"], answer: 0 },
    { q: "What colour was the snake?", options: ["Yellow-brown (golden)", "Jet black", "Green", "White"], answer: 0 },
    { q: "In Sicily, golden snakes are considered:", options: ["Venomous", "Harmless", "Sacred", "Rare"], answer: 0 },
    { q: "What did the voice of the poet's education tell him to do?", options: ["Kill the snake", "Feed the snake", "Run away", "Keep it as a pet"], answer: 0 },
    { q: "What did the poet throw at the snake as it retreated?", options: ["A clumsy log", "A shoe", "Water", "A book"], answer: 0 },
    { q: "After throwing the log, the poet felt:", options: ["Proud", "Regretful and ashamed (petty)", "Happy", "Sleepy"], answer: 1 },
    { q: "Which poem's albatross does the poet compare the snake to?", options: ["The Rime of the Ancient Mariner", "Ode to Autumn", "The Soldier", "Song of Myself"], answer: 0 },
    { q: "The snake came from a fissure in the earth under the shadow of a:", options: ["Carob-tree", "Mango-tree", "Banyan-tree", "Pine-tree"], answer: 0 },
    { q: "The poet regarded the snake as an uncrowned:", options: ["King in exile", "Beggar", "Soldier", "Teacher"], answer: 0 }
  ]);

  setQs("English", "Poetry 10: My Grandmother's House", [
    { q: "Who wrote 'My Grandmother's House'?", options: ["Kamala Das", "Sarojini Naidu", "Toru Dutt", "Mahadevi Verma"], answer: 0 },
    { q: "The house withdrew into silence after:", options: ["The grandmother died", "A storm hit", "The poet married", "A fire broke out"], answer: 0 },
    { q: "What moved among the books in the silent house?", options: ["Snakes", "Cats", "Birds", "Ants"], answer: 0 },
    { q: "The poet's blood turned cold like the:", options: ["Moon", "Sun", "Wind", "Fire"], answer: 0 },
    { q: "The poet remembers receiving immense _____ in that house.", options: ["Love", "Money", "Fame", "Toys"], answer: 0 },
    { q: "Now, the poet says she begs for love at:", options: ["Strangers' doors", "Temples", "Markets", "Offices"], answer: 0 },
    { q: "Kamala Das is a famous poet from:", options: ["Kerala", "Bihar", "Punjab", "Assam"], answer: 0 },
    { q: "The poem is written in an _____ tone.", options: ["Autobiographical and nostalgic", "Humorous", "Violent", "Scientific"], answer: 0 },
    { q: "The poet wishes to bring an armful of _____ from the house.", options: ["Darkness", "Flowers", "Gold", "Books"], answer: 0 },
    { q: "Who was Kamala Das's grandmother to her?", options: ["A symbol of unconditional love and safety", "A strict teacher", "A stranger", "A rival"], answer: 0 }
  ]);

  /* ================= CLASS 12 ENGLISH: STORY OF ENGLISH (6 Chapters) ================= */
  setQs("English", "Story of English 1: Old English", [
    { q: "Which period is known as the Old English period?", options: ["AD 449 – AD 1066", "AD 1150 – AD 1500", "AD 1500 – AD 1800", "AD 1800 – Present"], answer: 0 },
    { q: "Old English is also called:", options: ["Anglo-Saxon", "Hinglish", "Modern English", "American English"], answer: 0 },
    { q: "Who invaded Britain in AD 1066 (Norman Conquest)?", options: ["The Normans (French)", "The Romans", "The Greeks", "The Dutch"], answer: 0 },
    { q: "Which script was used in early Old English before the Roman alphabet?", options: ["Runic alphabet", "Devanagari", "Arabic", "Greek"], answer: 0 },
    { q: "Which famous Old English epic poem survives today?", options: ["Beowulf", "Paradise Lost", "The Waste Land", "Macbeth"], answer: 0 },
    { q: "Old English had _____ main dialects.", options: ["Two", "Four", "Six", "Eight"], answer: 1 },
    { q: "Who brought Christianity and Latin influence to Anglo-Saxon England?", options: ["St. Augustine (AD 597)", "Julius Caesar", "Shakespeare", "Chaucer"], answer: 0 },
    { q: "The Germanic tribes who settled in England were Angles, Saxons and:", options: ["Jutes", "Romans", "Turks", "Persians"], answer: 0 },
    { q: "The name 'England' comes from:", options: ["Engla-lond (land of the Angles)", "France", "India", "Rome"], answer: 0 },
    { q: "King Alfred the Great belonged to the _____ period.", options: ["Old English", "Modern English", "Middle English", "Post-modern"], answer: 0 }
  ]);

  setQs("English", "Story of English 2: Middle English", [
    { q: "Which period is known as the Middle English period?", options: ["AD 449 – AD 1066", "AD 1150 – AD 1500", "AD 1500 – AD 1800", "AD 1800 – Present"], answer: 1 },
    { q: "Who is called the 'Father of English Poetry'?", options: ["Geoffrey Chaucer", "William Shakespeare", "John Milton", "John Donne"], answer: 0 },
    { q: "Who introduced the printing press to England in 1476?", options: ["William Caxton", "Thomas Edison", "Gutenberg", "Columbus"], answer: 0 },
    { q: "Which foreign language heavily enriched Middle English vocabulary?", options: ["French", "Japanese", "Chinese", "Russian"], answer: 0 },
    { q: "Which famous work was written by Geoffrey Chaucer?", options: ["The Canterbury Tales", "Hamlet", "Gitanjali", "Beowulf"], answer: 0 },
    { q: "During Middle English, London dialect became:", options: ["Standard English", "Banned", "Extinct", "Latin"], answer: 0 },
    { q: "The major sound change at the end of Middle English was the:", options: ["Great Vowel Shift", "Norman Conquest", "Industrial Revolution", "Cold War"], answer: 0 },
    { q: "Which dialect was spoken in the East Midlands?", options: ["East Midland dialect", "West Saxon", "Kentish", "Irish"], answer: 0 },
    { q: "English returned to law courts and Parliament in the:", options: ["14th century", "10th century", "20th century", "8th century"], answer: 0 },
    { q: "Middle English dropped most of Old English's:", options: ["Inflections (endings)", "Vowels", "Consonants", "Numbers"], answer: 0 }
  ]);

  setQs("English", "Story of English 3: Modern English", [
    { q: "Modern English began around:", options: ["AD 1066", "AD 1500", "AD 1800", "AD 1947"], answer: 1 },
    { q: "Who is the greatest playwright of Early Modern English?", options: ["William Shakespeare", "Geoffrey Chaucer", "T.S. Eliot", "W.H. Auden"], answer: 0 },
    { q: "Which famous dictionary was compiled by Dr. Samuel Johnson (1755)?", options: ["A Dictionary of the English Language", "Oxford Guide", "Hindi Shabdakosh", "Cambridge Atlas"], answer: 0 },
    { q: "Which event spread English words from science and technology?", options: ["Industrial Revolution", "Crusades", "Norman Conquest", "Ice Age"], answer: 0 },
    { q: "Who wrote 'Paradise Lost'?", options: ["John Milton", "John Keats", "Wordsworth", "Chaucer"], answer: 0 },
    { q: "American English differs from British English mainly in:", options: ["Spelling, pronunciation, and some vocabulary", "Alphabet count", "Number of days", "Direction of writing"], answer: 0 },
    { q: "The Authorized Version of the Bible was published in:", options: ["1611", "1500", "1755", "1857"], answer: 0 },
    { q: "What helped standardize English spelling during the Modern period?", options: ["Printing press and dictionaries", "Radio only", "Television only", "Airplanes"], answer: 0 },
    { q: "English grammar books became very popular in the:", options: ["18th century", "10th century", "5th century", "12th century"], answer: 0 },
    { q: "The period from 1500 to 1700 is often called:", options: ["Early Modern English", "Old English", "Runic English", "Global English"], answer: 0 }
  ]);

  setQs("English", "Story of English 4: English as a World Language", [
    { q: "English is spoken worldwide mainly as a:", options: ["Global / International language", "Dead language", "Secret code", "Tribal dialect"], answer: 0 },
    { q: "In India, English is mainly used as a:", options: ["Second / Associate Official language", "Dead language", "Tribal language", "Mother tongue of all"], answer: 0 },
    { q: "Which language has the largest vocabulary in the world?", options: ["English", "Latin", "Sanskrit", "Esperanto"], answer: 0 },
    { q: "Which is the main reason English spread across the globe?", options: ["British Empire, science, trade, and the Internet", "Cold climate", "Small islands", "Lack of books"], answer: 0 },
    { q: "English is the chief language of:", options: ["International trade, aviation, and computers", "Only poetry", "Only villages", "Only sports"], answer: 0 },
    { q: "How many main categories of English speakers exist globally (Native, Second, Foreign)?", options: ["Three", "Two", "Five", "One"], answer: 0 },
    { q: "English is a native language (L1) in:", options: ["USA, UK, Canada, Australia", "Japan, China", "France, Germany", "India, Nepal"], answer: 0 },
    { q: "In countries like China, Japan, and Russia, English is studied as a:", options: ["Foreign language", "Mother tongue", "Dead script", "Local dialect"], answer: 0 },
    { q: "English belongs to which language family?", options: ["Indo-European", "Sino-Tibetan", "Dravidian", "Semitic"], answer: 0 },
    { q: "The future of English in the digital age is:", options: ["Very bright and growing", "Ending soon", "Declining fast", "Limited to England"], answer: 0 }
  ]);

  setQs("English", "Story of English 5: Story of English Drama", [
    { q: "The word 'Drama' comes from a Greek word meaning:", options: ["To do / act", "To sing", "To sleep", "To write"], answer: 0 },
    { q: "Early English plays performed in churches were called:", options: ["Mystery and Miracle plays", "Web series", "Cartoons", "Operas"], answer: 0 },
    { q: "Which plays taught moral lessons using virtues and vices?", options: ["Morality plays", "Comedy films", "News", "Poems"], answer: 0 },
    { q: "Who is considered the greatest dramatist in English literature?", options: ["William Shakespeare", "John Keats", "Walt Whitman", "Pearl S. Buck"], answer: 0 },
    { q: "Which of these is a famous tragedy by Shakespeare?", options: ["Hamlet", "A Marriage Proposal", "Gitanjali", "Pickwick Papers"], answer: 0 },
    { q: "A play with a funny ending is called a:", options: ["Comedy", "Tragedy", "Elegy", "Sonnet"], answer: 0 },
    { q: "A play where the hero suffers a serious downfall or death is called a:", options: ["Tragedy", "Farce", "Ode", "Fable"], answer: 0 },
    { q: "Who wrote the famous drama 'Tughlaq'?", options: ["Girish Karnad", "Shakespeare", "T.S. Eliot", "G.B. Shaw"], answer: 0 },
    { q: "Which 20th-century playwright wrote 'Arms and the Man'?", options: ["George Bernard Shaw", "John Donne", "Chaucer", "Keats"], answer: 0 },
    { q: "The Globe Theatre is famously associated with:", options: ["William Shakespeare", "John Milton", "Charles Dickens", "Wordsworth"], answer: 0 }
  ]);

  setQs("English", "Story of English 6: Story of the Novel in English", [
    { q: "A novel is a long work of prose _____.", options: ["Fiction", "Grammar", "Newspaper", "Weather report"], answer: 0 },
    { q: "Who wrote 'Robinson Crusoe'?", options: ["Daniel Defoe", "Jane Austen", "Charles Dickens", "R.K. Narayan"], answer: 0 },
    { q: "Who is known as the 'Father of the Modern English Novel'?", options: ["Henry Fielding / Samuel Richardson", "Shakespeare", "John Donne", "Keats"], answer: 0 },
    { q: "Who wrote 'Pride and Prejudice'?", options: ["Jane Austen", "George Eliot", "Emily Bronte", "Kamala Das"], answer: 0 },
    { q: "Who wrote 'Oliver Twist' and 'David Copperfield'?", options: ["Charles Dickens", "Daniel Defoe", "Mark Twain", "H.E. Bates"], answer: 0 },
    { q: "Who wrote 'The Guide' and 'Malgudi Days'?", options: ["R.K. Narayan", "Mulk Raj Anand", "Raja Rao", "Vikram Seth"], answer: 0 },
    { q: "Who wrote 'Untouchable' and 'Coolie'?", options: ["Mulk Raj Anand", "R.K. Narayan", "Raja Rao", "Khushwant Singh"], answer: 0 },
    { q: "Who wrote 'Kanthapura'?", options: ["Raja Rao", "R.K. Narayan", "Mulk Raj Anand", "Arundhati Roy"], answer: 0 },
    { q: "Who wrote 'A Passage to India'?", options: ["E.M. Forster", "Charles Dickens", "Jane Austen", "Thomas Hardy"], answer: 0 },
    { q: "The English novel flourished greatly during the:", options: ["18th and 19th centuries", "10th century", "12th century", "5th century"], answer: 0 }
  ]);

  /* ================= CLASS 12 HOME SCIENCE (16 Chapters — 10 VVI Qs on Ch 1–4 + 5–10 core Qs across all 16) ================= */
  var hsChapters = [
    ["1. कार्य, आजीविका तथा जीविका", [
      { q: "अर्थपूर्ण कार्य व्यक्ति को क्या प्रदान करता है?", options: ["आत्मसंतोष और पहचान", "केवल थकान", "केवल तनाव", "बीमारी"], answer: 0 },
      { q: "आजीविका (Career) का चुनाव किस आधार पर करना चाहिए?", options: ["रुचि, योग्यता और अवसर", "सिर्फ़ नकल करके", "बिना सोचे", "दूसरों के दबाव में"], answer: 0 },
      { q: "गृह विज्ञान की एक प्रमुख शाखा कौन-सी है?", options: ["खाद्य एवं पोषण", "खगोल विज्ञान", "सिविल इंजीनियरिंग", "भू-विज्ञान"], answer: 0 },
      { q: "कार्य जीवन की गुणवत्ता सुधारने के लिए क्या ज़रूरी है?", options: ["स्वच्छ और सुरक्षित कार्यस्थल", "अत्यधिक शोर", "गंदगी", "अनियमित वेतन"], answer: 0 },
      { q: "स्व-रोज़गार (Self-employment) का उदाहरण क्या है?", options: ["अपना बुटीक या टिफिन सेवा चलाना", "बेरोज़गार रहना", "केवल पढ़ना", "सोना"], answer: 0 },
      { q: "मानव जीवन की मूलभूत आवश्यकताएँ क्या हैं?", options: ["भोजन, वस्त्र और आवास", "केवल टीवी", "केवल कार", "केवल मोबाइल"], answer: 0 },
      { q: "कौशल विकास (Skill development) किसमें सहायक है?", options: ["रोज़गार पाने में", "आलस्य बढ़ाने में", "नुक़सान में", "किसी में नहीं"], answer: 0 },
      { q: "महिलाओं के आर्थिक सशक्तिकरण के लिए क्या उपयोगी है?", options: ["व्यावसायिक प्रशिक्षण और शिक्षा", "घर में बंद रहना", "काम छोड़ना", "कुछ नहीं"], answer: 0 },
      { q: "कार्य और व्यक्तिगत जीवन के बीच संतुलन को क्या कहते हैं?", options: ["Work-Life Balance", "Time Waste", "Overload", "Stress"], answer: 0 },
      { q: "एर्गोनॉमिक्स (Ergonomics) का संबंध किससे है?", options: ["कार्यस्थल को आरामदायक और सुरक्षित बनाने से", "केवल खाना पकाने से", "केवल सिलाई से", "खेल से"], answer: 0 }
    ]],
    ["2. नैदानिक पोषण और आहारिकी", [
      { q: "नैदानिक पोषण का मुख्य उद्देश्य क्या है?", options: ["रोगियों के स्वास्थ्य सुधार के लिए उचित आहार", "केवल मिठाई बनाना", "खाना बर्बाद करना", "वज़न बढ़ाना"], answer: 0 },
      { q: "मधुमेह (Diabetes) रोगी को किस चीज़ से बचना चाहिए?", options: ["अधिक चीनी और मीठे पदार्थ", "हरी सब्ज़ियाँ", "पानी", "सलाद"], answer: 0 },
      { q: "उच्च रक्तचाप (High BP) के रोगी को क्या कम खाना चाहिए?", options: ["नमक (सोडियम)", "फल", "सब्ज़ी", "पानी"], answer: 0 },
      { q: "दस्त (Diarrhea) के रोगी को सबसे पहले क्या देना चाहिए?", options: ["ORS घोल", "तला खाना", "तीखा खाना", "कॉफ़ी"], answer: 0 },
      { q: "प्रोटीन का मुख्य कार्य क्या है?", options: ["शरीर की वृद्धि और मरम्मत", "केवल स्वाद बढ़ाना", "नींद लाना", "बुखार बढ़ाना"], answer: 0 },
      { q: "तरल आहार (Liquid diet) किस रोगी को दिया जाता है?", options: ["बुखार या ऑपरेशन के तुरंत बाद वाले रोगी को", "धावक को", "स्वस्थ मजदूर को", "किसी को नहीं"], answer: 0 },
      { q: "आहार विशेषज्ञ (Dietitian) कहाँ काम करते हैं?", options: ["अस्पताल और स्वास्थ्य केंद्रों में", "सिर्फ़ पेट्रोल पंप पर", "बैंक में", "खेत में"], answer: 0 },
      { q: "एनीमिया (खून की कमी) किस तत्व की कमी से होता है?", options: ["लौह तत्व (Iron)", "नमक", "कार्बोहाइड्रेट", "वसा"], answer: 0 },
      { q: "विटामिन C की कमी से कौन-सा रोग होता है?", options: ["स्कर्वी", "रतौंधी", "रिकेट्स", "घेंघा"], answer: 0 },
      { q: "संतुलित आहार में शामिल होना चाहिए:", options: ["सभी पोषक तत्व सही अनुपात में", "सिर्फ़ वसा", "सिर्फ़ चीनी", "सिर्फ़ चाय"], answer: 0 }
    ]],
    ["3. जन पोषण तथा स्वास्थ्य", [
      { q: "कुपोषण (Malnutrition) का अर्थ है:", options: ["पोषक तत्वों की कमी या असंतुलन", "स्वस्थ शरीर", "तेज़ दिमाग़", "अच्छी नींद"], answer: 0 },
      { q: "घेंघा (Goitre) रोग किसकी कमी से होता है?", options: ["आयोडीन", "कैल्शियम", "आयरन", "विटामिन A"], answer: 0 },
      { q: "रतौंधी (Night blindness) किस विटामिन की कमी से होता है?", options: ["विटामिन A", "विटामिन B", "विटामिन C", "विटामिन D"], answer: 0 },
      { q: "बच्चों में हड्डियों का मुड़ना (रिकेट्स) किसकी कमी से होता है?", options: ["विटामिन D", "आयोडीन", "सोडियम", "विटामिन K"], answer: 0 },
      { q: "भारत सरकार का प्रमुख पोषण कार्यक्रम कौन-सा है?", options: ["ICDS (आँगनवाड़ी)", "IPL", "NCERT", "RBI"], answer: 0 },
      { q: "मध्याह्न भोजन योजना (Mid-Day Meal) कहाँ चलाई जाती है?", options: ["स्कूलों में", "अस्पतालों में", "बैंकों में", "मॉल में"], answer: 0 },
      { q: "क्वाशियोरकर (Kwashiorkor) रोग किसकी कमी से होता है?", options: ["प्रोटीन", "आयोडीन", "पानी", "नमक"], answer: 0 },
      { q: "विश्व स्वास्थ्य दिवस कब मनाया जाता है?", options: ["7 अप्रैल", "15 अगस्त", "26 जनवरी", "5 जून"], answer: 0 },
      { q: "टीकाकरण (Immunization) बच्चों को किससे बचाता है?", options: ["संक्रामक रोगों से", "ठंड से", "भूख से", "आलस्य से"], answer: 0 },
      { q: "गर्भवती महिलाओं को विशेष रूप से क्या दिया जाता है?", options: ["आयरन और फोलिक एसिड की गोलियाँ", "अधिक नमक", "ठंडे पेय", "कुछ नहीं"], answer: 0 }
    ]],
    ["4. खान-पान व्यवस्था और भोजन सेवा प्रबंधन", [
      { q: "खान-पान व्यवस्था (Catering) का मुख्य कार्य क्या है?", options: ["स्वच्छ, पौष्टिक और स्वादिष्ट भोजन उपलब्ध कराना", "सिर्फ़ बिल बनाना", "खाना फेंकना", "सफ़ाई न करना"], answer: 0 },
      { q: "अस्पतालों और छात्रावासों में भोजन सेवा किस प्रकार की होती है?", options: ["संस्थागत भोजन सेवा", "निजी पिकनिक", "घरेलू", "कोई नहीं"], answer: 0 },
      { q: "भोजन परोसते समय सबसे महत्वपूर्ण क्या है?", options: ["व्यक्तिगत और रसोई की स्वच्छता", "शोर मचाना", "तेज़ दौड़ना", "अँधेरा रखना"], answer: 0 },
      { q: "मेनू (Menu) योजना बनाने से क्या लाभ होता है?", options: ["समय, धन और पोषण का सही संतुलन", "ज़्यादा खर्च", "खाना ख़राब होना", "गड़बड़ी"], answer: 0 },
      { q: "आ ला कार्टे (A la carte) मेनू में ग्राहक:", options: ["अपनी पसंद का अलग-अलग व्यंजन चुनता है", "कुछ नहीं चुनता", "सिर्फ़ पानी पीता है", "घर से खाना लाता है"], answer: 0 },
      { q: "बफे (Buffet) सेवा में लोग भोजन:", options: ["स्वयं लेकर खाते हैं", "वेटर खिलाता है", "नहीं खाते", "पैसा नहीं देते"], answer: 0 },
      { q: "केंद्रीयकृत रसोई में भोजन कहाँ बनता है?", options: ["एक बड़े स्थान पर, फिर वितरित होता है", "हर कमरे में", "सड़क पर", "कहीं नहीं"], answer: 0 },
      { q: "भोजन सेवा प्रबंधक के पास कौन-सा गुण होना चाहिए?", options: ["नेतृत्व और संचार कौशल", "गुस्सा", "आलस्य", "लापरवाही"], answer: 0 },
      { q: "ग्राहक संतुष्टि किस पर निर्भर करती है?", options: ["स्वाद, स्वच्छता और विनम्र सेवा", "सिर्फ़ ऊँची कीमत", "देरी से सेवा", "गंदा बर्तन"], answer: 0 },
      { q: "भोजन की बर्बादी रोकने का सही उपाय है:", options: ["मात्रा का सही अनुमान और उचित भंडारण", "अधिक बनाना", "फ़्रिज बंद रखना", "बिना ढके रखना"], answer: 0 }
    ]],
    ["5. खाद्य प्रसंस्करण और प्रौद्योगिकी", [
      { q: "खाद्य प्रसंस्करण (Food Processing) का मुख्य लाभ क्या है?", options: ["भोजन को लंबे समय तक सुरक्षित रखना", "भोजन सड़ाना", "स्वाद बिगाड़ना", "वज़न कम करना"], answer: 0 },
      { q: "पाश्चुरीकरण (Pasteurization) मुख्यतः किसके लिए किया जाता है?", options: ["दूध", "चावल", "आटा", "नमक"], answer: 0 },
      { q: "अचार में प्रयुक्त प्राकृतिक परिरक्षक (Preservative) क्या है?", options: ["नमक और तेल", "पानी", "दूध", "चाय"], answer: 0 },
      { q: "जैम और जेली को सुरक्षित रखने के लिए क्या डाला जाता है?", options: ["चीनी", "मिर्च", "हल्दी", "काली मिर्च"], answer: 0 },
      { q: "सब्ज़ियों को उबलते पानी में थोड़े समय डालना कहलाता है:", options: ["ब्लांचिंग (Blanching)", "फ़्राइंग", "बेकिंग", "ग्रिलिंग"], answer: 0 },
      { q: "भोजन से नमी निकालने की प्रक्रिया को कहते हैं:", options: ["निर्जलीकरण (Dehydration)", "जमना", "उबालना", "धोना"], answer: 0 },
      { q: "डिब्बाबंदी (Canning) के जनक किसे माना जाता है?", options: ["निकोलस एपर्ट", "न्यूटन", "एडिसन", "डार्विन"], answer: 0 },
      { q: "शीत भंडारण (Cold Storage) का तापमान रखा जाता है:", options: ["कम (ठंडा)", "बहुत गर्म", "उबलता हुआ", "अत्यधिक"], answer: 0 },
      { q: "दूध से दही बनना किस प्रक्रिया का उदाहरण है?", options: ["किण्वन (Fermentation)", "निर्जलीकरण", "तलना", "सेंकना"], answer: 0 },
      { q: "खाद्य सुरक्षा एवं मानक प्राधिकरण का संक्षिप्त नाम है:", options: ["FSSAI", "CBSE", "BCCI", "ISRO"], answer: 0 }
    ]],
    ["6. खाद्य गुणवत्ता और खाद्य सुरक्षा", [
      { q: "भोजन में अवांछित और हानिकारक पदार्थ मिलाना कहलाता है:", options: ["खाद्य मिलावट (Adulteration)", "खाद्य संरक्षण", "पोषण", "पाश्चुरीकरण"], answer: 0 },
      { q: "भारत में खाद्य मानक प्रमाणन चिह्न कौन-सा है?", options: ["FSSAI / AGMARK / FPO", "Hallmark केवल", "ISI केवल टीवी", "कोई नहीं"], answer: 0 },
      { q: "दूध में सामान्यतः किसकी मिलावट की जाती है?", options: ["पानी या स्टार्च", "सोना", "लोहा", "कागज"], answer: 0 },
      { q: "सरसों के तेल में किस हानिकारक तेल की मिलावट से ड्रॉप्सी रोग होता है?", options: ["आर्जेमोन तेल", "नारियल तेल", "घी", "जैतून तेल"], answer: 0 },
      { q: "AGMARK चिह्न किन उत्पादों पर लगाया जाता है?", options: ["कृषि उत्पाद (मसाले, घी, तेल)", "मोबाइल फोन", "कपड़े", "जूते"], answer: 0 },
      { q: "पैकेटबंद भोजन ख़रीदते समय क्या अवश्य देखना चाहिए?", options: ["Manufacturing व Expiry Date", "सिर्फ़ रंग", "वज़न नहीं", "कवर का चित्र"], answer: 0 },
      { q: "हल्दी में पीलापन बढ़ाने के लिए किस रसायन की मिलावट खतरनाक है?", options: ["मेटानिल येलो", "नमक", "चीनी", "पानी"], answer: 0 },
      { q: "खाद्य विषाक्तता (Food Poisoning) मुख्यतः किसके कारण होती है?", options: ["जीवाणु (Bacteria) और दूषित भोजन", "ताज़ा फल", "उबला पानी", "सफ़ाई"], answer: 0 },
      { q: "FPO चिह्न किन उत्पादों पर लगता है?", options: ["फल व सब्ज़ी उत्पाद (जैम, अचार, जूस)", "सोने के गहने", "इलेक्ट्रॉनिक सामान", "किताबें"], answer: 0 },
      { q: "HACCP प्रणाली का उपयोग किसके लिए किया जाता है?", options: ["खाद्य सुरक्षा सुनिश्चित करने हेतु", "बैंक खाते", "रेल टिकट", "स्कूल परीक्षा"], answer: 0 }
    ]],
    ["7. प्रारंभिक बाल्यावस्था देखभाल और शिक्षा", [
      { q: "प्रारंभिक बाल्यावस्था देखभाल (ECCE) किस आयु वर्ग के लिए है?", options: ["जन्म से 6 या 8 वर्ष", "18 से 25 वर्ष", "40 से 50 वर्ष", "60 से ऊपर"], answer: 0 },
      { q: "क्रेच (Crèche) किसके लिए उपयोगी होते हैं?", options: ["कामकाजी माता-पिता के छोटे बच्चों के लिए", "बुजुर्गों के लिए", "कॉलेज छात्रों के लिए", "किसानों के लिए"], answer: 0 },
      { q: "बच्चों के सीखने का सबसे प्राकृतिक तरीका क्या है?", options: ["खेल-खेल में सीखना", "डाँट-फटकार", "रटना", "सज़ा"], answer: 0 },
      { q: "माँ का दूध शिशु के लिए सबसे उत्तम क्यों है?", options: ["इसमें सभी पोषक तत्व और रोग-प्रतिरोधक क्षमता होती है", "यह महँगा है", "बाज़ार में मिलता है", "स्वादहीन है"], answer: 0 },
      { q: "आँगनवाड़ी केंद्र किस योजना के अंतर्गत चलाए जाते हैं?", options: ["ICDS", "UPI", "GST", "RBI"], answer: 0 },
      { q: "शिशु में सामाजिक विकास की शुरुआत कहाँ से होती है?", options: ["परिवार से", "अस्पताल से", "बाज़ार से", "ऑफ़िस से"], answer: 0 },
      { q: "प्री-स्कूल शिक्षक में कौन-सा गुण आवश्यक है?", options: ["धैर्य, प्रेम और रचनात्मकता", "क्रोध", "कठोरता", "उदासीनता"], answer: 0 },
      { q: "बच्चों के सर्वांगीण विकास में शामिल हैं:", options: ["शारीरिक, मानसिक, सामाजिक और भाषाई विकास", "केवल खेल", "केवल सोना", "केवल रोना"], answer: 0 },
      { q: "मोंटेसरी शिक्षा पद्धति किसने शुरू की थी?", options: ["डॉ. मारिया मोंटेसरी", "महात्मा गांधी", "रवींद्रनाथ टैगोर", "न्यूटन"], answer: 0 },
      { q: "नवजात शिशु को पहले 6 महीने तक केवल क्या पिलाना चाहिए?", options: ["माँ का दूध", "गाय का कच्चा दूध", "चाय", "ठंडा पानी"], answer: 0 }
    ]],
    ["8. विशेष शिक्षा और सहायक सेवाएँ", [
      { q: "विशेष आवश्यकता वाले बच्चों (CWSN) के लिए शिक्षा को क्या कहते हैं?", options: ["विशेष एवं समावेशी शिक्षा", "कठोर शिक्षा", "असामान्य शिक्षा", "कोई नहीं"], answer: 0 },
      { q: "समावेशी शिक्षा (Inclusive Education) का अर्थ है:", options: ["सामान्य और विशेष बच्चों को एक साथ पढ़ाना", "अलग-अलग रखना", "पढ़ाई बंद करना", "केवल घर पर"], answer: 0 },
      { q: "दृष्टिबाधित बच्चों की पढ़ने की लिपि क्या कहलाती है?", options: ["ब्रेल लिपि", "रोमन लिपि", "फ़ारसी लिपि", "कोड भाषा"], answer: 0 },
      { q: "श्रवणबाधित (कम सुनने वाले) बच्चों के लिए सहायक उपकरण है:", options: ["श्रवण यंत्र (Hearing Aid)", "चश्मा", "छड़ी", "घड़ी"], answer: 0 },
      { q: "सांकेतिक भाषा (Sign Language) किनके लिए उपयोगी है?", options: ["मूक-बधिर लोगों के लिए", "सिर्फ़ ड्राइवर", "सिर्फ़ डॉक्टर", "किसी के नहीं"], answer: 0 },
      { q: "ब्रेल लिपि का आविष्कार किसने किया था?", options: ["लुई ब्रेल", "थॉमस एडिसन", "ग्राहम बेल", "आइंस्टीन"], answer: 0 },
      { q: "विशेष शिक्षकों को बच्चों के प्रति कैसा व्यवहार रखना चाहिए?", options: ["सहानुभूतिपूर्ण और प्रोत्साहित करने वाला", "गुस्से वाला", "उपेक्षापूर्ण", "डराने वाला"], answer: 0 },
      { q: "IEP का पूरा नाम है:", options: ["Individualized Education Programme", "Indian Exam Paper", "Internal Email Post", "None"], answer: 0 },
      { q: "दिव्यांगजन अधिकार अधिनियम भारत में किस वर्ष पारित हुआ?", options: ["2016", "2000", "1990", "1980"], answer: 0 },
      { q: "पढ़ने-लिखने में कठिनाई से जुड़ी अक्षमता को कहते हैं:", options: ["डिस्लेक्सिया (Dyslexia)", "मलेरिया", "एनीमिया", "स्कर्वी"], answer: 0 }
    ]],
    ["9. बच्चों, युवाओं और वृद्धजनों के लिए सहायक सेवाओं का प्रबंधन", [
      { q: "अनाथ और बेसहारा बच्चों की देखभाल करने वाली संस्थाएँ हैं:", options: ["बाल गृह (Children's Homes)", "होटल", "मॉल", "बैंक"], answer: 0 },
      { q: "वरिष्ठ नागरिकों (वृद्धजनों) के लिए मुख्य संस्था कौन-सी है?", options: ["वृद्धाश्रम (Old Age Home)", "स्कूल", "सिनेमा", "बाज़ार"], answer: 0 },
      { q: "युवाओं को गलत आदतों से बचाने के लिए क्या आवश्यक है?", options: ["सही मार्गदर्शन, खेल और कौशल प्रशिक्षण", "उपेक्षा", "अकेलापन", "दंड"], answer: 0 },
      { q: "बच्चों की आपातकालीन हेल्पलाइन नंबर भारत में क्या है?", options: ["1098 (चाइल्डलाइन)", "9999", "2000", "5555"], answer: 0 },
      { q: "NSS का पूरा नाम क्या है?", options: ["National Service Scheme", "National Sports System", "New School Setup", "None"], answer: 0 },
      { q: "वृद्धजनों को सबसे अधिक किस चीज़ की आवश्यकता होती है?", options: ["परिवार का प्यार, सम्मान और स्वास्थ्य सेवा", "अकेलापन", "शोर", "तेज़ संगीत"], answer: 0 },
      { q: "किशोरावस्था में सबसे प्रमुख परिवर्तन होता है:", options: ["शारीरिक, मानसिक और भावनात्मक परिवर्तन", "कोई बदलाव नहीं", "केवल कद घटना", "केवल नींद"], answer: 0 },
      { q: "NGO का पूरा नाम क्या है?", options: ["Non-Governmental Organization", "National Gas Office", "New General Order", "None"], answer: 0 },
      { q: "गोद लेने (Adoption) की प्रक्रिया भारत में किसके द्वारा नियंत्रित होती है?", options: ["CARA", "TRAI", "SEBI", "RBI"], answer: 0 },
      { q: "सहायक सेवाओं के प्रबंधक में कौन-सा कौशल ज़रूरी है?", options: ["संप्रेषण, योजना और संवेदनशीलता", "लापरवाही", "गुस्सा", "डर"], answer: 0 }
    ]],
    ["10. वस्त्र एवं परिधान के लिए डिज़ाइन", [
      { q: "डिज़ाइन के मुख्य तत्व कौन-से हैं?", options: ["रेखा, आकार, रंग और बनावट", "केवल पानी", "केवल वजन", "केवल कीमत"], answer: 0 },
      { q: "लाल, पीला और नीला कौन-से रंग हैं?", options: ["प्राथमिक रंग (Primary colours)", "द्वितीयक रंग", "तटस्थ रंग", "काला रंग"], answer: 0 },
      { q: "गर्म रंगों (Warm colours) का उदाहरण क्या है?", options: ["लाल, नारंगी और पीला", "नीला और हरा", "सफ़ेद और भूरा", "काला"], answer: 0 },
      { q: "ठंडे रंगों (Cool colours) का उदाहरण क्या है?", options: ["नीला, हरा और बैंगनी", "लाल और पीला", "नारंगी", "गुलाबी गहरा"], answer: 0 },
      { q: "खड़ी रेखाएँ (Vertical lines) पहनावे में क्या प्रभाव डालती हैं?", options: ["व्यक्ति को लंबा और पतला दिखाती हैं", "छोटा दिखाती हैं", "मोटा दिखाती हैं", "कुछ नहीं"], answer: 0 },
      { q: "आड़ी रेखाएँ (Horizontal lines) पहनावे में क्या प्रभाव डालती हैं?", options: ["व्यक्ति को चौड़ा/छोटा दिखाती हैं", "बहुत लंबा", "गायब", "नीला"], answer: 0 },
      { q: "लाल और पीला रंग मिलाने से कौन-सा रंग बनता है?", options: ["नारंगी", "हरा", "बैंगनी", "काला"], answer: 0 },
      { q: "सफ़ेद, काला और धूसर (Grey) कहलाते हैं:", options: ["तटस्थ रंग (Neutral colours)", "प्राथमिक रंग", "चमकीले रंग", "गर्म रंग"], answer: 0 },
      { q: "किसी भी डिज़ाइन में सभी हिस्सों के सुमेल को कहते हैं:", options: ["सामंजस्य (Harmony)", "असंतुलन", "विरोध", "टूटन"], answer: 0 },
      { q: "छोटे और भारी शरीर वाले लोगों के लिए उपयुक्त प्रिंट है:", options: ["छोटे प्रिंट और खड़ी धारियाँ", "बहुत बड़े फूल", "चौड़ी आड़ी धारियाँ", "चमकीला लाल"], answer: 0 }
    ]],
    ["11. फैशन डिज़ाइन और व्यापार", [
      { q: "फैशन का अर्थ है:", options: ["किसी समय विशेष में प्रचलित वस्त्र शैली", "पुराने फटे कपड़े", "सिर्फ़ काला रंग", "कोई शैली नहीं"], answer: 0 },
      { q: "जो शैली लंबे समय तक लोकप्रिय रहती है उसे कहते हैं:", options: ["क्लासिक (Classic)", "फैड (Fad)", "नुक़सान", "कचरा"], answer: 0 },
      { q: "जो शैली बहुत कम समय के लिए आती है उसे कहते हैं:", options: ["फैड (Fad)", "क्लासिक", "इतिहास", "सभ्यता"], answer: 0 },
      { q: "फैशन चक्र (Fashion Cycle) का आकार कैसा होता है?", options: ["घंटी (Bell) के आकार का", "चौकोर", "त्रिभुज", "सीधी रेखा"], answer: 0 },
      { q: "विश्व की प्रमुख फैशन राजधानी मानी जाती है:", options: ["पेरिस", "काठमांडू", "पटना", "राँची"], answer: 0 },
      { q: "उच्च स्तरीय व्यक्तिगत डिज़ाइन वाले परिधान कहलाते हैं:", options: ["हाउते कॉउचर (Haute Couture)", "रद्दी", "थोक", "पुरानी पोशाक"], answer: 0 },
      { q: "तैयार वस्त्रों (Ready-to-wear) को फ़्रेंच में कहते हैं:", options: ["Pret-a-Porter", "Menu", "Buffet", "Salon"], answer: 0 },
      { q: "फैशन मर्चेंडाइज़िंग का संबंध किससे है?", options: ["सही समय, कीमत व स्थान पर वस्त्र की बिक्री से", "सिर्फ़ सिलाई", "खाना पकाना", "खेती"], answer: 0 },
      { q: "भारत में राष्ट्रीय फैशन प्रौद्योगिकी संस्थान है:", options: ["NIFT", "AIIMS", "IIT", "IIM"], answer: 0 },
      { q: "फैशन व्यापार में ग्राहक की पसंद जानना कहलाता है:", options: ["बाज़ार अनुसंधान (Market Research)", "लापरवाही", "नुक़सान", "सिलाई"], answer: 0 }
    ]],
    ["12. संस्थाओं में वस्त्रों की देखभाल और रखरखाव", [
      { q: "अस्पतालों और होटलों के बड़े पैमाने के कपड़ों की धुलाई होती है:", options: ["व्यावसायिक लॉन्ड्री में", "बाल्टी में", "नदी किनारे", "कहीं नहीं"], answer: 0 },
      { q: "सूती वस्त्रों के लिए सबसे उपयुक्त धुलाई विधि है:", options: ["रगड़ना और गर्म पानी से धोना", "ड्राई क्लीनिंग ही", "ब्लीच में जलाना", "धूप न लगाना"], answer: 0 },
      { q: "ऊनी वस्त्रों को धोते समय किस तापमान का पानी उपयोग करना चाहिए?", options: ["गुनगुना या ठंडा पानी", "उबलता पानी", "तेज़ाब वाला", "कोई नहीं"], answer: 0 },
      { q: "रेशमी (Silk) वस्त्रों के लिए सबसे अच्छी विधि है:", options: ["ड्राई क्लीनिंग या हल्के साबुन से दबाकर धोना", "ब्रश से रगड़ना", "उबालना", "मशीन में पीटना"], answer: 0 },
      { q: "लॉन्ड्री में धुलाई के बाद कपड़ों की नमी निकालने वाली मशीन है:", options: ["हाइड्रो-एक्सट्रैक्टर", "ओवन", "मिक्सर", "हीटर"], answer: 0 },
      { q: "वस्त्रों पर लगे दाग़-धब्बों को तुरंत साफ़ करने से क्या लाभ होता है?", options: ["दाग़ आसानी से छूट जाते हैं", "कपड़ा फट जाता है", "रंग उड़ता है", "कुछ नहीं"], answer: 0 },
      { q: "स्याही के दाग़ हटाने के लिए क्या उपयोग करते हैं?", options: ["नींबू का रस या स्प्रिट", "सरसों का तेल", "घी", "मिट्टी"], answer: 0 },
      { q: "सफ़ेद कपड़ों की चमक बढ़ाने के लिए किसका उपयोग किया जाता है?", options: ["नील (Blue)", "काला रंग", "तेल", "चीनी"], answer: 0 },
      { q: "लंबे समय तक वस्त्रों को सुरक्षित रखने से पहले उन्हें:", options: ["साफ़, सूखा और तह करके रखना चाहिए", "गीला रखना", "गंदा रखना", "धूप में जलाना"], answer: 0 },
      { q: "कपड़ों को इस्त्री करने का मुख्य उद्देश्य है:", options: ["सिलवटें हटाकर आकर्षक बनाना", "कपड़ा जलाना", "गीला करना", "सिकोड़ना"], answer: 0 }
    ]],
    ["13. आतिथ्य प्रबंधन", [
      { q: "आतिथ्य (Hospitality) का मूल सिद्धांत भारतीय संस्कृति में क्या है?", options: ["अतिथि देवो भव", "धन सर्वोपरि", "कठोर व्यवहार", "अकेलापन"], answer: 0 },
      { q: "होटल का वह विभाग जहाँ मेहमान सबसे पहले पहुँचते हैं:", options: ["फ्रंट ऑफिस (Front Office)", "रसोई", "लॉन्ड्री", "स्टोर"], answer: 0 },
      { q: "होटल के कमरों की सफ़ाई और व्यवस्था कौन-सा विभाग करता है?", options: ["हाउसकीपिंग विभाग", "लेखा विभाग", "सुरक्षा", "खरीद"], answer: 0 },
      { q: "चेक-इन (Check-in) का अर्थ है:", options: ["होटल में मेहमान का पंजीकरण और प्रवेश", "बाहर जाना", "खाना खाना", "कमरा बंद करना"], answer: 0 },
      { q: "चेक-आउट (Check-out) का अर्थ है:", options: ["भुगतान करके होटल छोड़ना", "प्रवेश करना", "सोना", "नहाना"], answer: 0 },
      { q: "अतिथि चक्र (Guest Cycle) की कितनी मुख्य अवस्थाएँ होती हैं?", options: ["चार (आगमन पूर्व, आगमन, निवास, प्रस्थान)", "एक", "आठ", "दस"], answer: 0 },
      { q: "रूम सर्विस का संबंध किससे है?", options: ["मेहमान के कमरे में भोजन/सेवा पहुँचाने से", "सड़क बनाने से", "कार बेचने से", "टिकट काटने से"], answer: 0 },
      { q: "आतिथ्य क्षेत्र के कर्मचारी में कौन-सा गुण आवश्यक है?", options: ["मुस्कुराहट, विनम्रता और स्वच्छ पोशाक", "गुस्सा", "आलस्य", "गंदगी"], answer: 0 },
      { q: "कॉनसियर्ज (Concierge) सेवा क्या करती है?", options: ["यात्रा, टिकट व स्थानीय जानकारी में मदद", "कपड़े धोती है", "खाना पकाती है", "बिल्डिंग बनाती है"], answer: 0 },
      { q: "पर्यटन और आतिथ्य उद्योग किस क्षेत्र में आते हैं?", options: ["सेवा क्षेत्र (Service Sector)", "खनन", "कृषि", "निर्माण"], answer: 0 }
    ]],
    ["14. उपभोक्ता शिक्षा और संरक्षण", [
      { q: "उपभोक्ता संरक्षण अधिनियम भारत में सबसे पहले कब लागू हुआ?", options: ["1986 (नया 2019)", "1950", "1970", "2005"], answer: 0 },
      { q: "'जागो ग्राहक जागो' अभियान किसके लिए चलाया गया?", options: ["उपभोक्ता जागरूकता के लिए", "फ़िल्म प्रचार", "क्रिकेट", "स्कूल छुट्टी"], answer: 0 },
      { q: "सोने के गहनों की शुद्धता का मानक चिह्न क्या है?", options: ["हॉलमार्क (Hallmark)", "AGMARK", "FPO", "Woolmark"], answer: 0 },
      { q: "ऊनी वस्त्रों की शुद्धता का चिह्न क्या है?", options: ["वूलमार्क (Woolmark)", "ISI", "Hallmark", "FPO"], answer: 0 },
      { q: "ISI चिह्न किन उत्पादों पर लगाया जाता है?", options: ["औद्योगिक व विद्युत उपकरणों पर", "फलों पर", "अचार पर", "सब्ज़ी पर"], answer: 0 },
      { q: "उपभोक्ता का एक प्रमुख अधिकार है:", options: ["सूचना और सुरक्षा का अधिकार", "दुकान तोड़ना", "बिना पैसे सामान लेना", "झूठ बोलना"], answer: 0 },
      { q: "उपभोक्ता शिकायत निवारण के लिए कितने स्तर की अदालतें हैं?", options: ["तीन (जिला, राज्य, राष्ट्रीय आयोग)", "एक", "दस", "पाँच"], answer: 0 },
      { q: "सामान ख़रीदने के बाद हमेशा क्या माँगना चाहिए?", options: ["पक्का बिल (रसीद)", "सिर्फ़ थैला", "खाली डिब्बा", "कुछ नहीं"], answer: 0 },
      { q: "MRP का पूरा नाम क्या है?", options: ["Maximum Retail Price", "Minimum Rate Product", "Modern Radio Price", "None"], answer: 0 },
      { q: "राष्ट्रीय उपभोक्ता अधिकार दिवस भारत में कब मनाया जाता है?", options: ["24 दिसंबर", "15 अगस्त", "26 जनवरी", "2 अक्टूबर"], answer: 0 }
    ]],
    ["15. विकास संचार तथा पत्रकारिता", [
      { q: "विकास संचार (Development Communication) का मुख्य उद्देश्य है:", options: ["समाज में सकारात्मक बदलाव और जागरूकता लाना", "अफ़वाह फैलाना", "लोगों को डराना", "मनोरंजन ही"], answer: 0 },
      { q: "जनसंचार (Mass Media) का एक प्रमुख माध्यम है:", options: ["रेडियो, टीवी, समाचार पत्र और इंटरनेट", "केवल डायरी", "केवल पत्र", "कानाफूसी"], answer: 0 },
      { q: "सामुदायिक रेडियो किसके लिए विशेष उपयोगी होता है?", options: ["स्थानीय गाँव/समुदाय की भाषा में सूचना देने के लिए", "विदेशी खबरों के लिए ही", "फ़िल्मों के लिए ही", "किसी के लिए नहीं"], answer: 0 },
      { q: "स्वच्छ भारत अभियान या पल्स पोलियो विज्ञापन उदाहरण हैं:", options: ["अभियान (Campaign)", "चुटकुला", "नाटक केवल", "कविता"], answer: 0 },
      { q: "पत्रकारिता के क्षेत्र में काम करने वाले व्यक्ति को कहते हैं:", options: ["पत्रकार (Journalist)", "रसोइया", "दर्ज़ी", "बढ़ई"], answer: 0 },
      { q: "रेड रिबन एक्सप्रेस अभियान किस बीमारी के बारे में जागरूकता के लिए चलाया गया?", options: ["HIV / AIDS", "जुकाम", "डेंगू", "पीलिया"], answer: 0 },
      { q: "नुक्कड़ नाटक किस प्रकार का संचार माध्यम है?", options: ["पारंपरिक और प्रभावी लोक माध्यम", "डिजिटल", "इलेक्ट्रॉनिक", "महँगा"], answer: 0 },
      { q: "प्रिंट मीडिया का उदाहरण है:", options: ["समाचार पत्र और पत्रिकाएँ", "टीवी", "रेडियो", "इंटरनेट"], answer: 0 },
      { q: "पत्रकार को समाचार लिखते समय क्या ध्यान रखना चाहिए?", options: ["सच्चाई, निष्पक्षता और स्पष्टता", "झूठ", "पक्षपात", "भ्रम"], answer: 0 },
      { q: "ICT का पूरा नाम है:", options: ["Information and Communication Technology", "Indian Cricket Team", "Internal Cable TV", "None"], answer: 0 }
    ]],
    ["16. निगमित संप्रेषण तथा जनसंपर्क", [
      { q: "जनसंपर्क (Public Relations) का मुख्य कार्य क्या है?", options: ["संगठन और जनता के बीच अच्छे संबंध व विश्वास बनाना", "झगड़ा कराना", "सामान छुपाना", "बंद करना"], answer: 0 },
      { q: "PR का पूरा नाम है:", options: ["Public Relations", "Private Room", "Press Report", "Post Rate"], answer: 0 },
      { q: "किसी कंपनी की सकारात्मक छवि बनाने वाले विभाग को कहते हैं:", options: ["निगमित संप्रेषण / PR विभाग", "लॉन्ड्री", "किचन", "पार्किंग"], answer: 0 },
      { q: "प्रेस विज्ञप्ति (Press Release) किसे भेजी जाती है?", options: ["समाचार पत्रों और मीडिया संस्थानों को", "केवल पड़ोसियों को", "स्कूल बच्चों को", "किसी को नहीं"], answer: 0 },
      { q: "आंतरिक संप्रेषण (Internal Communication) किसके बीच होता है?", options: ["संगठन के कर्मचारियों के बीच", "विदेशियों के बीच", "दुश्मनों के बीच", "किसी के नहीं"], answer: 0 },
      { q: "बाह्य संप्रेषण (External Communication) किसके साथ किया जाता है?", options: ["ग्राहकों, मीडिया और समाज के साथ", "केवल खुद से", "दीवारों से", "मशीनों से"], answer: 0 },
      { q: "संकट के समय कंपनी की छवि बचाना कहलाता है:", options: ["संकट प्रबंधन (Crisis Management)", "प्रचार बंद करना", "झूठ बोलना", "लापरवाही"], answer: 0 },
      { q: "PR अधिकारी में कौन-सा कौशल सबसे महत्वपूर्ण है?", options: ["उत्कृष्ट लेखन, वाक्पटुता और सुनने की क्षमता", "मौन रहना", "गुस्सा करना", "घमंड"], answer: 0 },
      { q: "वार्षिक रिपोर्ट किसका उदाहरण है?", options: ["संगठन के प्रदर्शन का संचार दस्तावेज़", "कहानी की किताब", "फ़िल्म टिकट", "रसीद"], answer: 0 },
      { q: "CSR का पूरा नाम है:", options: ["Corporate Social Responsibility", "Central School Rule", "City Safety Road", "None"], answer: 0 }
    ]]
  ];

  hsChapters.forEach(function (pair) {
    setQs("Home Science", pair[0], pair[1]);
  });
})();
