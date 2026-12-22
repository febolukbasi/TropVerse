/* TropDaily's hand-made content. One item per line, so adding more is easy:
   groups  4 groups of 4, "name: a, b, c, d" separated by " / "
   pins    question | lat | lon | km that still counts as spot on | answer
   events  year | what happened (negative = BC)
   sizes   question | value | unit
   rare    question | answers from most obvious to rarest (other spellings after "=") */
window.TD_DATA = (() => {
  "use strict";
  const lines = (s) => s.trim().split("\n").map((l) => l.trim()).filter(Boolean);

  const groups = lines(`
Planets: Mercury, Venus, Mars, Saturn / Metals: Iron, Copper, Tin, Zinc / Chocolate bars: Twix, Snickers, Bounty, Galaxy / Car makers: Ford, Honda, Seat, Tesla
Things with keys: Piano, Map, Keyboard, Janitor / Things with teeth: Comb, Saw, Zip, Shark / Things with wings: Plane, Penguin, Angel, Museum / Things with scales: Fish, Dragon, Justice, Bathroom
Shades of blue: Navy, Royal, Sky, Baby / Shades of green: Olive, Lime, Mint, Forest / Shades of red: Ruby, Cherry, Brick, Scarlet / Shades of yellow: Lemon, Canary, Mustard, Gold
Pasta: Penne, Fusilli, Orzo, Farfalle / Cheese: Brie, Feta, Gouda, Edam / Bread: Naan, Pita, Bagel, Baguette / Coffee: Latte, Mocha, Espresso, Cortado
___ ball: Foot, Basket, Snow, Eye / ___ house: Green, Light, Power, Ware / ___ fly: Butter, Dragon, House, Horse / ___ paper: Wall, News, Sand, Toilet
Capitals in Europe: Rome, Vienna, Oslo, Athens / Capitals in Asia: Seoul, Hanoi, Tokyo, Doha / Capitals in Africa: Cairo, Nairobi, Rabat, Accra / Capitals in South America: Lima, Quito, Bogotá, Caracas
Chess pieces: King, Queen, Rook, Knight / Beds: Single, Double, Bunk, Twin / Card games: Bridge, Snap, Hearts, Rummy / Birds: Crow, Swan, Robin, Finch
Dances: Tango, Waltz, Salsa, Foxtrot / Dips: Hummus, Guacamole, Tzatziki, Pesto / NATO alphabet: Bravo, Delta, Romeo, Juliett / Hotel chains: Hilton, Marriott, Ibis, Hyatt
Sharks: Hammerhead, Tiger, Nurse, Bull / Bears: Polar, Brown, Sun, Black / Whales: Blue, Sperm, Killer, Humpback / Seals: Harp, Leopard, Elephant, Monk
Famous Toms: Hanks, Cruise, Holland, Hardy / Famous Emmas: Watson, Stone, Thompson, Roberts / Famous Chrises: Evans, Pratt, Pine, Rock / Famous Jennifers: Lopez, Aniston, Lawrence, Garner
Currencies: Yen, Rand, Euro, Peso / Units of weight: Gram, Ounce, Stone, Tonne / Units of length: Metre, Inch, Yard, Mile / Units of time: Second, Hour, Decade, Week
Instruments you blow: Flute, Trumpet, Oboe, Tuba / Instruments you hit: Drum, Triangle, Cymbal, Xylophone / Instruments you bow: Violin, Cello, Viola, Fiddle / Instruments you pluck: Harp, Banjo, Lute, Ukulele
Greek letters: Alpha, Gamma, Omega, Sigma / Greek gods: Zeus, Apollo, Hermes, Ares / Greek islands: Crete, Corfu, Rhodes, Santorini / Greek food: Gyros, Moussaka, Souvlaki, Feta
Rivers: Nile, Rhine, Danube, Thames / Deserts: Gobi, Sahara, Atacama, Namib / Mountains: Everest, Etna, Elbrus, Blanc / Lakes: Como, Victoria, Garda, Baikal
Parts of a tree: Trunk, Branch, Root, Leaf / Parts of a book: Spine, Page, Cover, Chapter / Parts of a shoe: Tongue, Sole, Heel, Lace / Parts of a face: Chin, Nose, Cheek, Brow
Baby animals: Puppy, Calf, Foal, Cub / Animal homes: Den, Hive, Nest, Burrow / Animal groups: Herd, Flock, Pack, Pride / Animal sounds: Moo, Bark, Roar, Quack
Dog breeds: Boxer, Poodle, Beagle, Pug / Cat breeds: Persian, Siamese, Bengal, Sphynx / Rabbit words: Bunny, Warren, Hutch, Burrow / Horse gaits: Walk, Trot, Canter, Gallop
Pixar films: Up, Cars, Coco, Brave / Disney princesses: Belle, Ariel, Mulan, Jasmine / Lion King characters: Simba, Scar, Timon, Nala / Toy Story characters: Woody, Buzz, Jessie, Rex
Shakespeare plays: Hamlet, Macbeth, Othello, Cymbeline / Shakespeare lovers: Romeo, Rosalind, Beatrice, Orlando / Dickens novels: Oliver Twist, Bleak House, Hard Times, Little Dorrit / Jane Austen novels: Emma, Persuasion, Mansfield Park, Sanditon
Wonders of nature: Aurora, Geyser, Canyon, Glacier / Weather: Hail, Fog, Sleet, Drizzle / Storms: Hurricane, Blizzard, Tornado, Cyclone / Winds: Mistral, Sirocco, Bora, Zephyr
Gemstones: Ruby, Emerald, Topaz, Opal / Flowers: Rose, Tulip, Lily, Daisy / Herbs: Basil, Thyme, Dill, Parsley / Spices: Cumin, Paprika, Turmeric, Nutmeg
Tennis words: Ace, Deuce, Love, Volley / Golf words: Birdie, Bogey, Caddie, Par / Football words: Offside, Corner, Penalty, Throw-in / Cricket words: Wicket, Over, Googly, Innings
Hairstyles: Bob, Mullet, Fringe, Bun / Hats: Beret, Fedora, Beanie, Trilby / Shoes: Loafer, Sandal, Brogue, Clog / Coats: Parka, Trench, Duffel, Puffer
Keyboard keys: Shift, Escape, Enter, Tab / Space ___: Ship, Station, Suit, Craft / Web browsers: Chrome, Safari, Edge, Opera / File types: Zip, Gif, Doc, Pdf
Colours in other languages: Rouge, Blanco, Verde, Schwarz / Hello in other languages: Hola, Ciao, Bonjour, Aloha / One in other languages: Uno, Eins, Ichi, Un / Thanks in other languages: Gracias, Merci, Danke, Arigato
Tom ___: Cat, Boy, Sawyer, Yam / Jack ___: Pot, Frost, Sparrow, Hammer / Peter ___: Pan, Rabbit, Parker, Griffin / Harry ___: Potter, Styles, Kane, Houdini
Bones: Femur, Tibia, Rib, Skull / Organs: Liver, Kidney, Heart, Lung / Muscles: Biceps, Calf, Quad, Glute / Joints: Knee, Elbow, Hip, Ankle
Fruit with a stone: Peach, Plum, Cherry, Apricot / Citrus fruit: Lemon, Lime, Orange, Grapefruit / Berries by name: Blue, Straw, Rasp, Goose / Tropical fruit: Mango, Papaya, Guava, Lychee
Programming languages: Python, Java, Ruby, Swift / Snakes: Cobra, Viper, Mamba, Boa / Fast words: Rapid, Quick, Brisk, Speedy / Coffee words: Roast, Bean, Grind, Brew
Taylor Swift albums: Lover, Red, Midnights, Evermore / Beatles albums: Help!, Revolver, Let It Be, Abbey Road / Adele albums: 19, 21, 25, 30 / Coldplay albums: Parachutes, X&Y, Ghost Stories, Everyday Life
Yoga poses: Tree, Cobra, Plank, Bridge / Swimming strokes: Butterfly, Crawl, Backstroke, Breaststroke / Gym machines: Treadmill, Rower, Leg press, Stairmaster / Martial arts: Judo, Karate, Aikido, Taekwondo
Knots: Reef, Bowline, Granny, Slip / Boats: Canoe, Yacht, Ferry, Kayak / Boat parts: Mast, Hull, Rudder, Keel / Pirate things: Parrot, Plank, Eyepatch, Treasure
Bridges: Golden Gate, Tower, Rialto, Brooklyn / Towers: Eiffel, Leaning, CN, Babel / Museums: Louvre, Prado, Uffizi, Hermitage / Airports: Heathrow, Schiphol, Changi, Gatwick
Silent K: Knee, Knife, Knot, Knit / Silent W: Wrist, Wreck, Wrong, Write / Silent B: Thumb, Lamb, Comb, Debt / Silent G: Gnome, Sign, Gnat, Reign
Palindromes: Kayak, Level, Radar, Civic / Words with double Z: Pizza, Jazz, Puzzle, Fizz / Onomatopoeia: Splash, Boom, Hiss, Clang / Words from Japanese: Emoji, Tsunami, Karaoke, Origami
Famous Pauls: McCartney, Newman, Pogba, Gauguin / Famous Georges: Clooney, Orwell, Lucas, Michael / Famous Michaels: Jordan, Jackson, Caine, Phelps / Famous Davids: Beckham, Bowie, Attenborough, Hockney
Harry Potter characters: Ron, Hermione, Hagrid, Dobby / Hobbits: Frodo, Sam, Merry, Pippin / Star Wars: Leia, Yoda, Rey, Chewbacca / Narnia: Aslan, Lucy, Edmund, Caspian
Things you can break: Record, Promise, Leg, Ice / Things you can catch: Cold, Bus, Ball, Thief / Things you can draw: Curtains, Conclusion, Breath, Picture / Things you can run: Marathon, Bath, Business, Errand
Fast food: Burger, Fries, Nuggets, Hot dog / Sushi words: Nigiri, Maki, Wasabi, Sashimi / Indian dishes: Korma, Biryani, Samosa, Dal / Mexican dishes: Taco, Burrito, Quesadilla, Tamale
Alcohol from grapes: Champagne, Cognac, Port, Prosecco / Alcohol from grain: Whisky, Beer, Sake, Bourbon / Cocktails: Mojito, Negroni, Daiquiri, Cosmopolitan / Soft drinks: Fanta, Sprite, Pepsi, Dr Pepper
US states with four or five letters: Ohio, Utah, Iowa, Maine / US cities: Boston, Denver, Dallas, Miami / US presidents: Lincoln, Grant, Carter, Adams / US rivers: Hudson, Potomac, Missouri, Yukon
Painters: Monet, Picasso, Vermeer, Klimt / Composers: Bach, Chopin, Verdi, Haydn / Scientists: Newton, Curie, Darwin, Tesla / Philosophers: Plato, Kant, Hume, Nietzsche
Clouds: Cirrus, Cumulus, Stratus, Nimbus / Rocks: Granite, Marble, Basalt, Slate / Volcanoes: Vesuvius, Krakatoa, Fuji, Etna / Seas: Red, Black, Baltic, Coral
Board games: Risk, Cluedo, Monopoly, Scrabble / Video games: Tetris, Minecraft, Fortnite, Doom / Playground games: Tag, Hopscotch, Marbles, Leapfrog / Casino games: Roulette, Blackjack, Craps, Baccarat
Hidden animals: Scowl, Crabby, Scatter, Bather / Hidden numbers: Canine, Weight, Bone, Freight / Hidden body parts: Charm, Clipper, Shiny, Learn / Hidden drinks: Steam, Grumpy, Swine, Begin
Kitchen tools: Whisk, Ladle, Grater, Peeler / Garden tools: Rake, Spade, Hoe, Trowel / Workshop tools: Hammer, Chisel, Pliers, Drill / Desk things: Stapler, Pencil, Ruler, Eraser
Ways to cook: Boil, Fry, Bake, Steam / Ways to cut: Chop, Dice, Slice, Mince / Ways to walk: Stroll, March, Stride, Amble / Ways to look: Glance, Stare, Peek, Gaze
Zodiac signs: Leo, Aries, Virgo, Gemini / Star names: Sirius, Vega, Polaris, Rigel / Moons: Titan, Europa, Io, Triton / Space missions: Voyager, Apollo, Cassini, Rosetta
Maths signs: Plus, Minus, Equals, Percent / Types of angle: Acute, Obtuse, Reflex, Right / Quadrilaterals: Square, Kite, Rhombus, Trapezium / 3D shapes: Cube, Cone, Sphere, Pyramid
Horror monsters: Vampire, Werewolf, Zombie, Mummy / Mythical beasts: Unicorn, Phoenix, Griffin, Centaur / Big cats: Lion, Jaguar, Leopard, Tiger / Dinosaurs: Triceratops, Stegosaurus, Diplodocus, Velociraptor
Things with a bank: River, Money, Food, Blood / Things with a shell: Turtle, Egg, Snail, Walnut / Things with a crust: Pie, Earth, Loaf, Pizza / Things with rings: Saturn, Tree trunk, Circus, Jeweller
Car parts: Bonnet, Boot, Clutch, Bumper / Bike parts: Saddle, Pedal, Chain, Spoke / Plane parts: Cockpit, Wing, Fuselage, Aileron / Train things: Carriage, Track, Platform, Buffet
Countries ending in -land: Finland, Poland, Iceland, Thailand / Countries ending in -stan: Pakistan, Kazakhstan, Uzbekistan, Tajikistan / Countries ending in -ia: Bolivia, Zambia, Latvia, Ethiopia / Countries with four letters: Peru, Chad, Oman, Mali
`).map((l) => l.split(" / ").map((g) => { const i = g.indexOf(": "); return { n: g.slice(0, i), w: g.slice(i + 2).split(", ") }; }));

  const pins = lines(`
Where was the Titanic built?|54.61|-5.90|60|Belfast, Northern Ireland
Where did the Titanic sink?|41.73|-49.95|250|the North Atlantic, about 600 km off Newfoundland
Where is Machu Picchu?|-13.16|-72.54|120|near Cusco, Peru
Where did the Wright brothers first fly?|36.02|-75.67|100|Kill Devil Hills, North Carolina
Where were the first modern Olympics held, in 1896?|37.97|23.73|60|Athens, Greece
Where is the Taj Mahal?|27.17|78.04|80|Agra, India
Where did Napoleon lose his last battle, in 1815?|50.68|4.41|60|Waterloo, Belgium
Where is the lowest place on dry land?|31.5|35.48|80|the shore of the Dead Sea, Jordan and Israel
Where is the deepest point in the ocean?|11.35|142.2|300|the Challenger Deep in the Mariana Trench
Where did Vasco da Gama land when he first reached India by sea?|11.38|75.72|100|near Calicut (Kozhikode)
Where is Angkor Wat?|13.41|103.87|80|Siem Reap, Cambodia
Where was Mozart born?|47.80|13.04|60|Salzburg, Austria
Where was Leonardo da Vinci born?|43.78|10.93|60|Vinci, near Florence, Italy
Where is the Mona Lisa?|48.86|2.34|50|the Louvre, Paris
Where did Usain Bolt grow up?|18.35|-77.65|80|Sherwood Content, Jamaica
Where was Freddie Mercury born?|-6.16|39.19|60|Stone Town, Zanzibar
Where is Easter Island?|-27.12|-109.35|200|the Pacific, 3,500 km west of Chile
Where did Darwin study his famous finches?|-0.6|-90.6|200|the Galápagos Islands, Ecuador
Where is Mount Everest?|27.99|86.93|80|the border of Nepal and China
Where is Mount Kilimanjaro?|-3.08|37.35|100|northern Tanzania
Where is the Great Pyramid?|29.98|31.13|60|Giza, near Cairo
Where is Petra, the city cut into pink rock?|30.33|35.44|60|southern Jordan
Where is the Great Zimbabwe ruin?|-20.27|30.93|100|near Masvingo, Zimbabwe
Where does the Amazon river reach the sea?|-0.5|-49.5|250|near Belém and Macapá, Brazil
Where does the Danube reach the sea?|45.2|29.7|100|the Black Sea coast of Romania and Ukraine
Where is Victoria Falls?|-17.92|25.86|80|the border of Zambia and Zimbabwe
Where is Angel Falls, the tallest waterfall?|5.97|-62.54|150|Canaima, Venezuela
Where is Uluru?|-25.34|131.04|150|the middle of Australia
Where was the 1986 nuclear disaster?|51.39|30.10|80|Chernobyl, Ukraine
Where did the first atomic bomb used in war fall?|34.39|132.45|60|Hiroshima, Japan
Where was Nelson Mandela imprisoned for 18 years?|-33.81|18.37|60|Robben Island, near Cape Town
Where was Anne Frank's hiding place?|52.38|4.88|50|Amsterdam, Netherlands
Where was Archduke Franz Ferdinand shot in 1914?|43.86|18.43|60|Sarajevo, Bosnia and Herzegovina
Where did Rosa Parks refuse to give up her bus seat?|32.38|-86.31|100|Montgomery, Alabama
Where was President Kennedy shot?|32.78|-96.81|80|Dallas, Texas
Where is the Burj Khalifa?|25.20|55.27|60|Dubai, United Arab Emirates
Where is the Blue Lagoon hot spring?|63.88|-22.45|60|near Grindavík, Iceland
Where is Stonehenge?|51.18|-1.83|60|Wiltshire, England
Where is Loch Ness?|57.32|-4.42|60|the Scottish Highlands
Where were the Beatles formed?|53.41|-2.99|50|Liverpool, England
Where is the Acropolis?|37.97|23.73|50|Athens, Greece
Where is the Alhambra?|37.18|-3.59|60|Granada, Spain
Where is the Sagrada Família?|41.40|2.17|50|Barcelona, Spain
Where does the Camino de Santiago end?|42.88|-8.54|60|Santiago de Compostela, Spain
Where was Christopher Columbus's first landfall in the Americas?|24.05|-74.5|250|the Bahamas
Where did Columbus set sail from in 1492?|37.23|-6.89|80|Palos de la Frontera, Spain
Where is the southern end of the Suez Canal?|29.93|32.56|80|Suez, Egypt
Where is the Panama Canal?|9.1|-79.7|80|central Panama
Where is Mount Vesuvius?|40.82|14.43|50|near Naples, Italy
Where is Mount Fuji?|35.36|138.73|60|Honshu, Japan
Where is Krakatoa?|-6.10|105.42|100|between Java and Sumatra, Indonesia
Where is the Terracotta Army?|34.38|109.27|100|Xi'an, China
Where is the Forbidden City?|39.92|116.40|60|Beijing, China
Where is the Potala Palace?|29.66|91.12|100|Lhasa, Tibet
Where was the Buddha born, by tradition?|27.47|83.28|100|Lumbini, Nepal
Where is Mecca?|21.42|39.83|60|western Saudi Arabia
Where is the Hagia Sophia?|41.01|28.98|50|Istanbul, Turkey
Where are the balloon rides over Cappadocia?|38.64|34.83|80|Göreme, Turkey
Where is the northernmost capital city?|64.15|-21.94|60|Reykjavík, Iceland
Where is the southernmost capital city?|-41.29|174.78|80|Wellington, New Zealand
Where is La Paz, the highest seat of government in the world?|-16.50|-68.15|80|La Paz, Bolivia
Where is the world's largest salt flat?|-20.13|-67.49|120|Salar de Uyuni, Bolivia
Where are the Nazca Lines?|-14.74|-75.13|100|southern Peru
Where is the statue of Christ the Redeemer?|-22.95|-43.21|60|Rio de Janeiro, Brazil
Where do people dance the tango on Caminito street?|-34.64|-58.36|60|Buenos Aires, Argentina
Where is Cape Horn?|-55.98|-67.27|150|the southern tip of Chile
Where is Chichén Itzá?|20.68|-88.57|100|Yucatán, Mexico
Where was Frida Kahlo born?|19.35|-99.16|60|Coyoacán, Mexico City
Where is the Golden Gate Bridge?|37.82|-122.48|60|San Francisco
Where is the Grand Canyon?|36.1|-112.1|120|Arizona, USA
Where is Mount Rushmore?|43.88|-103.46|120|South Dakota, USA
Where do NASA's Moon rockets launch?|28.57|-80.65|80|Cape Canaveral, Florida
Where is the Space Needle?|47.62|-122.35|60|Seattle, USA
Where is Old Faithful?|44.46|-110.83|120|Yellowstone, Wyoming
Where was Elvis Presley's home, Graceland?|35.05|-90.03|80|Memphis, Tennessee
Where is the birthplace of jazz?|29.95|-90.07|80|New Orleans, Louisiana
Where is Niagara Falls?|43.08|-79.07|60|the border of Canada and the USA
Where was the 1988 Winter Olympics, with the Jamaican bobsled team?|51.05|-114.07|80|Calgary, Canada
Where did Vikings settle in North America?|51.60|-55.53|150|L'Anse aux Meadows, Newfoundland
Where is the northernmost point of mainland Africa?|37.35|9.74|100|Ras Angela, Tunisia
Where is the southernmost point of Africa?|-34.83|20.00|100|Cape Agulhas, South Africa
Where was the ancient city of Carthage?|36.85|10.32|60|near Tunis, Tunisia
Where is Timbuktu?|16.77|-3.01|150|Mali
Where are the rock churches of Lalibela?|12.03|39.04|100|northern Ethiopia
Where is Table Mountain?|-33.96|18.41|60|Cape Town, South Africa
Where do lemurs live in the wild?|-19|46.7|700|Madagascar
Where is the island where the dodo lived?|-20.3|57.55|100|Mauritius
Where do Komodo dragons live?|-8.55|119.49|120|Komodo, Indonesia
Where is the island of Bali?|-8.4|115.19|80|Indonesia
Where is the Sydney Opera House?|-33.86|151.21|60|Sydney, Australia
Where was Hobbiton filmed?|-37.87|175.68|100|Matamata, New Zealand
Where is Bora Bora?|-16.5|-151.74|250|French Polynesia
Where is Pearl Harbor?|21.36|-157.95|120|Oʻahu, Hawaii
Where is the coldest town where people live all year?|63.46|142.79|300|Oymyakon, Russia
Where is Lake Baikal, the deepest lake?|53.5|108.0|300|Siberia, Russia
Where is Red Square?|55.75|37.62|60|Moscow, Russia
Where does the Trans-Siberian Railway end?|43.12|131.89|100|Vladivostok, Russia
Where is the Hermitage museum?|59.94|30.31|60|St Petersburg, Russia
Where is the Global Seed Vault?|78.24|15.45|200|Svalbard, Norway
Where was LEGO invented?|55.73|9.13|60|Billund, Denmark
Where was IKEA founded?|56.55|14.14|80|Älmhult, Sweden
Where does Santa have his official office?|66.54|25.85|100|Rovaniemi, Finland
Where was the Berlin Wall?|52.52|13.40|50|Berlin, Germany
Where is Neuschwanstein, the fairy-tale castle?|47.56|10.75|60|Bavaria, Germany
Where is the Oktoberfest held?|48.13|11.55|50|Munich, Germany
Where was Marie Curie born?|52.25|21.01|60|Warsaw, Poland
Where is Dracula's Bran Castle?|45.51|25.37|80|Transylvania, Romania
Where is the Matterhorn?|45.98|7.66|60|the border of Switzerland and Italy
Where is CERN, home of the Large Hadron Collider and the first web page?|46.23|6.05|50|near Geneva, Switzerland
Where is the Sistine Chapel?|41.90|12.45|50|Vatican City
Where did the pizza Margherita come from?|40.85|14.27|50|Naples, Italy
Where is the Leaning Tower?|43.72|10.40|50|Pisa, Italy
Where did D-Day take place?|49.35|-0.85|80|Normandy, France
Where is the Pont du Gard?|43.95|4.54|80|near Nîmes, France
Where was Napoleon born?|41.92|8.74|60|Ajaccio, Corsica
Where did Napoleon die?|-15.95|-5.70|250|the island of Saint Helena
Where is the Rock of Gibraltar?|36.14|-5.34|50|the southern tip of Spain
Where is the Blue City, Chefchaouen?|35.17|-5.27|80|northern Morocco
Where is the Marina Bay Sands hotel?|1.28|103.86|50|Singapore
Where are the Petronas Towers?|3.16|101.71|60|Kuala Lumpur, Malaysia
Where is Ha Long Bay?|20.91|107.18|80|northern Vietnam
Where is the heart of K-pop, the Gangnam district?|37.50|127.05|50|Seoul, South Korea
Where is the tallest building in Taiwan, Taipei 101?|25.03|121.56|60|Taipei, Taiwan
Where are the Banaue rice terraces?|16.93|121.13|100|Luzon, Philippines
Where is the Registan, the Silk Road square?|39.65|66.98|100|Samarkand, Uzbekistan
Where did Yuri Gagarin take off for space?|45.92|63.34|150|Baikonur, Kazakhstan
Where is the Golden Temple of the Sikhs?|31.62|74.88|80|Amritsar, India
Where is Bollywood?|19.08|72.88|60|Mumbai, India
Where was the ancient city of Babylon?|32.54|44.42|80|near Hillah, Iraq
Where is the ancient Persian capital Persepolis?|29.93|52.89|100|near Shiraz, Iran
Where is the southernmost city of over 50,000 people?|-54.80|-68.30|100|Ushuaia, Argentina
`).map((l) => { const [q, la, lo, r, a] = l.split("|"); return { q, la: +la, lo: +lo, r: +r, a }; });

  const events = lines(`
-776|The first recorded ancient Olympic Games
-753|Rome is founded, by tradition
-490|The Battle of Marathon
-323|Alexander the Great dies
-44|Julius Caesar is murdered
79|Vesuvius buries Pompeii
476|The last Western Roman emperor falls
622|Muhammad moves to Medina, year 1 of the Islamic calendar
800|Charlemagne is crowned emperor
1066|The Battle of Hastings
1088|The University of Bologna is founded, by tradition
1215|Magna Carta is sealed
1271|Marco Polo sets off for China
1325|Tenochtitlan is founded, by tradition
1347|The Black Death reaches Europe
1431|Joan of Arc is executed
1453|Constantinople falls to the Ottomans
1492|Columbus reaches the Americas
1498|Vasco da Gama reaches India by sea
1517|Martin Luther publishes his 95 Theses
1522|The first voyage around the world is completed
1543|Copernicus puts the Sun in the centre
1588|The Spanish Armada is defeated
1602|The Dutch East India Company is founded
1609|Galileo first points a telescope at the sky
1616|Shakespeare dies
1632|Work starts on the Taj Mahal
1642|Rembrandt finishes The Night Watch
1666|The Great Fire of London
1687|Newton publishes his laws of motion
1703|St Petersburg is founded
1755|An earthquake destroys Lisbon
1762|Mozart, aged six, plays for the Austrian empress
1776|The US Declaration of Independence
1783|The first manned balloon flight
1789|The storming of the Bastille
1791|Mozart dies
1796|Edward Jenner gives the first smallpox vaccine
1804|Napoleon crowns himself emperor
1815|The Battle of Waterloo
1818|Frankenstein is published
1824|Beethoven's Ninth Symphony is first performed
1830|The Liverpool to Manchester railway opens
1840|The first postage stamp, the Penny Black
1851|Moby-Dick is published
1859|Darwin publishes On the Origin of Species
1863|The first underground railway opens in London
1865|The US abolishes slavery
1869|The Suez Canal opens
1872|Yellowstone becomes the first national park
1876|Alexander Graham Bell patents the telephone
1883|Krakatoa erupts
1886|The Statue of Liberty is dedicated
1889|The Eiffel Tower opens
1893|New Zealand gives women the vote
1896|The first modern Olympic Games
1901|The first Nobel Prizes are awarded
1903|The Wright brothers' first powered flight
1905|Einstein publishes special relativity
1908|The first Ford Model T
1911|Amundsen reaches the South Pole
1912|The Titanic sinks
1914|The First World War starts
1917|The Russian Revolution
1922|Tutankhamun's tomb is found
1926|Winnie-the-Pooh is published
1928|Alexander Fleming discovers penicillin
1929|The Wall Street Crash
1930|The first football World Cup
1931|The Empire State Building opens
1933|King Kong first climbs the Empire State Building on film
1937|The Golden Gate Bridge opens
1939|The Second World War starts
1940|The Lascaux cave paintings are found
1943|The Little Prince is published
1945|The United Nations is founded
1947|India becomes independent
1949|George Orwell publishes 1984
1951|The Catcher in the Rye is published
1953|Hillary and Tenzing climb Everest
1955|Disneyland opens
1957|Sputnik, the first satellite, is launched
1959|The Barbie doll goes on sale
1961|Yuri Gagarin is the first human in space
1962|The Cuban Missile Crisis
1963|Martin Luther King says "I have a dream"
1966|England wins the World Cup
1967|The first human heart transplant
1969|People walk on the Moon
1971|The first e-mail is sent
1973|The Sydney Opera House opens
1974|The Terracotta Army is found
1975|Jaws is in cinemas
1976|Apple is founded
1977|The first Star Wars film
1979|The Sony Walkman goes on sale
1980|Pac-Man is released
1981|The first Space Shuttle flight
1982|Michael Jackson releases Thriller
1984|Tetris is created
1985|Live Aid
1986|The Chernobyl disaster
1989|The Berlin Wall falls
1990|Nelson Mandela is freed
1991|The Soviet Union breaks up
1992|The first text message is sent
1993|Jurassic Park is in cinemas
1994|The Channel Tunnel opens
1995|Toy Story, the first fully computer-animated feature film
1996|Dolly the sheep is born
1997|The first Harry Potter book
1998|Google is founded
1999|SpongeBob SquarePants starts
2000|The International Space Station gets its first crew
2001|Wikipedia is launched
2002|Euro coins and notes arrive
2003|Concorde makes its last flight
2004|Facebook is launched
2005|YouTube is launched
2007|The first iPhone
2008|The Bitcoin paper is published
2009|Usain Bolt runs 100 metres in 9.58 seconds
2010|The Burj Khalifa opens
2011|Minecraft is officially released
2012|The Mars rover Curiosity lands
2013|Frozen is in cinemas
2015|A spacecraft flies past Pluto for the first time
2016|Pokémon GO is released
2018|France wins its second World Cup
2019|Notre-Dame burns, and the first photo of a black hole is shown
2020|The Summer Olympics are postponed for the first time
2021|The James Webb Space Telescope is launched
2022|ChatGPT is released
2023|India is the first to land near the Moon's south pole
2024|Notre-Dame reopens
`).map((l) => { const i = l.indexOf("|"); return { y: +l.slice(0, i), t: l.slice(i + 1) }; });

  const sizes = lines(`
How tall is the Eiffel Tower?|330|m
How tall is the Burj Khalifa?|828|m
How high is Mount Everest?|8849|m
How high is Mount Fuji?|3776|m
How high is Kilimanjaro?|5895|m
How deep is the Mariana Trench?|10935|m
How deep does the wreck of the Titanic lie?|3800|m
How long was the Titanic?|269|m
How long is the Great Wall of China, all parts together?|21196|km
How long is the Amazon river?|6400|km
How long is the Danube?|2850|km
How long is the Thames?|346|km
How far away is the Moon, on average?|384400|km
How wide is the Moon?|3475|km
How wide is the Earth at the equator?|12756|km
How wide is Jupiter?|142984|km
How long does sunlight take to reach Earth?|499|seconds
How high above the Earth does the International Space Station fly?|400|km
How fast does the International Space Station go?|28000|km/h
How fast does the Earth travel around the Sun?|107000|km/h
How fast does sound travel in air?|343|m/s
How fast did Concorde cruise?|2180|km/h
What speed did a French TGV reach in 2007, the record for a train on wheels?|574.8|km/h
How fast can a cheetah run?|104|km/h
What was Usain Bolt's top speed?|44.7|km/h
How long is a marathon?|42.195|km
How wide is a football goal?|7.32|m
How high is a basketball hoop?|3.05|m
What is the men's long jump world record?|8.95|m
What is the men's high jump world record?|2.45|m
How many bones does an adult have?|206|bones
How many keys does a full piano have?|88|keys
How many days does Mars take to go around the Sun?|687|days
How many days does Mercury take to go around the Sun?|88|days
How many years does Neptune take to go around the Sun?|165|years
How many countries are in Africa (UN members)?|54|countries
How many languages are spoken in the world, roughly?|7100|languages
How many steps go to the top of the Eiffel Tower?|1665|steps
How many floors does the Empire State Building have?|102|floors
How tall is the Statue of Liberty, with its pedestal?|93|m
How tall is Christ the Redeemer, without its pedestal?|30|m
How tall was the Great Pyramid when it was new?|146.6|m
How tall is the Leaning Tower of Pisa?|56|m
How tall is Cologne Cathedral?|157|m
How tall is the tower of Big Ben?|96|m
How heavy is the bell called Big Ben?|13.7|tonnes
How tall is Michelangelo's David?|5.17|m
How tall is the Mona Lisa painting?|77|cm
How long is the main span of the Golden Gate Bridge?|1280|m
How long is the Channel Tunnel?|50.5|km
How long is the Panama Canal?|82|km
How long is the Suez Canal?|193|km
How long is the Trans-Siberian Railway?|9289|km
How long was Route 66?|3940|km
How long was the Berlin Wall?|155|km
How many years did the Berlin Wall stand?|28|years
How many years did the Hundred Years' War last?|116|years
How many years was Elizabeth II queen?|70|years
How long is the Great Barrier Reef?|2300|km
How big is Monaco?|2.1|km²
How big is the Netherlands?|41850|km²
How big is Iceland?|103000|km²
How big is the Sahara?|9200000|km²
How big is Russia?|17098000|km²
How deep is Lake Baikal?|1642|m
How high is Angel Falls?|979|m
How high up is Machu Picchu?|2430|m
How high up is Everest Base Camp in Nepal?|5364|m
How deep is the deepest hole ever drilled (Kola, Russia)?|12262|m
How old is the Earth?|4540|million years
How old is the universe?|13800|million years
How long ago did the big dinosaurs die out?|66|million years
How hot is the surface of the Sun?|5500|°C
How hot is the surface of Venus?|465|°C
At what temperature does iron melt?|1538|°C
At what temperature does gold melt?|1064|°C
How long is an elephant pregnant?|660|days
How long is a dog pregnant?|63|days
How often does a heart beat in a day?|100000|beats
How much blood does an adult have?|5|litres
How many hairs are on a human head?|100000|hairs
How much does a big male African elephant weigh?|6000|kg
How long can a blue whale get?|30|m
How tall is a big male giraffe?|5.5|m
What is the wingspan of an Airbus A380?|79.8|m
How long is a Boeing 747-400?|70.7|m
How much water fills an Olympic pool?|2500000|litres
How many roof tiles does the Sydney Opera House have?|1056000|tiles
How many glass panes does the Louvre pyramid have?|673|panes
How many words are in the first Harry Potter book?|77000|words
How many symbols does the periodic table have?|118|elements
How many squares of all sizes are on a chessboard?|204|squares
How many seconds are in a day?|86400|seconds
`).map((l) => { const [q, v, u] = l.split("|"); return { q, v: +v, u }; });

  /* Rare catch: closed lists only, so a right answer is never refused. The country ones are made in app.js. */
  const rare = lines(`
Name a planet or dwarf planet of our solar system.|Earth, Mars, Jupiter, Saturn, Venus, Pluto, Mercury, Neptune, Uranus, Ceres, Eris, Haumea, Makemake
Name a play by Shakespeare.|Romeo and Juliet, Hamlet, Macbeth, Othello, A Midsummer Night's Dream=Midsummer Night's Dream, King Lear, The Tempest=Tempest, Julius Caesar, Much Ado About Nothing=Much Ado, The Merchant of Venice=Merchant of Venice, Twelfth Night, The Taming of the Shrew=Taming of the Shrew, Richard III, Henry V, As You Like It, Antony and Cleopatra, The Winter's Tale=Winter's Tale, Richard II, The Comedy of Errors=Comedy of Errors, Coriolanus, Titus Andronicus, The Merry Wives of Windsor=Merry Wives of Windsor, Measure for Measure, Henry IV Part 1=Henry IV=Henry IV Part 2, Henry VIII, All's Well That Ends Well, Love's Labour's Lost=Loves Labors Lost, Troilus and Cressida, Henry VI Part 1=Henry VI=Henry VI Part 2=Henry VI Part 3, Cymbeline, King John, Edward III, Pericles, Timon of Athens, The Two Gentlemen of Verona=Two Gentlemen of Verona, The Two Noble Kinsmen=Two Noble Kinsmen
Name a city that has hosted the Summer Olympics.|London, Paris, Tokyo, Athens, Rio de Janeiro=Rio, Beijing, Los Angeles=LA, Sydney, Barcelona, Rome, Berlin, Moscow, Atlanta, Munich, Seoul, Mexico City, Montreal, Amsterdam, Melbourne, Stockholm, Helsinki, Antwerp, St. Louis=Saint Louis
Name a Pixar feature film.|Toy Story, Finding Nemo, Cars, Up, Inside Out, Coco, The Incredibles=Incredibles, Ratatouille, Monsters Inc=Monsters Incorporated, WALL-E, Brave, Toy Story 2, Toy Story 3, Finding Dory, Soul, Luca, Turning Red, Inside Out 2, Elemental, A Bug's Life=Bugs Life, Monsters University, Toy Story 4, Incredibles 2=The Incredibles 2, Lightyear, Cars 2, Onward, Toy Story 5, Cars 3, Elio, Hoppers, The Good Dinosaur=Good Dinosaur
Name a sign of the zodiac.|Leo, Virgo, Gemini, Libra, Taurus, Scorpio, Cancer, Pisces, Aries, Aquarius, Capricorn, Sagittarius
Name one of the twelve animals of the Chinese zodiac.|Dragon, Rat=Mouse, Tiger, Pig=Boar, Monkey, Snake, Rabbit, Horse, Dog, Ox=Cow=Buffalo, Rooster=Chicken=Cock, Goat=Sheep=Ram
Name a letter of the Greek alphabet.|Alpha, Beta, Omega, Delta, Gamma, Pi, Sigma, Theta, Epsilon, Lambda, Omicron, Phi, Psi, Zeta, Kappa, Mu, Iota, Eta, Tau, Chi, Rho, Nu, Upsilon, Xi
Name one of the 50 US states.|California, Texas, Florida, New York, Hawaii, Alaska, Arizona, Nevada, Washington, Georgia, Colorado, Ohio, Michigan, Illinois, Pennsylvania, Virginia, New Jersey, Massachusetts, North Carolina, Utah, Oregon, Tennessee, Louisiana, Alabama, Kansas, Maine, Minnesota, Mississippi, Kentucky, South Carolina, Indiana, Wisconsin, Montana, Missouri, Maryland, Oklahoma, New Mexico, Iowa, Idaho, North Dakota, Arkansas, Connecticut, Vermont, Wyoming, Nebraska, South Dakota, West Virginia, New Hampshire, Rhode Island, Delaware
Name a US state that starts with M.|Michigan, Massachusetts, Maine, Minnesota, Mississippi, Montana, Missouri, Maryland
Name a US state that starts with N.|New York, Nevada, New Jersey, North Carolina, New Mexico, North Dakota, Nebraska, New Hampshire
Name a US state with two words in its name.|New York, New Jersey, North Carolina, New Mexico, South Carolina, North Dakota, South Dakota, West Virginia, New Hampshire, Rhode Island
Name a chemical element with a symbol of just one letter.|Oxygen, Hydrogen, Carbon, Nitrogen, Potassium, Fluorine, Uranium, Iodine, Phosphorus, Sulfur=Sulphur, Boron, Tungsten=Wolfram, Vanadium, Yttrium
Name a chemical element that is a gas at room temperature.|Oxygen, Hydrogen, Helium, Nitrogen, Neon, Chlorine, Argon, Fluorine, Krypton, Xenon, Radon
Name a chemical element whose symbol doesn't start with its own first letter in English.|Gold, Silver, Iron, Lead, Sodium, Potassium, Mercury, Tin, Tungsten=Wolfram, Antimony
Name one of the first 36 elements of the periodic table.|Oxygen, Hydrogen, Helium, Carbon, Iron, Nitrogen, Sodium, Calcium, Potassium, Neon, Lithium, Copper, Chlorine, Magnesium, Zinc, Aluminium=Aluminum, Nickel, Argon, Fluorine, Sulfur=Sulphur, Silicon, Phosphorus, Titanium, Krypton, Beryllium, Boron, Cobalt, Chromium, Manganese, Arsenic, Bromine, Selenium, Vanadium, Gallium, Germanium, Scandium
Name a James Bond film made by Eon.|Skyfall, Casino Royale, Goldfinger, No Time to Die, Spectre, GoldenEye, Dr. No, Quantum of Solace, Die Another Day, Live and Let Die, Moonraker, From Russia with Love, The Spy Who Loved Me=Spy Who Loved Me, You Only Live Twice, Diamonds Are Forever, Thunderball, Tomorrow Never Dies, The World Is Not Enough=World Is Not Enough, Octopussy, The Man with the Golden Gun=Man with the Golden Gun, A View to a Kill=View to a Kill, For Your Eyes Only, Licence to Kill=License to Kill, On Her Majesty's Secret Service, The Living Daylights=Living Daylights
Name one of the 12 Olympian gods of Greek myth (Hestia and Dionysus both count).|Zeus, Poseidon, Athena=Athene, Apollo, Aphrodite, Hera, Ares, Hermes, Artemis, Dionysus, Hephaestus, Demeter, Hestia
Name one of the four big moons of Jupiter or the seven biggest of Saturn.|Titan, Europa, Io, Ganymede, Callisto, Enceladus, Mimas, Rhea, Iapetus, Dione, Tethys
Name one of the Seven Wonders of the Ancient World.|Great Pyramid of Giza=Pyramid=Great Pyramid=Pyramids=Pyramid of Giza=Pyramids of Giza, Hanging Gardens of Babylon=Hanging Gardens, Colossus of Rhodes=Colossus, Lighthouse of Alexandria=Lighthouse=Pharos, Temple of Artemis, Statue of Zeus at Olympia=Statue of Zeus=Zeus, Mausoleum at Halicarnassus=Mausoleum of Halicarnassus=Mausoleum
Name one of Snow White's dwarfs or Santa's nine reindeer.|Rudolph, Grumpy, Sleepy, Dopey, Happy, Dasher, Doc, Sneezy, Dancer, Comet, Cupid, Prancer, Bashful, Vixen, Blitzen, Donner=Donder
Name a word of the NATO alphabet.|Alpha=Alfa, Bravo, Charlie, Delta, Echo, Foxtrot, Tango, Romeo, Zulu, Whiskey=Whisky, X-ray=Xray, Yankee, Juliett=Juliet, Hotel, Golf, Oscar, India, Mike, Lima, Kilo, Papa, Sierra, Victor, November, Uniform, Quebec
Name a Canadian province or territory.|Ontario, Quebec, British Columbia, Alberta, Nova Scotia, Manitoba, Yukon, Saskatchewan, Newfoundland and Labrador=Newfoundland, New Brunswick, Nunavut, Prince Edward Island=PEI, Northwest Territories
Name one of Germany's 16 federal states.|Bavaria=Bayern, Berlin, Hamburg, Saxony=Sachsen, Hesse=Hessen, Bremen, North Rhine-Westphalia=Nordrhein-Westfalen=NRW, Baden-Württemberg=Baden Wurttemberg, Lower Saxony=Niedersachsen, Brandenburg, Thuringia=Thüringen, Schleswig-Holstein, Saarland, Rhineland-Palatinate=Rheinland-Pfalz, Saxony-Anhalt=Sachsen-Anhalt, Mecklenburg-Vorpommern=Mecklenburg-Western Pomerania
Name one of the 12 provinces of the Netherlands.|North Holland=Noord-Holland, South Holland=Zuid-Holland, Utrecht, Limburg, Friesland=Fryslân=Fryslan, Groningen, North Brabant=Noord-Brabant=Brabant, Zeeland, Gelderland, Drenthe, Flevoland, Overijssel
Name one of the 20 regions of Italy.|Sicily=Sicilia, Tuscany=Toscana, Sardinia=Sardegna, Lombardy=Lombardia, Lazio, Veneto, Umbria, Campania, Puglia=Apulia, Piedmont=Piemonte, Calabria, Liguria, Emilia-Romagna, Abruzzo, Marche=Le Marche, Trentino-Alto Adige=Trentino=South Tyrol, Aosta Valley=Valle d'Aosta, Friuli-Venezia Giulia=Friuli, Basilicata, Molise
Name a chemical element from number 92 (uranium) onwards.|Uranium, Plutonium, Einsteinium, Neptunium, Americium, Californium, Curium, Nobelium, Berkelium, Fermium, Mendelevium, Lawrencium, Rutherfordium, Bohrium, Copernicium, Dubnium, Hassium, Seaborgium, Meitnerium, Darmstadtium, Roentgenium, Nihonium, Flerovium, Moscovium, Livermorium, Tennessine, Oganesson
`).map((l) => { const [q, a] = l.split("|"); return { q, a: a.split(", ").map((x) => x.split("=")) }; });

  /* the countries people think of first, for scoring how rare an answer is */
  const fame = "USA,FRA,GBR,DEU,ITA,ESP,CHN,JPN,IND,CAN,AUS,BRA,RUS,MEX,NLD,EGY,GRC,TUR,SWE,CHE,PRT,ARG,THA,KOR,BEL,IRL,NOR,ZAF,POL,DNK,FIN,AUT,NZL,NGA,KEN,MAR,IDN,VNM,UKR,ISR,ISL,CUB,JAM,COL,PER,CHL,PAK,IRN,IRQ,PRK,SAU,ARE,AFG,SGP,PHL,HRV,HUN,CZE,MYS,ROU,BGR,GHA,SYR,ETH,VAT,MCO,LUX,MDG,NPL,VEN,DZA,SEN,TUN,QAT,BGD,LKA,CMR,MNG,ALB,SRB,MLT,CYP,KAZ,LBN,JOR,TZA,UGA,ZWE,CRI,PAN,ECU,BOL,URY,PRY,HTI,DOM,BHS,GTM,HND,NIC,SLV,EST,LVA,LTU,SVK,SVN,BIH,MKD,MNE,BLR,GEO,ARM,AZE,UZB,LBY,SDN,SOM,RWA,COD,AGO,NAM,BWA,ZMB,MOZ,MLI,NER,TCD,CIV,KHM,LAO,MMR,TWN,YEM,OMN,KWT,BHR,PSE,UNK,MDA,AND,SMR,LIE,FJI,MDV,MUS".split(",");
  const monarchies = "GBR CAN AUS NZL JAM BHS BLZ GRD ATG KNA LCA VCT PNG SLB TUV AND BHR BEL BTN BRN KHM DNK SWZ JPN JOR KWT LSO LIE LUX MYS MCO MAR NLD NOR OMN QAT SAU ESP SWE THA TON ARE VAT".split(" ");
  const euro = "AUT BEL BGR HRV CYP EST FIN FRA DEU GRC IRL ITA LVA LTU LUX MLT NLD PRT SVK SVN ESP".split(" ");
  const eu = euro.concat("CZE DNK HUN POL ROU SWE".split(" "));
  const equator = "ECU COL BRA STP GAB COG COD UGA KEN SOM MDV IDN KIR".split(" ");
  const spanish = "ESP MEX COL ARG PER VEN CHL ECU GTM CUB BOL DOM HND PRY SLV NIC CRI PAN URY GNQ".split(" ");
  const portuguese = "PRT BRA AGO MOZ GNB TLS GNQ CPV STP".split(" ");

  const prompts = ["Your perfect breakfast", "A cat that runs a shop", "The view from your window, but underwater", "A robot on holiday", "A tiny house on a big hill", "Your favourite food with legs", "A dragon that is afraid of fire", "The oldest tree in the world", "A city on the back of a whale", "Your shoes, as a portrait", "A monster under a very small bed", "Rain in a warm place", "A bird wearing a hat", "The inside of a clock", "A treehouse for giants", "An animal that doesn't exist yet", "A cup of tea with weather in it", "Your street in 200 years", "A snowman in the desert", "The moon's front door", "A bicycle for five", "A market on another planet", "A fish in the sky", "Something you can see from your chair", "A lighthouse at night", "The world's worst superhero", "A garden in a suitcase", "Your hand, holding something odd", "A train through the clouds", "A sleepy mountain", "A plant that eats homework", "A knight doing the dishes", "A place you'd love to travel to", "Two animals that swapped homes", "A castle made of food", "The sound of music, without notes", "An island shaped like an animal", "A lamp that is also a friend", "Your day in four little pictures", "A very fancy snail", "A door in the middle of a forest", "A band of vegetables", "A storm in a jar", "A map of an island you made up", "A bear reading the news", "Something from your fridge, very dramatic", "A spaceship made by a child", "The end of a rainbow", "A penguin at the beach", "A face made only of straight lines"];

  return { groups, pins, events, sizes, rare, fame, monarchies, euro, eu, equator, spanish, portuguese, prompts };
})();
