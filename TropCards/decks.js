/* TropCards — ready-made decks. Format per card: front | reading | back
   (reading can be empty). lang = the voice used to read the front aloud. */
window.TROPCARDS_LIBRARY = [
  {
    key: "mandarin-starter", name: "Mandarin: first 55 words", icon: "中", lang: "zh-CN", cat: "Languages",
    desc: "Everyday HSK 1 words with pinyin",
    text: `你好 | nǐ hǎo | hello
谢谢 | xièxie | thank you
不客气 | bú kèqi | you're welcome
再见 | zàijiàn | goodbye
对不起 | duìbuqǐ | sorry
没关系 | méi guānxi | it doesn't matter
是 | shì | to be
不 | bù | not, no
我 | wǒ | I, me
你 | nǐ | you
他 | tā | he, him
她 | tā | she, her
我们 | wǒmen | we, us
什么 | shénme | what
谁 | shéi | who
哪儿 | nǎr | where
多少 | duōshao | how many, how much
几 | jǐ | how many (small numbers)
吗 | ma | question word at the end of a sentence
很 | hěn | very
好 | hǎo | good
人 | rén | person
中国 | Zhōngguó | China
朋友 | péngyou | friend
老师 | lǎoshī | teacher
学生 | xuésheng | student
喜欢 | xǐhuan | to like
爱 | ài | to love
吃 | chī | to eat
喝 | hē | to drink
水 | shuǐ | water
茶 | chá | tea
米饭 | mǐfàn | cooked rice
家 | jiā | home, family
说 | shuō | to speak
汉语 | Hànyǔ | Chinese (language)
看 | kàn | to look, to watch
去 | qù | to go
来 | lái | to come
今天 | jīntiān | today
明天 | míngtiān | tomorrow
昨天 | zuótiān | yesterday
现在 | xiànzài | now
大 | dà | big
小 | xiǎo | small
一 | yī | one
二 | èr | two
三 | sān | three
四 | sì | four
五 | wǔ | five
六 | liù | six
七 | qī | seven
八 | bā | eight
九 | jiǔ | nine
十 | shí | ten`,
  },
  {
    key: "hiragana", name: "Hiragana", icon: "あ", lang: "ja-JP", cat: "Alphabets",
    desc: "All 46 basic Japanese hiragana",
    text: `あ | | a
い | | i
う | | u
え | | e
お | | o
か | | ka
き | | ki
く | | ku
け | | ke
こ | | ko
さ | | sa
し | | shi
す | | su
せ | | se
そ | | so
た | | ta
ち | | chi
つ | | tsu
て | | te
と | | to
な | | na
に | | ni
ぬ | | nu
ね | | ne
の | | no
は | | ha (wa as a particle)
ひ | | hi
ふ | | fu
へ | | he (e as a particle)
ほ | | ho
ま | | ma
み | | mi
む | | mu
め | | me
も | | mo
や | | ya
ゆ | | yu
よ | | yo
ら | | ra
り | | ri
る | | ru
れ | | re
ろ | | ro
わ | | wa
を | | wo (o as a particle)
ん | | n`,
  },
  {
    key: "katakana", name: "Katakana", icon: "ア", lang: "ja-JP", cat: "Alphabets",
    desc: "All 46 basic katakana, used for foreign words",
    text: `ア | | a
イ | | i
ウ | | u
エ | | e
オ | | o
カ | | ka
キ | | ki
ク | | ku
ケ | | ke
コ | | ko
サ | | sa
シ | | shi
ス | | su
セ | | se
ソ | | so
タ | | ta
チ | | chi
ツ | | tsu
テ | | te
ト | | to
ナ | | na
ニ | | ni
ヌ | | nu
ネ | | ne
ノ | | no
ハ | | ha
ヒ | | hi
フ | | fu
ヘ | | he
ホ | | ho
マ | | ma
ミ | | mi
ム | | mu
メ | | me
モ | | mo
ヤ | | ya
ユ | | yu
ヨ | | yo
ラ | | ra
リ | | ri
ル | | ru
レ | | re
ロ | | ro
ワ | | wa
ヲ | | wo
ン | | n`,
  },
  {
    key: "cyrillic", name: "Russian Cyrillic", icon: "Ж", lang: "ru-RU", cat: "Alphabets",
    desc: "The 33 letters of the Russian alphabet",
    text: `А а | | a, as in "father"
Б б | | b
В в | | v
Г г | | g, as in "go"
Д д | | d
Е е | | ye, as in "yes"
Ё ё | | yo, as in "yogurt"
Ж ж | | zh, like the s in "measure"
З з | | z
И и | | i, as in "machine"
Й й | | y, as in "boy"
К к | | k
Л л | | l
М м | | m
Н н | | n
О о | | o, as in "more"
П п | | p
Р р | | r (rolled)
С с | | s
Т т | | t
У у | | u, as in "rule"
Ф ф | | f
Х х | | kh, as in Scottish "loch"
Ц ц | | ts, as in "cats"
Ч ч | | ch, as in "chip"
Ш ш | | sh, as in "shop"
Щ щ | | shch, a long soft "sh"
Ъ ъ | | hard sign (no sound of its own)
Ы ы | | y, a deep "i" sound
Ь ь | | soft sign (softens the letter before it)
Э э | | e, as in "bet"
Ю ю | | yu, as in "you"
Я я | | ya, as in "yard"`,
  },
  {
    key: "greek", name: "Greek alphabet", icon: "Ω", lang: "el-GR", cat: "Alphabets",
    desc: "Alpha to omega: letter, name and sound",
    text: `Α α | alpha | a
Β β | beta | b (v in modern Greek)
Γ γ | gamma | g
Δ δ | delta | d
Ε ε | epsilon | e (short)
Ζ ζ | zeta | z
Η η | eta | ē (long e)
Θ θ | theta | th
Ι ι | iota | i
Κ κ | kappa | k
Λ λ | lambda | l
Μ μ | mu | m
Ν ν | nu | n
Ξ ξ | xi | x (ks)
Ο ο | omicron | o (short)
Π π | pi | p
Ρ ρ | rho | r
Σ σ ς | sigma | s (ς at the end of a word)
Τ τ | tau | t
Υ υ | upsilon | u / y
Φ φ | phi | ph (f)
Χ χ | chi | ch (kh)
Ψ ψ | psi | ps
Ω ω | omega | ō (long o)`,
  },
  {
    key: "hangul", name: "Korean Hangul basics", icon: "한", lang: "ko-KR", cat: "Alphabets",
    desc: "The 14 basic consonants and 10 basic vowels",
    text: `ㄱ | giyeok | g / k
ㄴ | nieun | n
ㄷ | digeut | d / t
ㄹ | rieul | r / l
ㅁ | mieum | m
ㅂ | bieup | b / p
ㅅ | siot | s
ㅇ | ieung | silent at the start, ng at the end
ㅈ | jieut | j
ㅊ | chieut | ch
ㅋ | kieuk | k
ㅌ | tieut | t
ㅍ | pieup | p
ㅎ | hieut | h
ㅏ | | a
ㅑ | | ya
ㅓ | | eo
ㅕ | | yeo
ㅗ | | o
ㅛ | | yo
ㅜ | | u
ㅠ | | yu
ㅡ | | eu
ㅣ | | i`,
  },
  {
    key: "capitals", name: "World capitals", icon: "🌍", lang: "", cat: "Knowledge",
    desc: "36 countries and their capital cities",
    text: `France | | Paris
Germany | | Berlin
Netherlands | | Amsterdam (the government sits in The Hague)
Belgium | | Brussels
Spain | | Madrid
Portugal | | Lisbon
Italy | | Rome
United Kingdom | | London
Ireland | | Dublin
Switzerland | | Bern
Austria | | Vienna
Poland | | Warsaw
Czechia | | Prague
Hungary | | Budapest
Greece | | Athens
Turkey | | Ankara
Sweden | | Stockholm
Norway | | Oslo
Denmark | | Copenhagen
Finland | | Helsinki
Ukraine | | Kyiv
Russia | | Moscow
Japan | | Tokyo
China | | Beijing
South Korea | | Seoul
India | | New Delhi
Australia | | Canberra
New Zealand | | Wellington
Canada | | Ottawa
United States | | Washington, D.C.
Mexico | | Mexico City
Brazil | | Brasília
Argentina | | Buenos Aires
Egypt | | Cairo
Kenya | | Nairobi
Morocco | | Rabat`,
  },
  {
    key: "elements", name: "Chemical elements 1–20", icon: "⚗", lang: "", cat: "Knowledge",
    desc: "Symbol, atomic number and name",
    text: `H | 1 | Hydrogen
He | 2 | Helium
Li | 3 | Lithium
Be | 4 | Beryllium
B | 5 | Boron
C | 6 | Carbon
N | 7 | Nitrogen
O | 8 | Oxygen
F | 9 | Fluorine
Ne | 10 | Neon
Na | 11 | Sodium
Mg | 12 | Magnesium
Al | 13 | Aluminium
Si | 14 | Silicon
P | 15 | Phosphorus
S | 16 | Sulfur
Cl | 17 | Chlorine
Ar | 18 | Argon
K | 19 | Potassium
Ca | 20 | Calcium`,
  },
  {
    key: "nato", name: "NATO phonetic alphabet", icon: "✈", lang: "", cat: "Knowledge",
    desc: "Alfa, Bravo, Charlie… for spelling on the phone",
    text: `A | | Alfa
B | | Bravo
C | | Charlie
D | | Delta
E | | Echo
F | | Foxtrot
G | | Golf
H | | Hotel
I | | India
J | | Juliett
K | | Kilo
L | | Lima
M | | Mike
N | | November
O | | Oscar
P | | Papa
Q | | Quebec
R | | Romeo
S | | Sierra
T | | Tango
U | | Uniform
V | | Victor
W | | Whiskey
X | | X-ray
Y | | Yankee
Z | | Zulu`,
  },
];
