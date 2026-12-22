/* TropGames: words and texts. One item per line or per comma, so adding more is easy. */
window.TG_WORDS = {
  /* Mr. White: two words that are close, but not the same. Most players get one, the undercover gets the other. */
  pairs: `Coffee|Tea
Beach|Swimming pool
Dog|Wolf
Guitar|Violin
Pizza|Lasagne
Train|Metro
Christmas|Birthday
Doctor|Dentist
Apple|Pear
Moon|Sun
Football|Rugby
Castle|Palace
Piano|Organ
River|Canal
Pencil|Pen
Shark|Whale
Butter|Cheese
Cinema|Theatre
Snow|Hail
Bus|Tram
Hotel|Campsite
Lion|Tiger
Vampire|Zombie
Sofa|Bed
Mirror|Window
Beer|Wine
Teacher|Coach
Library|Bookshop
Ketchup|Mayonnaise
Shower|Bath
Bee|Wasp
Mountain|Volcano
Helicopter|Drone
Lemon|Orange
Wizard|Ghost
Hamburger|Hot dog
Boxing|Judo
Snowboard|Surfboard
Watch|Clock
Chef|Waiter
Socks|Gloves
Umbrella|Raincoat
Rabbit|Hamster
Island|Desert
Karaoke|Concert
Passport|Driving licence
Chocolate|Caramel
Museum|Gallery
Bicycle|Scooter
Sushi|Tacos
Penguin|Seal
Camping|Hiking
Email|Letter
Fireworks|Thunderstorm
King|President
Pirate|Viking
Elevator|Stairs
Ice cream|Yoghurt
Frog|Lizard
Glasses|Contact lenses
Wedding|Funeral
Carrot|Potato
Trousers|Skirt
Astronaut|Pilot
Laptop|Tablet
Lighthouse|Tower
Bread|Cake
Tennis|Badminton
Spider|Ant
Zoo|Circus
Tattoo|Piercing
Honey|Jam
Airport|Train station
Diamond|Gold
Moustache|Beard
Chess|Draughts
Oven|Microwave
Owl|Bat
Pancake|Waffle
Newspaper|Magazine
Rice|Pasta
Kangaroo|Koala
Candle|Torch
Gym|Sauna
Robot|Alien
Suitcase|Backpack
Popcorn|Crisps
Horse|Donkey
Perfume|Soap
Neighbour|Roommate
Nightmare|Dream
Photographer|Painter
Ferry|Cruise ship
Skeleton|Mummy
Balloon|Kite
Dentist|Hairdresser
Squirrel|Mouse
Toothbrush|Comb
Salad|Soup
Detective|Spy`.split("\n").map((l) => l.split("|")),

  /* Draw and guess, and Imposter Draw (which also shows the theme) */
  draw: {
    Animals: "cat,elephant,giraffe,snail,octopus,crab,butterfly,penguin,snake,turtle,hedgehog,duck,kangaroo,spider,shark,rabbit,flamingo,camel,bee,crocodile",
    Food: "banana,pizza,ice cream,hamburger,carrot,egg,cake,cheese,pineapple,sushi,mushroom,popcorn,sandwich,lollipop,grapes,watermelon,spaghetti,doughnut",
    "Around the house": "chair,lamp,toilet,key,bed,stairs,teapot,scissors,umbrella,clock,candle,fridge,mirror,washing machine,toothbrush,frying pan,sofa,vacuum cleaner",
    Travel: "aeroplane,tent,sailing boat,bicycle,suitcase,passport,palm tree,volcano,bridge,lighthouse,train,hot-air balloon,map,camera,igloo,traffic light,helicopter,pyramid",
    "People and jobs": "pirate,chef,astronaut,clown,king,firefighter,ballerina,wizard,dentist,mermaid,cowboy,painter,baby,knight,vampire,snowman",
    "Fun and sport": "football,guitar,drum,kite,skateboard,trophy,dice,playing cards,drum kit,swing,roller coaster,basketball,fishing rod,surfboard,balloon,trampoline,bowling",
    "Nature": "rainbow,cactus,moon,tornado,snowflake,mountain,tree,sunflower,cloud,island,campfire,waterfall,lightning,star,shell,river"
  },

  /* Hot Potato: everyone keeps naming things that fit */
  potato: `Things you find in a fridge
Animals with four legs
Things you take on holiday
Countries in Europe
Things that are red
Kinds of fruit
Musical instruments
Sports with a ball
Pizza toppings
Things in a bathroom
Capital cities
Things that fly
Jobs
Things with wheels
Superheroes
Football clubs
Vegetables
Things you do in the morning
Car brands
Sea animals
Things that smell bad
Singers and bands
Things in a school bag
Films
Ice cream flavours
Things that are round
Clothes
Board games and card games
Excuses for being late
Things you plug in
Countries outside Europe
Drinks
Things that make noise
Words that rhyme with "day"
Cartoon characters
Things at an airport
Things you shouldn't say to your boss
Birds
Things made of wood
Languages
Breakfast foods
Things you find on a beach
Parts of the body
Apps on a phone
Things in space
Desserts
Things you can break
Video games
Famous buildings
Things that are cold`.split("\n"),

  /* Categories: "… that starts with B" */
  cats: "An animal,A country,A city,A food,A drink,A first name,A job,A sport or game,Something in the kitchen,Something you wear,A film or series,A singer or band,Something in a supermarket,Something you can find outside,A brand,Something in a classroom,A hobby,Something you pack for a trip,A body part,A thing you can hold in one hand,Something that makes noise,A famous person,A verb,Something bigger than a car,Something you'd find at a party,A plant or tree,Something you can buy for under 5 euros,Something in a hospital,A character from a film or book,Something that can annoy you".split(","),
  letters: "ABCDFGHLMPRST".split(""),

  /* Type race */
  race: `The Moon moves a little further away from the Earth every year, by almost four centimetres. In the distant past it looked much bigger in the sky than it does today.
Honey can keep for years without going bad, because it holds very little water and is quite acidic. If it turns hard and grainy, a warm bath for the jar makes it runny again.
An octopus has three hearts and blue blood. It can squeeze through any gap that is bigger than its beak, which is the only hard part of its whole body.
The best trips rarely go exactly to plan. You miss a bus, you find a tiny place with great soup, and years later that is the part of the holiday you still talk about.
A good night of sleep does more for your memory than one more hour with your books. While you rest, your brain sorts the day and keeps the parts that matter.
Venice is built on more than a hundred small islands, joined by hundreds of bridges. There are no cars in the old city, so even the ambulances are boats.
Learning to type is like learning to ride a bike. At first you think about every move, and then one day your hands simply know where to go.
Bamboo is a kind of grass, and some types can grow close to a metre in a single day. If you sat very still next to it, you could almost watch it happen.
The first message ever sent between two distant computers was meant to be the word login, but the system crashed after two letters. So the internet began by saying lo.
Cats sleep for more than half of the day, yet they always seem to be wide awake at four in the morning. Nobody has found a way to explain this to them.
Mount Everest grows by a few millimetres each year, as two giant plates of rock keep pushing against each other. Wind and ice slowly wear it down at the same time.
To make a simple tomato sauce, warm some oil, add garlic, wait a moment, then add the tomatoes. Let it cook slowly and do not touch it more than you need to.
Iceland has almost no mosquitoes, but it does have more than a hundred volcanoes. People there bake bread in the warm ground next to hot springs.
Chess players say that you should use all of your pieces, not just your favourite one. It is good advice for a football team, a kitchen and a group project as well.
The shortest war in history lasted less than an hour. It was fought between Britain and Zanzibar in the summer of 1896, and it was over before lunch.
Sharks were swimming in the sea long before the first trees grew on land. They have lived through every great disaster that our planet has seen since then.
Pack your bag, then take out a third of what you put in. You will walk further, find things faster, and have some room left for the odd treasure on the way home.
In Japan you can buy hot soup, fresh eggs and even umbrellas from a machine in the street. Most of them work day and night and are very rarely damaged.
A day on Venus is longer than a year on Venus. The planet turns so slowly that it goes all the way around the Sun before it has finished a single spin.
Nobody becomes good at the guitar in one weekend. Play for ten minutes a day, keep it near the sofa, and in a few months your friends will ask you for a song.`.split("\n")
};
