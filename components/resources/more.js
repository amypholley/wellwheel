import { hotlinesHTML } from '@/lib/hotlines';
import { loc } from '@/lib/i18n';
// The seven worksheets that used to say "Coming soon".
// makeMore() gets the engine's helpers and returns the tools plus their click and form handlers.

const BODY_SIGNS = ['Racing heart', 'Tight chest', 'Short of breath', 'Fast breathing', 'Shaky', 'Sweaty', 'Hot or flushed', 'Cold hands', 'Upset stomach', 'Nausea', 'Tense muscles', 'Clenched jaw', 'Tight throat', 'Tingling or numbness', 'Restless', 'Can’t focus', 'Headache', 'Dizzy', 'Feeling unreal', 'Tired or drained', 'Teary', 'Can’t sleep'];
const ANX_HELP = ['Slow breathing', '5-4-3-2-1 grounding', 'Went for a walk', 'Went outside', 'Talked to someone', 'Hugged someone or a pet', 'Wrote it down', 'Journaled', 'Made a to-do list', 'Cold water', 'Took a shower or bath', 'Drank water', 'Ate something', 'Listened to music', 'Stretched or did yoga', 'Prayer or meditation', 'Counted backward', 'Watched something funny', 'Took a break from screens', 'Distracted myself', 'Challenged the thought', 'Took prescribed medicine', 'Rested'];

// Each skill: [id, name, what it is, when to use it, practice fields]. A field is [key, label, placeholder, kind]
// kind: 'a' big text box (default), 'i' one line, 's' 0–10 scale, 'c' checkbox, 'p:Opt1|Opt2' choices, 'm:Opt1|Opt2' several choices
const DBT_MODS = [
  { id: 'mind', name: 'Mindfulness', sum: 'Being present in this moment, on purpose, without judging it.', skills: [
    ['wise', 'Wise mind', 'The balance between emotion mind (feelings in charge) and reasonable mind (logic in charge). Wise mind is the calm, knowing place in the middle.', 'When you’re torn between what you feel and what you think.', [['emo', 'Emotion mind says…', 'What my feelings want me to do'], ['reason', 'Reasonable mind says…', 'What the facts and logic say'], ['wise', 'Wise mind knows…', 'Take a slow breath and ask: what do I know deep down?']]],
    ['observe', 'Observe', 'Notice what you see, hear, feel, and think, without reacting to it or holding on to it.', 'When you’re on autopilot or caught up in your head.', [['see', 'I saw', '', 'i'], ['hear', 'I heard', '', 'i'], ['body', 'I felt in my body', '', 'i'], ['thoughts', 'Thoughts that passed through', '', 'a']]],
    ['describe', 'Describe', 'Put words to what you notice. “I notice a tight feeling in my chest.” Facts, not judgments or guesses.', 'When feelings and stories get mixed up with what actually happened.', [['sit', 'What happened, facts only', 'What a video camera would have recorded'], ['add', 'Judgments or guesses I added', 'e.g. “She did it on purpose”'], ['feel', 'What I feel, in words', 'e.g. I notice sadness and a heavy feeling']]],
    ['participate', 'Participate', 'Throw yourself fully into what you’re doing right now, without holding back or watching yourself.', 'When you feel self-conscious or like you’re watching life from the sidelines.', [['act', 'The activity', '', 'i'], ['how', 'How fully was I in it?', '', 's'], ['pulled', 'What pulled me out of it', '']]],
    ['nonjudge', 'Don’t judge', 'Drop “good” and “bad,” “should” and “shouldn’t.” Describe what happened and how you feel instead.', 'When you’re being hard on yourself or someone else.', [['judg', 'The judgment', 'e.g. “I’m so stupid”', 'i'], ['facts', 'The facts instead', 'e.g. I forgot the appointment'], ['feel', 'How I feel about it', 'e.g. Embarrassed and frustrated']]],
    ['onething', 'One thing at a time', 'Do one thing with your full attention. When your mind wanders, gently bring it back.', 'When you feel scattered or overwhelmed by everything at once.', [['thing', 'The one thing I focused on', '', 'i'], ['dist', 'Distractions that came up', ''], ['back', 'How I brought myself back', '']]],
    ['effective', 'Do what works', 'Act in the way that gets you closer to your goals, not what feels “fair” or “right” in the moment.', 'When you want to prove a point more than get a good outcome.', [['goal', 'What I really want here', ''], ['right', 'What “being right” would look like', ''], ['works', 'What would actually work', '']]]] },
  { id: 'dist', name: 'Distress tolerance', sum: 'Getting through a hard moment without making it worse.', skills: [
    ['stop', 'STOP', 'Stop. Take a step back. Observe what’s happening. Proceed mindfully.', 'The moment you feel an urge to react.', [['s', 'Stop: I froze and didn’t act right away', '', 'c'], ['t', 'Took a step back and breathed', '', 'c'], ['o', 'Observe: what’s happening inside me and around me?', ''], ['p', 'Proceed mindfully: what I chose to do', '']]],
    ['tipp', 'TIPP', 'Change your body chemistry fast: Temperature (cold water on your face), Intense exercise, Paced breathing (breathe out longer than in), Paired muscle relaxation.', 'When emotions are so high you can’t think straight.', [['before', 'Distress before (0–10)', '', 's'], ['used', 'What I tried', 'Temperature|Intense exercise|Paced breathing|Paired muscle relaxation', 'm'], ['after', 'Distress after (0–10)', '', 's']]],
    ['accepts', 'ACCEPTS', 'Distract yourself until the wave passes: Activities, Contributing, Comparisons, a different Emotion, Pushing it away for now, other Thoughts, Sensations.', 'When you can’t fix it right now and need to get through.', [['used', 'What I used', 'Activities|Contributing|Comparisons|Different emotion|Pushing away|Other thoughts|Sensations', 'm'], ['did', 'What I did', '']]],
    ['soothe', 'Self-soothe', 'Comfort yourself through your five senses.', 'When you need comfort and kindness. Build your soothing kit ahead of time.', [['see', 'See', 'e.g. Photos, candles, the sky', 'i'], ['hear', 'Hear', 'e.g. A calm playlist', 'i'], ['smell', 'Smell', 'e.g. Lavender, coffee', 'i'], ['taste', 'Taste', 'e.g. Hot tea, peppermint', 'i'], ['touch', 'Touch', 'e.g. A soft blanket, a warm shower', 'i']]],
    ['improve', 'IMPROVE the moment', 'Imagery, Meaning, Prayer, Relaxation, One thing at a time, a short Vacation, Encouragement.', 'When you’re stuck in pain you can’t change right now.', [['used', 'What I used', 'Imagery|Meaning|Prayer|Relaxation|One thing at a time|Short vacation|Encouragement', 'm'], ['did', 'What I did', '']]],
    ['proscons', 'Pros and cons', 'Weigh acting on an urge against riding it out.', 'When an urge is strong and you’re tempted to act on it.', [['urge', 'The urge', 'e.g. Quit my job today', 'i'], ['ap', 'Pros of acting on it', ''], ['ac', 'Cons of acting on it', ''], ['rp', 'Pros of riding it out', ''], ['rc', 'Cons of riding it out', ''], ['dec', 'My wise-mind decision', '', 'i']]],
    ['accept', 'Radical acceptance', 'Accept reality as it is, fully, even when you don’t like it. Accepting isn’t the same as approving.', 'When you keep fighting something you can’t change.', [['fight', 'What I’m fighting against', ''], ['cant', 'What I can’t change about it', ''], ['accept', 'Accepting it would sound like…', 'e.g. “This happened. I don’t like it, and I can handle what comes next.”'], ['can', 'What I can still do', '']]]] },
  { id: 'emo', name: 'Emotion regulation', sum: 'Understanding your emotions so you feel less at their mercy.', skills: [
    ['facts', 'Check the facts', 'Ask whether your emotion, and how strong it is, fits the facts of the situation.', 'When a feeling seems bigger than the situation.', [['emo', 'The emotion and how strong (0–10)', 'e.g. Anger, 8', 'i'], ['event', 'What happened, facts only', ''], ['interp', 'What I’m telling myself about it', ''], ['other', 'Other ways to see it', ''], ['fits', 'Does my emotion fit the facts?', 'Yes|Partly|No', 'p']]],
    ['opposite', 'Opposite action', 'When an emotion doesn’t fit the facts, do the opposite of what it urges. Approach instead of avoid, be gentle instead of attack.', 'When an emotion pushes you toward something that won’t help.', [['emo', 'The emotion', '', 'i'], ['urge', 'What it urges me to do', '', 'i'], ['opp', 'The opposite action I’ll take', '', 'i'], ['after', 'How I felt after', '']]],
    ['problem', 'Problem solving', 'When your emotion does fit the facts, work on the problem itself.', 'When something real needs to change.', [['prob', 'The problem', ''], ['goal', 'What I want instead', ''], ['ideas', 'Ideas (list as many as I can)', ''], ['best', 'The best idea', '', 'i'], ['step', 'My first step', '', 'i']]],
    ['abc', 'ABC', 'Accumulate positive experiences, Build mastery (do something that makes you feel capable), and Cope ahead of hard situations.', 'Every day, to build a life that’s less vulnerable to painful emotions.', [['a', 'Accumulate: one pleasant thing I did today', '', 'i'], ['b', 'Build mastery: one thing that made me feel capable', '', 'i'], ['c', 'Cope ahead: a hard situation coming up and how I’ll handle it', '']]],
    ['please', 'PLEASE', 'Take care of your body so your emotions are easier to manage: treat PhysicaL illness, balanced Eating, Avoid mood-altering substances, balanced Sleep, get Exercise.', 'Every day. Low sleep, hunger, and illness make every emotion stronger.', [['pl', 'Took care of my physical health (meds, rest when sick)', '', 'c'], ['e', 'Ate balanced meals', '', 'c'], ['a', 'Avoided mood-altering substances', '', 'c'], ['s', 'Slept enough', '', 'c'], ['x', 'Moved my body', '', 'c'], ['note', 'Notes', '']]]] },
  { id: 'inter', name: 'Interpersonal effectiveness', sum: 'Asking for what you need and saying no, while keeping your relationships and self-respect.', skills: [
    ['dearman', 'DEAR MAN', 'For getting what you need: Describe, Express, Assert, Reinforce. Then stay Mindful, Appear confident, and Negotiate.', 'Before asking for something or saying no.', [['d', 'Describe the situation (just the facts)', 'You’ve come home late three nights this week.', 'i'], ['e', 'Express how you feel', 'I feel worried and a little lonely', 'i'], ['a', 'Assert what you want', 'I’d like a text if you’ll be past 7', 'i'], ['r', 'Reinforce: why it’s good for them too', 'Then I won’t be upset when you get home', 'i'], ['how', 'How it went', '']]],
    ['give', 'GIVE', 'For keeping the relationship: be Gentle, act Interested, Validate, use an Easy manner.', 'When the relationship matters as much as the request.', [['who', 'The person and the conversation', '', 'i'], ['g', 'How I’ll be gentle (no attacks, threats, or judging)', ''], ['i', 'How I’ll show interest', ''], ['v', 'What I can understand about their side', ''], ['e', 'How I’ll keep it easy (a smile, a light touch)', '']]],
    ['fast', 'FAST', 'For keeping your self-respect: be Fair, no extra Apologies, Stick to your values, be Truthful.', 'When you tend to give in or over-apologize.', [['sit', 'The situation', ''], ['f', 'Fair to me and to them', ''], ['a', 'What I won’t apologize for', ''], ['s', 'The value I’m standing on', '', 'i'], ['t', 'The truth I need to say', '']]]] },
];
const DBT_FEEL = ['Sad', 'Anxious', 'Angry', 'Ashamed', 'Lonely', 'Happy'];

const WORKOUTS = ['Walk', 'Run', 'Strength', 'Yoga or stretch', 'Cycling', 'Swim', 'Class', 'Sports', 'HIIT', 'Other'];
const FELT = ['Energized', 'Good', 'Tired', 'Sore', 'Proud'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DATE_IDEAS = {
  'At home': ['Cook a new recipe together', 'Movie night with a blanket fort', 'Board game or card tournament', 'Indoor picnic on the living room floor', 'Make homemade pizza', 'Stargaze from the backyard', 'Do a puzzle with music on', 'Dessert taste-test', 'Plan a dream trip together', 'Make a playlist of “our songs”', 'Look through old photos', 'Spa night at home'],
  'Out and about': ['Try a new restaurant', 'Go to a live concert', 'Visit a museum', 'Go bowling', 'Mini golf', 'Take a cooking or pottery class', 'Sunset drive', 'Coffee shop and a bookstore', 'Comedy show', 'Farmers market'],
  'Free or cheap': ['Walk a new trail', 'Picnic at a park', 'Free community event', 'Watch the sunrise', 'Visit the library', 'Bike ride', 'Volunteer together', 'Window-shop and dream'],
  'Adventure': ['Day trip to a nearby town', 'Kayaking or canoeing', 'Rock climbing gym', 'Hot springs', 'Camp for a night', 'Take a dance lesson'],
  'Seasonal': ['Pick apples or berries', 'Drive to see holiday lights', 'Ice skating', 'Fair or festival', 'Beach day', 'Bonfire and s’mores'],
};

// Quick picks: [id, label, chapters, book]. Picking a whole book shares progress with the same book in the full list.
const BIBLE_PLANS = [['John', 'Gospel of John', 21, 'John'], ['Mark', 'Gospel of Mark', 16, 'Mark'], ['Psalms30', 'Psalms 1–30', 30, 'Psalms'], ['Proverbs', 'Proverbs, a chapter a day', 31, 'Proverbs'], ['Philippians', 'Philippians', 4, 'Philippians'], ['James', 'James', 5, 'James'], ['Romans', 'Romans', 16, 'Romans'], ['Genesis', 'Genesis', 50, 'Genesis']];
const OT = [['Genesis', 50], ['Exodus', 40], ['Leviticus', 27], ['Numbers', 36], ['Deuteronomy', 34], ['Joshua', 24], ['Judges', 21], ['Ruth', 4], ['1 Samuel', 31], ['2 Samuel', 24], ['1 Kings', 22], ['2 Kings', 25], ['1 Chronicles', 29], ['2 Chronicles', 36], ['Ezra', 10], ['Nehemiah', 13], ['Esther', 10], ['Job', 42], ['Psalms', 150], ['Proverbs', 31], ['Ecclesiastes', 12], ['Song of Solomon', 8], ['Isaiah', 66], ['Jeremiah', 52], ['Lamentations', 5], ['Ezekiel', 48], ['Daniel', 12], ['Hosea', 14], ['Joel', 3], ['Amos', 9], ['Obadiah', 1], ['Jonah', 4], ['Micah', 7], ['Nahum', 3], ['Habakkuk', 3], ['Zephaniah', 3], ['Haggai', 2], ['Zechariah', 14], ['Malachi', 4]];
const NT = [['Matthew', 28], ['Mark', 16], ['Luke', 24], ['John', 21], ['Acts', 28], ['Romans', 16], ['1 Corinthians', 16], ['2 Corinthians', 13], ['Galatians', 6], ['Ephesians', 6], ['Philippians', 4], ['Colossians', 4], ['1 Thessalonians', 5], ['2 Thessalonians', 3], ['1 Timothy', 6], ['2 Timothy', 4], ['Titus', 3], ['Philemon', 1], ['Hebrews', 13], ['James', 5], ['1 Peter', 5], ['2 Peter', 3], ['1 John', 5], ['2 John', 1], ['3 John', 1], ['Jude', 1], ['Revelation', 22]];
const BOOKS = [...OT, ...NT];
// Sacred texts from many traditions, for the reading tracker. Each: [id, name, sections, unit word, section names?]
// Bible books use their own names as ids (so earlier progress keeps working).
const DEUTERO = [['Tobit', 14], ['Judith', 16], ['Wisdom', 19], ['Sirach', 51], ['Baruch', 6], ['1 Maccabees', 16], ['2 Maccabees', 15]];
const HEBREW = { Genesis: 'Bereshit', Exodus: 'Shemot', Leviticus: 'Vayikra', Numbers: 'Bamidbar', Deuteronomy: 'Devarim', Psalms: 'Tehillim', Proverbs: 'Mishlei', Ecclesiastes: 'Kohelet', 'Song of Solomon': 'Shir HaShirim', Lamentations: 'Eichah' };
const SURAHS = ['Al-Fatiha', 'Al-Baqarah', 'Al Imran', 'An-Nisa', 'Al-Maidah', 'Al-Anam', 'Al-Araf', 'Al-Anfal', 'At-Tawbah', 'Yunus', 'Hud', 'Yusuf', 'Ar-Rad', 'Ibrahim', 'Al-Hijr', 'An-Nahl', 'Al-Isra', 'Al-Kahf', 'Maryam', 'Ta-Ha', 'Al-Anbiya', 'Al-Hajj', 'Al-Muminun', 'An-Nur', 'Al-Furqan', 'Ash-Shuara', 'An-Naml', 'Al-Qasas', 'Al-Ankabut', 'Ar-Rum', 'Luqman', 'As-Sajdah', 'Al-Ahzab', 'Saba', 'Fatir', 'Ya-Sin', 'As-Saffat', 'Sad', 'Az-Zumar', 'Ghafir', 'Fussilat', 'Ash-Shura', 'Az-Zukhruf', 'Ad-Dukhan', 'Al-Jathiyah', 'Al-Ahqaf', 'Muhammad', 'Al-Fath', 'Al-Hujurat', 'Qaf', 'Adh-Dhariyat', 'At-Tur', 'An-Najm', 'Al-Qamar', 'Ar-Rahman', 'Al-Waqiah', 'Al-Hadid', 'Al-Mujadila', 'Al-Hashr', 'Al-Mumtahanah', 'As-Saff', 'Al-Jumuah', 'Al-Munafiqun', 'At-Taghabun', 'At-Talaq', 'At-Tahrim', 'Al-Mulk', 'Al-Qalam', 'Al-Haqqah', 'Al-Maarij', 'Nuh', 'Al-Jinn', 'Al-Muzzammil', 'Al-Muddaththir', 'Al-Qiyamah', 'Al-Insan', 'Al-Mursalat', 'An-Naba', 'An-Naziat', 'Abasa', 'At-Takwir', 'Al-Infitar', 'Al-Mutaffifin', 'Al-Inshiqaq', 'Al-Buruj', 'At-Tariq', 'Al-Ala', 'Al-Ghashiyah', 'Al-Fajr', 'Al-Balad', 'Ash-Shams', 'Al-Layl', 'Ad-Duha', 'Ash-Sharh', 'At-Tin', 'Al-Alaq', 'Al-Qadr', 'Al-Bayyinah', 'Az-Zalzalah', 'Al-Adiyat', 'Al-Qariah', 'At-Takathur', 'Al-Asr', 'Al-Humazah', 'Al-Fil', 'Quraysh', 'Al-Maun', 'Al-Kawthar', 'Al-Kafirun', 'An-Nasr', 'Al-Masad', 'Al-Ikhlas', 'Al-Falaq', 'An-Nas'];
const BOM = [['1 Nephi', 22], ['2 Nephi', 33], ['Jacob', 7], ['Enos', 1], ['Jarom', 1], ['Omni', 1], ['Words of Mormon', 1], ['Mosiah', 29], ['Alma', 63], ['Helaman', 16], ['3 Nephi', 30], ['4 Nephi', 1], ['Mormon', 9], ['Ether', 15], ['Moroni', 10]];
const TEXT_GROUPS = [
  ['Hebrew Bible / Old Testament', OT.map(([b, n]) => [b, b, n, 'chapter'])],
  ['New Testament', NT.map(([b, n]) => [b, b, n, 'chapter'])],
  ['Catholic & Orthodox books', DEUTERO.map(([b, n]) => [b, b, n, 'chapter'])],
  ['Judaism', [['avot', 'Pirkei Avot (Ethics of the Fathers)', 6, 'chapter']]],
  ['Islam', [['quran-juz', 'Quran, by juz (30 parts)', 30, 'juz'], ['quran-surah', 'Quran, by surah', 114, 'surah', SURAHS], ['nawawi40', 'An-Nawawi’s Forty Hadith', 42, 'hadith']]],
  ['Hinduism', [['gita', 'Bhagavad Gita', 18, 'chapter'], ['upanishads', 'The principal Upanishads', 11, 'Upanishad', ['Isha', 'Kena', 'Katha', 'Prashna', 'Mundaka', 'Mandukya', 'Taittiriya', 'Aitareya', 'Chandogya', 'Brihadaranyaka', 'Shvetashvatara']], ['ramayana', 'Ramayana (Valmiki)', 7, 'book', ['Bala Kanda', 'Ayodhya Kanda', 'Aranya Kanda', 'Kishkindha Kanda', 'Sundara Kanda', 'Yuddha Kanda', 'Uttara Kanda']], ['yogasutras', 'Yoga Sutras of Patanjali', 4, 'chapter', ['Samadhi Pada', 'Sadhana Pada', 'Vibhuti Pada', 'Kaivalya Pada']]]],
  ['Buddhism', [['dhammapada', 'Dhammapada', 26, 'chapter'], ['diamond', 'Diamond Sutra', 32, 'section'], ['lotus', 'Lotus Sutra', 28, 'chapter']]],
  ['Sikhism', [['japji', 'Japji Sahib', 40, 'part', ['Mool Mantar', ...Array.from({ length: 38 }, (_, i) => `Pauri ${i + 1}`), 'Salok']], ['sggs', 'Sri Guru Granth Sahib', 1430, 'ang']]],
  ['Latter-day Saints', [...BOM.map(([b, n]) => [b, `Book of Mormon: ${b}`, n, 'chapter']), ['dc', 'Doctrine and Covenants', 138, 'section']]],
  ['Baháʼí Faith', [['hw-arabic', 'The Hidden Words (Arabic)', 71, 'verse'], ['hw-persian', 'The Hidden Words (Persian)', 82, 'verse'], ['aqdas', 'Kitáb-i-Aqdas', 190, 'paragraph']]],
  ['Jainism', [['tattvartha', 'Tattvartha Sutra', 10, 'chapter']]],
  ['Taoism', [['taote', 'Tao Te Ching', 81, 'chapter'], ['zhuangzi', 'Zhuangzi (Inner Chapters)', 7, 'chapter']]],
  ['Confucianism', [['analects', 'Analects of Confucius', 20, 'book']]],
  ['Shinto', [['kojiki', 'Kojiki', 3, 'volume']]],
];
const TEXTS = Object.fromEntries(TEXT_GROUPS.flatMap(([g, l]) => l.map(([id, name, n, unit, names]) => [id, { id, name, n, unit, names, group: g }])));
// Your tradition shapes the examples, quick picks and a few words (e.g. "prayer" or "reflection"). Nothing is required.
// [id, name, quick picks, example reference, speaker example, believes in God (for wording)]
const TRADS = [
  ['christian', 'Christian', ['John', 'Psalms30', 'Proverbs', 'Mark', 'Philippians', 'Romans'], 'Joshua 1:9', 'Pastor Mike, Grace Church', 'god'],
  ['catholic', 'Catholic', ['Mark', 'John', 'Psalms30', 'Wisdom', 'Sirach', 'Tobit'], 'Psalm 23', 'Fr. Joseph, St. Mary’s', 'god'],
  ['orthodox', 'Orthodox Christian', ['John', 'Psalms30', 'Sirach', 'Wisdom', 'Matthew'], 'Psalm 51', 'Fr. Nicholas, St. George', 'god'],
  ['jewish', 'Jewish', ['Genesis', 'Exodus', 'Psalms30', 'Proverbs', 'avot'], 'Psalm 23 (Tehillim 23)', 'Rabbi Cohen, Temple Beth El', 'god'],
  ['muslim', 'Muslim', ['quran-juz', 'quran-surah', 'nawawi40'], 'Quran 2:286', 'Imam Ahmed, Friday khutbah', 'god'],
  ['hindu', 'Hindu', ['gita', 'upanishads', 'ramayana', 'yogasutras'], 'Bhagavad Gita 2:47', 'Swami ji, Sunday satsang', 'divine'],
  ['buddhist', 'Buddhist', ['dhammapada', 'diamond', 'lotus'], 'Dhammapada, verse 1', 'Dharma talk, Zen center', ''],
  ['sikh', 'Sikh', ['japji', 'sggs'], 'Japji Sahib, Pauri 1', 'Katha at the gurdwara', 'god'],
  ['lds', 'Latter-day Saint', ['1 Nephi', 'Alma', 'dc', 'John'], 'Alma 37:6', 'Sacrament meeting talk', 'god'],
  ['bahai', 'Baháʼí', ['hw-arabic', 'hw-persian', 'aqdas'], 'The Hidden Words (Arabic) 1', 'Devotional gathering', 'god'],
  ['jain', 'Jain', ['tattvartha'], 'Tattvartha Sutra 1.1', 'Pravachan at the derasar', ''],
  ['taoist', 'Taoist', ['taote', 'zhuangzi'], 'Tao Te Ching, chapter 8', 'A teacher or study group', ''],
  ['confucian', 'Confucian', ['analects'], 'Analects 2.4', 'A teacher or study group', ''],
  ['shinto', 'Shinto', ['kojiki'], 'Kojiki, volume 1', 'A visit to the shrine', ''],
  ['sbnr', 'Spiritual but not religious', ['taote', 'dhammapada', 'gita', 'Psalms30'], 'A line that moves me', 'A podcast, book, or teacher', ''],
  ['other', 'Something else', [], 'A passage that matters to me', 'A teacher, community, or podcast', ''],
];
const tradOf = (id) => TRADS.find((x) => x[0] === id);
const biblePlan = (id) => BIBLE_PLANS.find((p) => p[0] === id) || (BOOKS.find((b) => b[0] === id) ? [id, id, BOOKS.find((b) => b[0] === id)[1], id] : BIBLE_PLANS[0]);
const studyQs = (god) => ['What does this passage say? Retell it in your own words.', god === 'god' ? 'What does it show me about God?' : god === 'divine' ? 'What does it show me about the Divine?' : 'What does it teach about living wisely?', 'What does it show me about people, or about me?', god ? 'Is there a promise to hold, a command to follow, or a warning to heed?' : 'Is there a teaching to hold onto, a practice to try, or a warning to heed?', 'How can I live this out this week?'];

const STRENGTHS = ['Curious', 'Creative', 'Organized', 'Patient', 'Kind', 'Brave', 'Honest', 'Funny', 'Hardworking', 'Good listener', 'Leader', 'Problem solver', 'Encourager', 'Adaptable', 'Detail-oriented', 'Calm under pressure', 'Generous', 'Disciplined'];
const LEARN_TYPES = ['Book', 'Course', 'Podcast', 'Skill', 'Class', 'Videos'];

const ROOMS = [
  ['Kitchen', ['Clear and wipe the counters', 'Empty the sink and run the dishwasher', 'Wipe the stovetop and microwave', 'Toss old food from the fridge', 'Take out trash and recycling', 'Sweep and mop the floor']],
  ['Bathroom', ['Clear the counter', 'Clean the sink and mirror', 'Clean the toilet', 'Scrub the tub or shower', 'Hang fresh towels', 'Empty the trash']],
  ['Bedroom', ['Make the bed', 'Put away clothes', 'Clear the nightstand', 'Change the sheets', 'Dust surfaces', 'Vacuum the floor']],
  ['Living room', ['Put things back where they go', 'Fold blankets and fluff pillows', 'Dust surfaces and the TV', 'Vacuum or sweep', 'Clear the coffee table', 'Open the windows for fresh air']],
  ['Entry & closets', ['Put away shoes and coats', 'Sort the mail', 'Clear the drop zone', 'Donate one thing you don’t use']],
  ['Laundry', ['Wash, dry, and fold one load', 'Put it all away', 'Wipe down the machines', 'Match the socks']],
  ['Car', ['Remove the trash', 'Shake out the mats', 'Wipe the dashboard', 'Restock the essentials']],
  ['Digital', ['Clean up your phone’s home screen', 'Unsubscribe from 5 emails', 'Delete old photos and screenshots', 'Back up your phone']],
];
const DAILY_RESET = ['Make the bed', 'Dishes done or in the dishwasher', 'Wipe the kitchen counters', '10-minute pick-up', 'Quick bathroom wipe-down', 'Lay out tomorrow’s clothes'];
const TALLY = ['Keep', 'Donate', 'Toss', 'Sell'];
const ENV_AREAS = [
  { id: 'home', short: 'Peaceful home', name: 'A peaceful home', color: '#1E9E78', q: 'How peaceful does my home feel?', intro: 'Your space shapes your mood. Small touches make a home feel calm and like yours.',
    acts: ['Let natural light in', 'Opened a window for fresh air', 'Kept one calm corner clear', 'Put something I love where I can see it', 'Used soft lighting in the evening', 'Added a pleasant smell (candle, plants, fresh air)', 'Played calming music at home'], own: 'One change that would bring more peace', ownPh: 'e.g. A lamp by my reading chair' },
  { id: 'nature', short: 'Nature', name: 'Time with nature', color: '#5BAE3C', q: 'How connected to nature do I feel?', intro: 'People are calmer and more grounded with a little nature every day, even a few minutes.',
    acts: ['Stepped outside in the sun', 'Cared for a plant or garden', 'Noticed the season changing', 'Ate a meal outside', 'Watched the sky (sunrise, sunset, stars)', 'Brought something natural inside', 'Walked somewhere green'], own: 'My favorite place in nature', ownPh: 'e.g. The lake trail near home' },
  { id: 'earth', short: 'Caring for the world', name: 'Caring for the world', color: '#2A9FD8', q: 'How well am I caring for the world around me?', intro: 'Small, steady habits add up, for the planet and your community.',
    acts: ['Used a reusable bag or bottle', 'Cut down on food waste', 'Turned off lights and unplugged things', 'Recycled or composted', 'Bought something used or local', 'Picked up litter', 'Helped someone in my community'], own: 'One habit I want to build', ownPh: 'e.g. Bring my own coffee cup' },
];

export function makeMore(h) {
  const { getP, setP, save, rerenderKeep, inp, area, chk, pick, out, esc, icon, num, fmtDate, entriesList, saveBtn, kv, T, TODAY, toast, api, uid, key, addMonths, P, ui, fromKey } = h;
  const scale = (path, lo, hi, l1, l2) => `<div class="scale" style="grid-template-columns:repeat(${hi - lo + 1},1fr)">${Array.from({ length: hi - lo + 1 }, (_, i) => i + lo).map((i) => `<button type="button" data-r="pick" data-path="${path}" data-v="${i}" aria-pressed="${String(getP(path)) === String(i)}">${i}</button>`).join('')}</div><div class="scale-l"><span>${l1}</span><span>${l2}</span></div>`;
  // Several-choice chips plus options the person added themselves (saved at customPath for next time)
  const pickOwn = (path, base, customPath, ph) => {
    const own = getP(customPath) || [], sel = getP(path) || [];
    const chip = (o, mine) => `<button type="button" class="chip" data-r="pick" data-path="${esc(path)}" data-v="${esc(o)}" data-multi aria-pressed="${sel.includes(o)}">${esc(o)}</button>${mine ? `<button type="button" class="chip-x" data-r="ownrm" data-path="${esc(customPath)}" data-v="${esc(o)}" aria-label="Remove ${esc(o)} from my options">×</button>` : ''}`;
    return `<div class="chips" role="group">${base.map((o) => chip(o, false)).join('')}${own.map((o) => `<span class="chip-own">${chip(o, true)}</span>`).join('')}</div>
      <form class="row addown" data-r-form="addown" data-list="${esc(customPath)}" data-sel="${esc(path)}"><input type="text" placeholder="${esc(ph)}" aria-label="${esc(ph)}" maxlength="60"><button class="btn small" type="submit">Add</button></form>`;
  };
  const card = (title, body, extra = '') => `<section class="card"${extra}><h2>${title}</h2><div class="rule"></div>${body}</section>`;
  const lbl = (t, first) => `<label class="lbl"${first ? '' : ' style="margin-top:10px"'}>${t}</label>`;
  const sum = (items) => `<section class="card"><div class="sumgrid">${items.map(([k, v, c]) => `<div><div class="k">${k}</div><div class="v"${c ? ` style="color:${c}"` : ''}>${v}</div></div>`).join('')}</div></section>`;
  const tags = (arr) => (arr && arr.length ? `<div class="sk-meta" style="margin-top:6px">${arr.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</div>` : '');
  const goalBtn = (g, label) => `<button class="btn" style="margin-top:12px" data-r="mgoal" data-g="${esc(JSON.stringify(g))}">${label}</button>`;
  const crisis = '<p class="note">If you’re in crisis or thinking about hurting yourself, call or text <b>988</b> (Suicide & Crisis Lifeline, US) any time, day or night.</p>' + hotlinesHTML(esc);
  // Weeks run Sunday to Saturday
  const weekStartKey = () => { const d = new Date(TODAY); d.setDate(d.getDate() - d.getDay()); return key(d); };
  const top = (lists, n = 3) => { const c = {}; lists.forEach((l) => (l || []).forEach((x) => (c[x] = (c[x] || 0) + 1))); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n).map(([x]) => x); };
  const avg = (xs) => { const v = xs.filter((x) => x !== '' && x != null).map(Number); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };

  /* ---------- Anxiety ---------- */
  const ANXIETY = {
    render() {
      const es = getP('anxiety.entries') || [], ws = getP('anxiety.worries') || [], lad = getP('anxiety.ladder') || [];
      const b = avg(es.map((e) => e.before)), a = avg(es.map((e) => e.after));
      return `<div class="stack">
    <section class="card"><p style="margin:0">Anxiety is your body’s alarm system. It’s trying to protect you, but sometimes it goes off when there’s no real danger. This workbook helps you calm your body, notice your patterns, and slowly take back the things anxiety has been keeping you from.</p>${crisis}</section>
    ${card('Calm down right now', `<div class="stack" style="gap:10px">
      ${kv('Box breathing', 'Breathe in for 4, hold for 4, out for 4, hold for 4. Repeat 4 times.')}
      ${kv('5-4-3-2-1', 'Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste.')}
      ${kv('Cold water', 'Splash cold water on your face or hold something cold. It slows your heart rate fast.')}
      ${kv('Name it', '“This is anxiety. It’s uncomfortable, but it isn’t dangerous, and it will pass.”')}</div>
      <button class="btn small" style="margin-top:12px" data-r="opentool" data-v="coping">More coping skills</button>`)}
    ${es.length ? sum([['Moments logged', es.length], ['Average before', b != null ? b.toFixed(1) + ' / 10' : '—'], ['Average after', a != null ? a.toFixed(1) + ' / 10' : '—', P.mental.color]]) : ''}
    ${card('Log an anxious moment', `${lbl('What was happening?', 1)}${area('anxiety.draft.sit', 'Where were you, and what was going on?', 2)}
      ${lbl('How anxious did I feel?')}${scale('anxiety.draft.before', 0, 10, 'Calm', 'Panic')}
      ${lbl('What I noticed in my body')}${pickOwn('anxiety.draft.body', BODY_SIGNS, 'anxiety.own.body', 'Something else? Add your own')}
      ${lbl('What was I worried would happen?')}${area('anxiety.draft.worry', 'e.g. “I’ll say something wrong and they’ll think I’m stupid.”', 2)}
      ${lbl('What I did to cope')}${pickOwn('anxiety.draft.help', ANX_HELP, 'anxiety.own.help', 'Add your own coping skill')}
      ${lbl('How anxious do I feel now?')}${scale('anxiety.draft.after', 0, 10, 'Calm', 'Panic')}
      ${saveBtn('anxiety', 'Save this moment')}`)}
    ${es.length >= 2 ? card('My patterns', `${top(es.map((e) => e.body)).length ? `${lbl('My body’s most common warning signs', 1)}${tags(top(es.map((e) => e.body)))}` : ''}${top(es.map((e) => e.help)).length ? `${lbl('What I reach for most')}${tags(top(es.map((e) => e.help)))}` : ''}<p class="hint">The more moments you log, the clearer your patterns get.</p>`) : ''}
    ${card('Worry sorter', `<p class="sub" style="margin-top:0">Write down a worry, then decide: can I do something about it, or is it out of my hands?</p>
      <form class="row" data-r-form="worry"><input type="text" id="wr-new" placeholder="What’s worrying me?" aria-label="New worry"><button class="btn primary" type="submit">Add</button></form>
      ${ws.map((w, i) => `<div class="bk" style="grid-template-columns:1fr auto"><div class="bkmain"><div class="bkt">${esc(w.t)}</div><div class="chips" style="margin-top:6px"><button class="chip" data-r="pick" data-path="anxiety.worries.${i}.c" data-v="act" aria-pressed="${w.c === 'act'}">I can act on this</button><button class="chip" data-r="pick" data-path="anxiety.worries.${i}.c" data-v="let" aria-pressed="${w.c === 'let'}">Out of my control</button></div>
        ${w.c === 'act' ? `<div style="margin-top:8px">${inp(`anxiety.worries.${i}.step`, { ph: 'One small step I’ll take, and when' })}</div>` : w.c === 'let' ? '<p class="hint" style="margin-bottom:0">You’ve named it. Now practice setting it down. When it comes back, remind yourself: “I already decided this one isn’t mine to carry.”</p>' : ''}</div>
        <button class="x" data-r="del" data-path="anxiety.worries" data-i="${i}" aria-label="Remove worry">×</button></div>`).join('')}`)}
    ${card('Worry time', `<p style="margin-top:0">Give worries a set appointment instead of letting them follow you all day. When one pops up, jot it in the worry sorter and tell yourself, “Not now. I’ll think about it at worry time.”</p>
      <div class="grid2b"><label>Time of day${inp('anxiety.wt.time', { type: 'time' })}</label><label>For how long${inp('anxiety.wt.min', { ph: 'e.g. 15 minutes' })}</label></div>`)}
    ${card('Fear ladder', `<p style="margin-top:0">Anxiety shrinks when you face things gradually. List situations you’ve been avoiding, from easiest to hardest, and rate how scary each one feels (0–10). Start at the bottom rung and stay with it until the fear drops.</p>
      ${lad.map((s, i) => `<div class="bill" style="grid-template-columns:auto 1fr 70px auto;align-items:center"><label class="ck" style="margin:0"><input type="checkbox" data-b="anxiety.ladder.${i}.done" data-rr ${s.done ? 'checked' : ''} aria-label="Done"><span></span></label>${inp(`anxiety.ladder.${i}.t`, { ph: i ? 'A little harder…' : 'e.g. Make a short phone call' })}${inp(`anxiety.ladder.${i}.f`, { type: 'number', ph: '0–10' })}<button class="x" data-r="del" data-path="anxiety.ladder" data-i="${i}" aria-label="Remove step">×</button></div>`).join('')}
      <button class="btn small" style="margin-top:8px" data-r="add" data-path="anxiety.ladder">+ Add a rung</button>`)}
    ${card('My anxiety plan', `${lbl('My early warning signs', 1)}${area('anxiety.plan.signs', 'e.g. I stop sleeping well and start snapping at people', 2)}
      ${lbl('My common triggers')}${area('anxiety.plan.trig', '', 2)}
      ${lbl('What helps me most')}${area('anxiety.plan.helps', '', 2)}
      ${lbl('People I can reach out to')}${inp('anxiety.plan.people', { ph: 'Names and numbers' })}
      ${lbl('When to get more help')}${area('anxiety.plan.more', 'e.g. If anxiety keeps me from work or sleep for two weeks, I’ll call my doctor or a counselor.', 2)}`)}
    ${card('Past moments', entriesList('anxiety', (e) => `${kv('What was happening', e.sit)}${kv('The worry', e.worry)}${tags([...(e.body || []), ...(e.help || [])])}${e.before !== undefined || e.after !== undefined ? `<p class="goal-meta" style="margin:6px 0 0">Anxiety: ${esc(e.before ?? '?')} → ${esc(e.after ?? '?')}</p>` : ''}`, 'Your logged moments will show up here.'))}</div>`;
    },
  };

  /* ---------- DBT ---------- */
  const dbtField = (sk, [k, label, ph, kind = 'a']) => {
    const path = `dbt.pd.${sk}.${k}`;
    if (kind === 'c') return `<div style="margin-top:12px">${chk(path, esc(label))}</div>`;
    const head = `<label class="lbl" style="margin-top:14px">${esc(label)}</label>`;
    if (kind === 'i') return head + inp(path, { ph });
    if (kind === 's') return head + scale(path, 0, 10, 'None', 'Extreme');
    if (kind.startsWith('p:') || kind === 'p') return head + pick(path, (kind === 'p' ? ph : kind.slice(2)).split('|'));
    if (kind === 'm') return head + pick(path, ph.split('|'), true);
    return head + area(path, ph, 2);
  };
  const dbtFind = (id) => { for (const m of DBT_MODS) { const s = m.skills.find((x) => x[0] === id); if (s) return [m, s]; } return [DBT_MODS[0], DBT_MODS[0].skills[0]]; };
  const DBT = {
    render() {
      const all = DBT_MODS.flatMap((m) => m.skills.map((s) => s[1]));
      const modId = ui.dbtMod || 'mind', mod = DBT_MODS.find((m) => m.id === modId);
      const skId = ui.dbtSkill && mod.skills.some((x) => x[0] === ui.dbtSkill) ? ui.dbtSkill : mod.skills[0][0];
      const [, [id, name, what, when, fields]] = dbtFind(skId);
      const practiced = getP('dbt.practice') || [];
      return `<div class="stack dbt">
    <section class="card"><p style="margin:0">DBT (Dialectical Behavior Therapy) teaches four sets of skills for handling strong emotions and relationships. Pick a skill below to learn it and practice it. DBT works best alongside a trained therapist, so bring this to your sessions.</p>${crisis}</section>
    <section class="card"><h2>Practice a skill</h2><div class="rule"></div>
      <label class="lbl" style="margin-top:0">1. Choose a skill set</label>
      <div class="dbt-mods">${DBT_MODS.map((m) => `<button data-r="dbtmod" data-v="${m.id}" aria-pressed="${m.id === modId}"><b>${m.name}</b><small>${m.sum}</small></button>`).join('')}</div>
      <label class="lbl" style="margin-top:18px">2. Choose a skill</label>
      <div class="chips">${mod.skills.map((x) => `<button class="chip" data-r="dbtskill" data-v="${x[0]}" aria-pressed="${x[0] === skId}">${esc(x[1])}</button>`).join('')}</div>
      <div class="dbt-skill" id="dbt-skill">
        <div class="pill" style="color:${P.mental.color}">${esc(mod.name)}</div>
        <h3 class="dbt-name">${esc(name)}</h3>
        <p style="margin:6px 0 0">${esc(what)}</p>
        <p class="sub" style="margin:8px 0 0"><b>Use it:</b> ${esc(when)}</p>
        <div class="dbt-try"><b>Try it now</b>${fields.filter((f) => !(id === 'dearman' && f[0] === 'how')).map((f) => dbtField(id, f)).join('')}
        ${id === 'dearman' ? `<div class="summary" style="margin-top:14px">${out('dbt-dm')}</div><p class="hint">Then stay Mindful (don’t get pulled off topic), Appear confident, and be willing to Negotiate.</p>${dbtField(id, fields.find((f) => f[0] === 'how'))}` : ''}
        <button class="btn primary wide" style="margin-top:16px" data-r="dbtsave" data-v="${id}">Save this practice</button></div>
      </div></section>
    ${card('Today’s diary card', `<p class="sub" style="margin-top:0">Rate each feeling from 0 (none) to 5 (very strong).</p>
      ${DBT_FEEL.map((f) => `<div class="dbt-feel"><span>${f}</span>${scale(`dbt.draft.f.${f}`, 0, 5, '', '').replace(/<div class="scale-l">.*?<\/div>$/, '')}</div>`).join('')}
      ${lbl('Urges I noticed')}${area('dbt.draft.urges', 'e.g. Wanted to shut down, yell, isolate…', 2)}
      ${lbl('Skills I used today')}${pick('dbt.draft.skills', all, true)}
      ${lbl('What helped most')}${inp('dbt.draft.best', { ph: '' })}
      ${saveBtn('dbt', 'Save diary card')}`)}
    ${card('My practice log', practiced.length ? practiced.slice().reverse().map((e, ri) => { const i = practiced.length - 1 - ri; const [, sk] = dbtFind(e.skill); return `<div class="entry"><div class="card-head" style="margin-bottom:4px"><span class="goal-meta"><b style="color:var(--ink)">${esc(sk[1])}</b> · ${fmtDate(e.date, { weekday: 'short', month: 'short', day: 'numeric' })}</span><button class="x" data-r="del" data-path="dbt.practice" data-i="${i}" aria-label="Delete">×</button></div>${sk[4].map(([k, l, , kind = 'a']) => { const v = e.a[k]; if (v === undefined || v === '' || v === false || (Array.isArray(v) && !v.length)) return ''; return kv(l, kind === 'c' ? '✓ Yes' : Array.isArray(v) ? v.join(', ') : String(v)); }).join('')}</div>`; }).join('') : '<p class="empty">Skills you practice will show up here.</p>')}
    ${card('Past diary cards', entriesList('dbt', (e) => { const f = Object.entries(e.f || {}).filter(([, v]) => v !== '' && +v > 0); return `${f.length ? `<p class="goal-meta" style="margin:0">${f.map(([k, v]) => `${esc(k)} ${esc(v)}`).join(' · ')}</p>` : ''}${kv('Urges', e.urges)}${tags(e.skills)}${kv('Helped most', e.best)}`; }, 'Your diary cards will show up here.'))}</div>`;
    },
    outs() { const g = (k) => (getP('dbt.pd.dearman.' + k) || '').trim(); const [d, e, a, r] = ['d', 'e', 'a', 'r'].map(g); return { 'dbt-dm': d || e || a ? [d && d.replace(/\.?$/, '.'), e && `${e}.`, a && `${a}.`, r && `${r}.`].filter(Boolean).join(' ') : 'Your script will appear here.' }; },
  };

  /* ---------- Fitness ---------- */
  /* ---------- Rainbow Plate: eat a variety of colorful fruits and vegetables ---------- */
  const RAINBOW = [
    { id: 'red', name: 'Red', color: '#D64545', why: 'Often rich in lycopene and anthocyanins, linked to heart health.', foods: ['Tomatoes', 'Strawberries', 'Raspberries', 'Cherries', 'Watermelon', 'Red apples', 'Red bell peppers', 'Radishes', 'Red grapes', 'Pomegranate', 'Cranberries', 'Beets', 'Red onions', 'Pink grapefruit', 'Rhubarb'] },
    { id: 'orange', name: 'Orange', color: '#EE8A2B', why: 'Full of beta-carotene (your body makes vitamin A from it) for eyes, skin and immunity.', foods: ['Carrots', 'Oranges', 'Sweet potatoes', 'Pumpkin', 'Butternut squash', 'Cantaloupe', 'Mango', 'Apricots', 'Peaches', 'Papaya', 'Orange bell peppers', 'Tangerines', 'Nectarines', 'Persimmons'] },
    { id: 'yellow', name: 'Yellow', color: '#E9C232', why: 'Often high in vitamin C and potassium, and good for digestion.', foods: ['Bananas', 'Pineapple', 'Lemons', 'Corn', 'Yellow squash', 'Yellow bell peppers', 'Golden beets', 'Yellow apples', 'Yellow tomatoes', 'Spaghetti squash', 'Golden kiwi', 'Yellow watermelon'] },
    { id: 'green', name: 'Green', color: '#5FA34A', why: 'Packed with folate, vitamin K and fiber. Leafy greens support bones and the heart.', foods: ['Spinach', 'Broccoli', 'Kale', 'Kiwi', 'Green apples', 'Avocado', 'Peas', 'Green beans', 'Cucumber', 'Zucchini', 'Asparagus', 'Brussels sprouts', 'Lettuce', 'Celery', 'Green grapes', 'Limes', 'Edamame', 'Bok choy', 'Honeydew', 'Green bell peppers'] },
    { id: 'purple', name: 'Blue & purple', color: '#6F4BA8', why: 'Rich in anthocyanins, antioxidants linked to brain health and memory.', foods: ['Blueberries', 'Blackberries', 'Plums', 'Eggplant', 'Purple cabbage', 'Purple grapes', 'Figs', 'Prunes', 'Purple carrots', 'Purple potatoes', 'Raisins', 'Elderberries', 'Purple cauliflower'] },
    { id: 'white', name: 'White & tan', color: '#B9A68E', why: 'Foods like garlic, onions and mushrooms contain compounds that support the heart and immune system.', foods: ['Cauliflower', 'Garlic', 'Onions', 'Mushrooms', 'Potatoes', 'Parsnips', 'Turnips', 'Jicama', 'Ginger', 'Pears', 'White peaches', 'Coconut', 'Dates', 'Leeks', 'White beans'] },
  ];
  const RAINBOW_TOOL = {
    render() {
      const day = ui.rbDay || T, eaten = getP(`rainbow.days.${day}`) || [], own = getP('rainbow.own') || {};
      const foodsOf = (c) => [...c.foods, ...(own[c.id] || [])];
      const colorOf = (f) => RAINBOW.find((c) => foodsOf(c).includes(f));
      const done = RAINBOW.filter((c) => eaten.some((f) => foodsOf(c).includes(f)));
      // The plate: six slices, each filled once you've had something that color
      const C = 110, R = 100, r0 = 34, n = RAINBOW.length, P0 = (rad, a) => [C + rad * Math.sin(a), C - rad * Math.cos(a)];
      const slice = (i) => { const a0 = (i / n) * 2 * Math.PI + 0.02, a1 = ((i + 1) / n) * 2 * Math.PI - 0.02; const [x0, y0] = P0(R, a0), [x1, y1] = P0(R, a1), [x2, y2] = P0(r0, a1), [x3, y3] = P0(r0, a0); return `M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`; };
      const plate = `<svg class="rb-plate" viewBox="0 0 220 220" role="img" aria-label="${done.length} of 6 colors"><circle cx="${C}" cy="${C}" r="108" fill="var(--surface)" stroke="var(--line)" stroke-width="3"/>
        ${RAINBOW.map((c, i) => { const on = done.includes(c); return `<path d="${slice(i)}" fill="${c.color}" opacity="${on ? 1 : 0.16}"/>`; }).join('')}
        <circle cx="${C}" cy="${C}" r="${r0 - 3}" fill="var(--surface)"/><text x="${C}" y="${C - 2}" text-anchor="middle" font-size="22" font-weight="700" fill="var(--ink)">${done.length}/6</text><text x="${C}" y="${C + 16}" text-anchor="middle" font-size="10" fill="var(--muted)">colors</text></svg>`;
      const wk = Array.from({ length: 7 }, (_, i) => { const d = new Date(TODAY); d.setDate(d.getDate() - d.getDay() + i); return d; });
      const colorsOn = (k) => { const l = getP(`rainbow.days.${k}`) || []; return RAINBOW.filter((c) => l.some((f) => foodsOf(c).includes(f))); };
      const isToday = day === T;
      return `<div class="stack">
    <section class="card"><p style="margin:0">Different colors in fruits and vegetables come from different nutrients, so eating a rainbow is an easy way to get a wide mix. Aim for a few colors a day, not perfection. Fresh, frozen, canned and dried all count.</p></section>
    ${card(isToday ? 'Today’s plate' : `Plate for ${fmtDate(day, { weekday: 'long', month: 'short', day: 'numeric' })}`, `<div class="rb-top">${plate}
      <div class="rb-legend">${RAINBOW.map((c) => `<div class="${done.includes(c) ? 'on' : ''}"><i style="background:${c.color}"></i><span>${c.name}</span>${done.includes(c) ? '<b>✓</b>' : ''}</div>`).join('')}</div></div>
      <p class="hint" style="margin:10px 0 0">${done.length >= 5 ? 'A colorful day. Well done!' : done.length ? `<span>Still to add:</span> ${RAINBOW.filter((c) => !done.includes(c)).map((c) => `<span>${c.name}</span>`).join(', ')}. <span>Tap a food below when you eat it.</span>` : 'Tap a food below each time you eat it, and watch your plate fill in.'}</p>
      ${eaten.length ? `<div class="rb-eaten">${eaten.map((f) => { const c = colorOf(f); return `<button class="ew-tag" style="--c:${c ? c.color : 'var(--plum)'}" data-r="rbfood" data-v="${esc(f)}" aria-label="Remove ${esc(f)}"><span>${esc(f)}</span> ×</button>`; }).join('')}</div>` : ''}
      <div class="recweek" aria-label="This week">${wk.map((d) => { const k = key(d), cs = colorsOn(k), fut = d > TODAY; return `<button class="rb-day ${k === day ? 'today' : ''} ${fut ? 'fut' : ''}" ${fut ? 'disabled' : `data-r="rbday" data-v="${k}"`} aria-label="${fmtDate(k, { weekday: 'long' })}: ${cs.length} colors"><b>${fut ? '' : cs.length}</b><span class="rb-dots">${cs.map((c) => `<i style="background:${c.color}"></i>`).join('')}</span><span>${d.toLocaleDateString(loc(), { weekday: 'narrow' })}</span></button>`; }).join('')}</div>
      <p class="hint" style="margin:6px 0 0">${isToday ? 'Forgot a day? Tap it to fill it in.' : `<button class="linkish" data-r="rbday" data-v="${T}">Back to today</button>`}</p>
      ${goalBtn({ pillar: 'physical', title: 'Eat 5 colors of fruits and vegetables', type: 'habit', count: 1, per: 'day', unit: 'days', months: 2 }, 'Add “5 colors a day” to my goals')}`)}
    ${RAINBOW.map((c) => `<section class="card rb-color" style="--c:${c.color}"><div class="card-head"><h2><i class="rb-sw"></i>${c.name}</h2>${eaten.some((f) => foodsOf(c).includes(f)) ? '<span class="tag used">✓ On your plate</span>' : ''}</div>
      <p class="sub" style="margin:0 0 10px">${c.why}</p>
      <div class="chips">${foodsOf(c).map((f) => `<button class="chip" data-r="rbfood" data-v="${esc(f)}" aria-pressed="${eaten.includes(f)}">${esc(f)}</button>`).join('')}</div>
      <form class="row ew-add" data-r-form="rbown" data-c="${c.id}"><input type="text" maxlength="40" placeholder="Add another food" aria-label="Add another food"><button class="btn small" type="submit">Add</button></form></section>`).join('')}
  </div>`;
    },
  };

  const FITNESS = {
    render() {
      const es = getP('fitness.entries') || [], m = weekStartKey();
      const wk = es.filter((e) => (e.date || '') >= m && e.type !== 'Rest day');
      const mins = wk.reduce((a, e) => a + num(e.min), 0), goal = num(getP('fitness.goalmin')) || 150;
      const per = getP('fitness.perweek') || '3';
      const pbs = getP('fitness.pb') || [];
      return `<div class="stack">
    ${sum([['Minutes this week', mins], ['Workouts this week', wk.length], ['Weekly goal', goal + ' min']])}
    <section class="card" style="padding-top:14px"><div class="bar" style="height:12px;margin:0"><span style="width:${Math.min(100, (mins / goal) * 100)}%;background:${P.physical.color}"></span></div><p class="hint" style="margin-bottom:0">${mins >= goal ? 'You hit your goal this week. Nice work!' : `${goal - mins} minutes to go this week. Health guidelines suggest about 150 minutes of moderate activity a week, plus strength work twice a week.`}</p>
      <div class="r2" style="margin-top:10px"><span>My weekly minutes goal</span>${inp('fitness.goalmin', { type: 'number', ph: '150', rr: true })}</div></section>
    ${card('My week', `<div class="rows">${DAYS.map((d) => `<div class="r2 meal"><span>${d}</span>${inp(`fitness.plan.${d}`, { ph: d === 'Sun' ? 'e.g. Rest day' : 'e.g. 30-minute walk' })}</div>`).join('')}</div>`)}
    ${card('Log a workout', `<div class="grid2b"><label>Date<input type="date" data-b="fitness.draft.date" value="${esc(getP('fitness.draft.date') || T)}"></label><label>Minutes${inp('fitness.draft.min', { type: 'number', ph: '30' })}</label></div>
      ${lbl('Type')}${pick('fitness.draft.type', WORKOUTS)}
      ${lbl('How hard was it?')}${scale('fitness.draft.effort', 1, 10, 'Easy', 'All out')}
      ${lbl('Afterward I felt')}${pick('fitness.draft.felt', FELT, true)}
      ${lbl('Notes')}${area('fitness.draft.note', 'Exercises, distance, how it went…', 2)}
      ${saveBtn('fitness', 'Save workout')}`)}
    ${card('Personal bests', `${pbs.map((p, i) => `<div class="bill" style="grid-template-columns:1fr 1fr auto"> ${inp(`fitness.pb.${i}.t`, { ph: 'e.g. Mile time' })}${inp(`fitness.pb.${i}.v`, { ph: 'e.g. 9:45' })}<button class="x" data-r="del" data-path="fitness.pb" data-i="${i}" aria-label="Remove">×</button></div>`).join('')}
      <button class="btn small" style="margin-top:8px" data-r="add" data-path="fitness.pb">+ Add a personal best</button>`)}
    ${card('Make it a goal', `<p style="margin-top:0">Work out <select data-b="fitness.perweek" data-rr aria-label="Workouts per week">${['2', '3', '4', '5', '6'].map((n) => `<option ${per === n ? 'selected' : ''}>${n}</option>`).join('')}</select> times a week, and check in on Today.</p>
      ${goalBtn({ pillar: 'physical', title: `Work out ${per} times a week`, type: 'habit', count: +per, per: 'week', unit: 'workouts', months: 3 }, 'Add to my WellWheel goals')}
      <p class="hint">Check with your doctor before starting a new exercise routine, especially if you have a health condition.</p>`)}
    ${card('Past workouts', entriesList('fitness', (e) => `<div class="sk-meta">${e.type ? `<span class="tag">${esc(e.type)}</span>` : ''}${e.min ? `<span class="tag">${esc(e.min)} min</span>` : ''}${e.effort ? `<span class="tag">Effort ${esc(e.effort)}/10</span>` : ''}${(e.felt || []).map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</div>${e.note ? `<p style="margin:6px 0 0">${esc(e.note)}</p>` : ''}`, 'Your workouts will show up here.'))}</div>`;
    },
  };

  /* ---------- Date night ---------- */
  const DATENIGHT = {
    render() {
      const list = getP('datenight.list') || [], cat = ui.dnCat || 'At home';
      const up = list.map((x, i) => [x, i]).filter(([x]) => !x.done), done = list.map((x, i) => [x, i]).filter(([x]) => x.done);
      const bud = num(getP('datenight.budget')), planned = up.reduce((a, [x]) => a + num(x.cost), 0);
      const row = ([x, i]) => `<div class="bk ${x.done ? 'done' : ''}"><label class="ck" style="margin:0"><input type="checkbox" data-b="datenight.list.${i}.done" data-rr ${x.done ? 'checked' : ''} aria-label="We did it"><span></span></label><div class="bkmain"><div class="bkt">${esc(x.t)}</div>
        ${x.done ? `<div style="margin-top:6px">${inp(`datenight.list.${i}.mem`, { ph: 'Favorite moment from this date' })}</div>` : `<div class="grid2b" style="margin-top:6px;grid-template-columns:1fr 90px 1fr"><input type="date" data-b="datenight.list.${i}.d" value="${esc(x.d || '')}" aria-label="Date">${inp(`datenight.list.${i}.cost`, { type: 'number', ph: '$ cost' })}${inp(`datenight.list.${i}.who`, { ph: 'Who plans it?' })}</div>`}</div>
        <button class="x" data-r="del" data-path="datenight.list" data-i="${i}" aria-label="Remove">×</button></div>`;
      return `<div class="stack">
    <section class="card"><p style="margin:0">Regular time together, just the two of you, keeps a relationship strong. It doesn’t need to be fancy or expensive. It just needs to be on purpose.</p>
      <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn primary" data-r="dnrand">🎲 Surprise me</button>${ui.dnIdea ? `<span class="prompt" style="margin:0;font-size:17px">${esc(ui.dnIdea)}</span><button class="btn small" data-r="dnadd" data-v="${esc(ui.dnIdea)}">Add to our list</button>` : ''}</div></section>
    ${card('Idea bank', `<div class="chips scroll">${Object.keys(DATE_IDEAS).map((c) => `<button class="chip" data-r="dncat" data-v="${esc(c)}" aria-pressed="${cat === c}">${esc(c)}</button>`).join('')}</div>
      <div class="chips" style="margin-top:10px">${DATE_IDEAS[cat].map((t) => { const has = list.some((x) => x.t === t); return `<button class="chip" data-r="dnadd" data-v="${esc(t)}" aria-pressed="${has}">${has ? '✓ ' : '+ '}${esc(t)}</button>`; }).join('')}</div>
      <form class="row" style="margin-top:12px" data-r-form="dn"><input type="text" id="dn-new" placeholder="Our own idea" aria-label="Add your own date idea"><button class="btn primary" type="submit">Add</button></form>`)}
    ${card(`Coming up <span class="sub" style="font-family:var(--body);font-size:14px;font-weight:400">${up.length}</span>`, up.length ? up.map(row).join('') : '<p class="empty">Tap an idea above to add it here.</p>')}
    ${card('Date night budget', `<div class="rows"><div class="r2"><span>Monthly date budget</span><div class="money">${inp('datenight.budget', { type: 'number', ph: '0', rr: true })}</div></div><div class="r2"><span>Planned dates cost</span><b>$${planned.toLocaleString()}</b></div>${bud ? `<div class="r2 total"><span>Left</span><b style="color:${bud - planned < 0 ? 'var(--plum)' : 'var(--good)'}">$${(bud - planned).toLocaleString()}</b></div>` : ''}</div>`)}
    ${card('Make it a habit', `<p style="margin-top:0">Put date night on your Today page so it doesn’t slip.</p><div class="row" style="flex-wrap:wrap;gap:8px">
      ${goalBtn({ pillar: 'relationships', title: 'Date night every week', type: 'habit', count: 1, per: 'week', unit: 'dates', months: 3 }, 'Add a weekly date night goal')}</div>
      <button class="btn small ghost" style="margin-top:10px" data-r="opentool" data-v="couples">Conversation starters for date night →</button>`)}
    ${done.length ? card('Memories', done.map(row).join('')) : ''}</div>`;
    },
  };

  /* ---------- Scripture & sacred texts (was the Bible Study Workbook; data stays under "bible") ---------- */
  // No tradition chosen yet, but already reading the Bible: treat as Christian (nothing is saved until they choose)
  const tradId = () => getP('bible.trad') || (getP('bible.read') || getP('bible.reading') ? 'christian' : '');
  const trad = () => tradOf(tradId()) || ['', '', ['John', 'Psalms30', 'quran-juz', 'gita', 'dhammapada', 'taote'], 'John 3:16, Quran 2:286, Gita 2:47', 'A teacher, community, or podcast', 'god'];
  const ownTexts = () => getP('bible.custom') || [];
  const textPlan = (id) => {
    const bp = BIBLE_PLANS.find((p) => p[0] === id);
    if (bp) return { id, name: bp[1], n: bp[2], unit: 'chapter', ref: (c) => `${bp[3]} ${c}` };
    const tx = TEXTS[id];
    if (tx) {
      const bible = /Testament|Catholic/.test(tx.group), heb = tradId() === 'jewish' && HEBREW[id];
      const name = heb ? `${HEBREW[id]} (${id})` : tx.name;
      const ref = (c) => (id === 'quran-surah' ? `Surah ${c} (${SURAHS[c - 1]})` : tx.names ? tx.names[c - 1] : bible || BOM.some((x) => x[0] === id) ? `${heb ? HEBREW[id] : id} ${c}` : `${tx.name}, ${tx.unit} ${c}`);
      return { id, name, n: tx.n, unit: tx.unit, names: id === 'quran-surah' ? null : tx.names, tip: id === 'quran-surah' ? SURAHS : null, ref };
    }
    const own = ownTexts().find((x) => x.id === id);
    if (own) return { id, name: own.name, n: own.n, unit: 'part', ref: (c) => `${own.name}, part ${c}` };
    return null;
  };
  // The texts on your list. Before a list was ever saved: anything you've made progress in, or a first pick for your tradition.
  const bibleReading = () => {
    const r = getP('bible.reading'); if (Array.isArray(r)) return r;
    const old = getP('bible.plan'); if (old) return [old];
    const started = Object.keys(getP('bible.read') || {}).filter((k) => (getP(`bible.read.${k}`) || []).length);
    if (started.length) return started;
    const t = tradOf(tradId()); return t ? t[2].slice(0, 1) : getP('bible.trad') ? [] : ['John'];
  };
  const BIG = 150; // longer than this: track "how far I've read" instead of a button per section
  const BIBLE = {
    render() {
      const tr = trad(), god = tr[5], tid = tradId();
      const reading = bibleReading().filter((id) => textPlan(id));
      const books = reading.map((id) => { const pl = textPlan(id); const big = pl.n > BIG; const read = big ? Array.from({ length: Math.min(pl.n, num(getP(`bible.cnt.${id}`))) }, (_, i) => i + 1) : getP(`bible.read.${id}`) || []; return { pl, big, read, nxt: Array.from({ length: pl.n }, (_, i) => i + 1).find((c) => !read.includes(c)) }; });
      const cur = books.find((x) => x.nxt) || books[0];
      const vs = getP('bible.verses') || [];
      const unitPl = (u, n) => (n === 1 ? u : u === 'juz' ? 'juz' : u === 'hadith' ? 'hadith' : u + 's');
      const bookCard = ({ pl, big, read, nxt }) => `<div class="bbook"><div class="card-head" style="margin:0 0 6px"><b data-notr>${esc(pl.name)}</b><span class="row" style="gap:4px;align-items:center"><span class="sub" ${nxt ? '' : 'style="color:var(--good);font-weight:600"'}>${nxt ? `${read.length} / ${pl.n} <span>${unitPl(pl.unit, pl.n)}</span>` : '✓ Finished'}</span><button class="x" data-r="brm" data-v="${esc(pl.id)}" aria-label="Remove ${esc(pl.name)} from my list">×</button></span></div>
        <div class="bar" style="height:8px;margin:0 0 10px"><span style="width:${(read.length / pl.n) * 100}%;background:${P.spiritual.color}"></span></div>
        ${big ? `<label class="lbl" style="font-weight:600">How far I’ve read <span class="sub" style="font-weight:400">(${unitPl(pl.unit, 2)} 1–${pl.n})</span></label><div style="max-width:160px">${inp(`bible.cnt.${pl.id}`, { type: 'number', ph: '0', rr: true })}</div>`
          : `<div class="chips">${Array.from({ length: pl.n }, (_, i) => i + 1).map((c) => `<button class="chip" style="min-width:42px;justify-content:center" data-notr data-r="bch" data-p="${esc(pl.id)}" data-v="${c}" aria-pressed="${read.includes(c)}" aria-label="${esc(pl.ref(c))}"${pl.tip ? ` title="${esc(pl.tip[c - 1])}"` : ''}>${pl.names ? esc(pl.names[c - 1]) : c}</button>`).join('')}</div>`}
        ${nxt ? `<p class="hint" style="margin-bottom:0">Next up: <b data-notr>${esc(pl.ref(nxt))}</b></p>` : ''}</div>`;
      // The tradition's own texts come first in the list; everything else is still there
      const mine = { christian: ['Hebrew Bible / Old Testament', 'New Testament'], catholic: ['New Testament', 'Hebrew Bible / Old Testament', 'Catholic & Orthodox books'], orthodox: ['New Testament', 'Hebrew Bible / Old Testament', 'Catholic & Orthodox books'], jewish: ['Hebrew Bible / Old Testament', 'Judaism'], muslim: ['Islam'], hindu: ['Hinduism'], buddhist: ['Buddhism'], sikh: ['Sikhism'], lds: ['Latter-day Saints', 'New Testament', 'Hebrew Bible / Old Testament'], bahai: ['Baháʼí Faith'], jain: ['Jainism'], taoist: ['Taoism'], confucian: ['Confucianism'], shinto: ['Shinto'] }[tid] || [];
      const groups = [...TEXT_GROUPS.filter(([g]) => mine.includes(g)).sort((a, b) => mine.indexOf(a[0]) - mine.indexOf(b[0])), ...TEXT_GROUPS.filter(([g]) => !mine.includes(g))];
      const label = (id, name, n, unit) => `${tid === 'jewish' && HEBREW[id] ? `${HEBREW[id]} (${id})` : name} (${n} ${unitPl(unit, n)})`;
      const picks = tr[2].filter((id) => textPlan(id) && !reading.includes(id));
      const goalTitle = { christian: 'Read my Bible', catholic: 'Read my Bible', orthodox: 'Read my Bible', jewish: 'Read Torah or Tanakh', muslim: 'Read the Quran', hindu: 'Read the Gita or scripture', sikh: 'Read Gurbani', lds: 'Read the scriptures' }[tid] || 'Read a sacred or spiritual text';
      const ownForm = ui.bOwn ? `<form class="row ew-add" data-r-form="bown" style="flex-wrap:wrap"><input type="text" id="bo-name" maxlength="60" placeholder="Name of the text" aria-label="Name of the text" style="flex:2;min-width:160px"><input type="number" id="bo-n" min="1" max="2000" inputmode="numeric" placeholder="How many parts" aria-label="How many chapters or parts" style="flex:1;min-width:110px"><button class="btn primary small" type="submit">Add</button><button type="button" class="linkish" data-r="bownx">Cancel</button></form>` : '';
      return `<div class="stack">
    ${card('My tradition', `<p class="sub" style="margin-top:0">Optional. It picks texts and examples that fit you. Every text from every tradition is still here for anyone to read.</p>
      <select data-b="bible.trad" data-rr aria-label="My tradition"><option value="">Choose (optional)</option>${TRADS.map(([id, name]) => `<option value="${id}" ${tid === id ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select>`)}
    ${card('Texts I’m reading', `${books.length ? `<p class="sub" style="margin-top:0">Tap each part when you’ve read it.</p>${books.map(bookCard).join('')}` : '<p class="empty" style="margin-top:0">Add a text below to start reading.</p>'}
      ${picks.length ? `<label class="lbl" style="margin-top:14px">Quick picks</label><div class="chips">${picks.map((id) => `<button class="chip" data-r="badd" data-v="${esc(id)}" data-notr>+ ${esc(textPlan(id).name)}</button>`).join('')}</div>` : ''}
      <label class="lbl" for="bb-add" style="margin-top:14px">Add a text</label>
      <select id="bb-add" data-bible-add><option value="">Choose a text…</option>${groups.map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(([id, name, n, unit]) => `<option value="${esc(id)}" ${reading.includes(id) ? 'disabled' : ''} data-notr>${esc(label(id, name, n, unit))}${reading.includes(id) ? ' ✓' : ''}</option>`).join('')}</optgroup>`).join('')}
        ${ownTexts().length ? `<optgroup label="My own texts">${ownTexts().map((x) => `<option value="${esc(x.id)}" ${reading.includes(x.id) ? 'disabled' : ''} data-notr>${esc(x.name)} (${x.n})${reading.includes(x.id) ? ' ✓' : ''}</option>`).join('')}</optgroup>` : ''}
        <option value="__own">+ Add my own text…</option></select>
      ${ownForm}
      ${goalBtn({ pillar: 'spiritual', title: goalTitle, type: 'habit', count: 1, per: 'day', unit: tid === 'muslim' ? 'pages' : tid === 'sikh' ? 'times' : 'chapters', months: 2 }, 'Add a daily reading goal')}`)}
    ${card(god === 'god' && ['christian', 'catholic', 'orthodox', 'lds', ''].includes(tid) ? 'Study a passage (SOAP)' : 'Study a passage', `<p class="sub" style="margin-top:0">${god ? 'A simple way to study: Scripture, Observation, Application, Prayer.' : 'A simple way to study: the passage, what you notice, how it applies, and a reflection.'}</p>
      ${lbl('Passage', 1)}${inp('bible.draft.ref', { ph: cur ? `e.g. ${cur.pl.ref(cur.nxt || 1)}` : `e.g. ${tr[3]}` })}
      ${lbl(`<span class="letter">S</span>${god ? 'Scripture: the verse that stood out' : 'Sacred text: the line that stood out'}`)}${area('bible.draft.s', 'Write it out word for word', 2)}
      ${lbl('<span class="letter">O</span>Observation: what does it say?')}${area('bible.draft.o', 'Who, what, when, where, why?', 2)}
      ${lbl('<span class="letter">A</span>Application: how does it apply to my life?')}${area('bible.draft.a', '', 2)}
      ${lbl(`<span class="letter">P</span>${god ? 'Prayer' : 'Reflection'}`)}${area('bible.draft.p', god ? 'A short prayer in response' : 'A short reflection or intention', 2)}
      ${saveBtn('bible', 'Save study')}`)}
    ${card('Sermon, talk & study notes', `<p style="margin-top:0">Taking notes at a service, a study group, a class, or from a podcast? They have their own page.</p><button class="btn" data-r="opentool" data-v="sermons">Open Sermon, Talk & Study Notes →</button>`)}
    ${card('Questions to ask any passage', `<ol class="principles">${studyQs(god).map((q) => `<li>${q}</li>`).join('')}</ol>`)}
    ${card(god === 'god' ? 'Memory verses' : 'Passages to remember', `<form class="stack" style="gap:8px" data-r-form="bverse"><input type="text" id="bv-ref" placeholder="Reference, e.g. ${esc(tr[3])}" aria-label="Reference"><textarea id="bv-txt" rows="2" placeholder="The words themselves" aria-label="Passage text"></textarea><button class="btn primary" type="submit" style="align-self:flex-start">Add</button></form>
      ${vs.map((v, i) => `<div class="bk ${v.m ? 'done' : ''}"><button class="bkchk" data-r="bmem" data-i="${i}" aria-pressed="${!!v.m}" aria-label="Mark memorized">${v.m ? '✓' : ''}</button><div class="bkmain"><div class="bkt" data-notr>${esc(v.r)}</div>${v.t ? `<p style="margin:4px 0 0">${esc(v.t)}</p>` : ''}${v.m ? '<div class="sk-meta"><span class="tag used">Memorized</span></div>' : ''}</div><button class="x" data-r="del" data-path="bible.verses" data-i="${i}" aria-label="Remove">×</button></div>`).join('')}`)}
    ${card('Past studies', entriesList('bible', (e) => `${e.ref ? `<p class="prompt" style="margin:0 0 4px;font-size:15px" data-notr>${esc(e.ref)}</p>` : ''}${kv(god ? 'Scripture' : 'Sacred text', e.s)}${kv('Application', e.a)}${kv(god ? 'Prayer' : 'Reflection', e.p)}`, 'Your studies will show up here.'))}</div>`;
    },
  };

  /* ---------- Sermon & study notes ---------- */
  const SERMONS = {
    render() {
      return `<div class="stack">
    ${(() => { const sd = getP('bible.sd') || {}, ser = getP('bible.sermons') || [], ed = ui.sermEdit != null;
      return card(ed ? 'Edit notes' : 'Sermon, talk & study notes', `<p class="sub" style="margin-top:0">For a sermon, khutbah, dharma talk, satsang, class, study group, podcast, or your own reading. Write as much as you like.</p>
      <div class="grid2b"><label>Date<input type="date" data-b="bible.sd.d" value="${esc(sd.d || T)}"></label><label>Passage${inp('bible.sd.ref', { ph: `e.g. ${trad()[3]}` })}</label></div>
      ${lbl('Title or topic')}${inp('bible.sd.title', { ph: 'e.g. Faith over fear' })}
      ${lbl('Speaker, place of worship, or group')}${inp('bible.sd.who', { ph: `e.g. ${trad()[4]}` })}
      ${lbl('Notes')}${area('bible.sd.notes', 'Main points, verses, quotes, anything that stood out…', 8)}
      ${lbl('Key takeaway')}${area('bible.sd.take', 'The one thing I want to remember', 2)}
      ${lbl('This week I will…')}${inp('bible.sd.apply', { ph: 'One way to live it out' })}
      ${lbl(trad()[5] ? 'Prayer' : 'Reflection')}${area('bible.sd.prayer', trad()[5] ? 'A short prayer in response' : 'A short reflection or intention', 2)}
      <div class="row" style="justify-content:space-between;margin-top:12px;flex-wrap:wrap;gap:8px">${ed ? '<button class="btn ghost small" data-r="sermcancel">Cancel</button>' : '<span></span>'}<button class="btn primary" data-r="sermsave">${ed ? 'Save changes' : 'Save notes'}</button></div>
      ${ser.length ? `<h3 class="h3" style="margin-top:20px">My notes (${ser.length})</h3>${ser.map((x, i) => [x, i]).reverse().map(([x, i]) => `<details class="card fold sermon"><summary><span><b>${esc(x.title || x.ref || 'Notes')}</b><small class="sub" style="display:block">${fmtDate(x.d, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}${x.who ? ' · ' + esc(x.who) : ''}${x.ref && x.title ? ' · ' + esc(x.ref) : ''}</small></span></summary>
        ${x.notes ? `<p style="white-space:pre-wrap;margin:0 0 8px">${esc(x.notes)}</p>` : ''}${kv('Key takeaway', x.take)}${kv('This week I will', x.apply)}${kv(trad()[5] ? 'Prayer' : 'Reflection', x.prayer)}
        <div class="row" style="justify-content:space-between;margin-top:10px"><button class="linkish" data-r="del" data-path="bible.sermons" data-i="${i}">Delete</button><button class="btn small" data-r="sermedit" data-i="${i}">Edit</button></div></details>`).join('')}` : ''}`); })()}</div>`;
    },
  };

  /* ---------- Personal development ---------- */
  const GROWTH = {
    render() {
      const ls = getP('growth.learn') || [], cnt = (s) => ls.filter((x) => (x.s || 'Want') === s).length;
      const old = (getP('growth.areas') || '').trim(), areas = getP('growth.areaList') || (old ? [old] : []);
      const goals = getP('growth.goals') || [];
      const dayOf = (start) => Math.min(90, Math.max(1, Math.floor((TODAY - fromKey(start)) / 864e5) + 1));
      const goalCard = (g, i) => { const done = (g.ms || []).filter((m) => m.t && m.done).length, tot = (g.ms || []).filter((m) => m.t).length;
        return `<div class="bbook"><div class="card-head" style="margin:0 0 4px"><b style="font-size:16px">${esc(g.goal)}</b><button class="x" data-r="del" data-path="growth.goals" data-i="${i}" aria-label="Delete this goal">×</button></div>
        <p class="goal-meta" style="margin:0 0 8px">Started ${fmtDate(g.start, { month: 'short', day: 'numeric' })} · day ${dayOf(g.start)} of 90${tot ? ` · ${done} of ${tot} milestones` : ''}</p>
        <div class="bar" style="height:8px;margin:0 0 10px"><span style="width:${(dayOf(g.start) / 90) * 100}%;background:${P.intellectual.color}"></span></div>
        ${(g.ms || []).map((m, j) => (m.t ? `<div style="margin-top:6px">${chk(`growth.goals.${i}.ms.${j}.done`, `<span class="sub">${['Day 30', 'Day 60', 'Day 90'][j]}:</span> ${esc(m.t)}`, true)}</div>` : '')).join('')}
        ${kv('Why it matters', g.why)}${kv('Each week', g.weekly)}
        ${goalBtn({ pillar: 'intellectual', title: g.goal.slice(0, 200), type: 'target', count: 1, per: 'day', target: 1, unit: 'done', months: 3, why: g.why || '' }, 'Add to my WellWheel goals')}</div>`; };
      return `<div class="stack">
    <section class="card"><p style="margin:0">Growth happens in small, steady steps. Know your strengths, pick one area to grow, and give it 90 focused days.</p></section>
    ${card('My strengths', `<p class="sub" style="margin-top:0">Choose the ones that sound like you. Ask a friend if you’re not sure.</p>${pickOwn('growth.str', STRENGTHS, 'growth.ownStr', 'Add your own strength')}`)}
    ${card('Areas I want to grow in', `<form class="row" data-r-form="garea"><input type="text" id="ga-new" placeholder="e.g. Discipline, speaking up, managing my time" aria-label="An area I want to grow in" maxlength="120"><button class="btn primary" type="submit">Add</button></form>
      ${areas.length ? `<div class="chips" style="margin-top:12px">${areas.map((t, i) => `<span class="chip-own"><span class="chip static">${esc(t)}</span><button type="button" class="chip-x" data-r="garm" data-i="${i}" aria-label="Remove ${esc(t)}">×</button></span>`).join('')}</div>` : '<p class="empty" style="margin-bottom:0">Add the areas you want to work on. They’ll stay here.</p>'}`)}
    ${goals.length ? card('My growth goals', goals.map(goalCard).join('')) : ''}
    ${card(goals.length ? 'Add another 90-day goal' : 'My 90-day growth goal', `${lbl('In 90 days, I want to…', 1)}${inp('growth.gd.goal', { ph: 'e.g. Finish an online Excel course' })}
      ${lbl('Why it matters to me')}${area('growth.gd.why', '', 2)}
      ${lbl('Milestones')}${[0, 1, 2].map((i) => `<div style="margin-bottom:8px">${inp(`growth.gd.ms.${i}`, { ph: ['By day 30…', 'By day 60…', 'By day 90…'][i] })}</div>`).join('')}
      ${lbl('What I’ll do each week')}${area('growth.gd.weekly', 'e.g. Two 30-minute lessons on Tuesday and Saturday mornings', 2)}
      <button class="btn primary wide" style="margin-top:14px" data-r="gsave">Save this goal</button>`)}
    ${card('My learning list', `<div class="sumgrid" style="margin-bottom:12px"><div><div class="k">Want to</div><div class="v">${cnt('Want')}</div></div><div><div class="k">Doing</div><div class="v">${cnt('Doing')}</div></div><div><div class="k">Done</div><div class="v" style="color:var(--good)">${cnt('Done')}</div></div></div>
      <form class="grocadd" data-r-form="learn"><input type="text" id="ln-new" placeholder="A book, course, podcast, or skill" aria-label="Something to learn"><select id="ln-type" aria-label="Type">${LEARN_TYPES.map((t) => `<option>${t}</option>`).join('')}</select><button class="btn primary" type="submit">Add</button></form>
      ${ls.map((x, i) => `<div class="book"><div><b>${esc(x.t)}</b><div class="sub">${esc(x.type || '')}</div></div><div class="seg3">${['Want', 'Doing', 'Done'].map((o) => `<button data-r="lstat" data-i="${i}" data-v="${o}" aria-pressed="${(x.s || 'Want') === o}">${o}</button>`).join('')}<button class="x" data-r="del" data-path="growth.learn" data-i="${i}" aria-label="Remove">×</button></div></div>`).join('')}`)}
    ${card('Weekly reflection', `${lbl('My wins this week', 1)}${area('growth.draft.wins', '', 2)}${lbl('What I learned')}${area('growth.draft.learned', '', 2)}${lbl('What got in the way')}${area('growth.draft.hard', '', 2)}${lbl('My focus for next week')}${inp('growth.draft.next', { ph: '' })}${saveBtn('growth', 'Save reflection')}`)}
    ${card('Past reflections', entriesList('growth', (e) => `${kv('Wins', e.wins)}${kv('Learned', e.learned)}${kv('Next focus', e.next)}`, 'Your reflections will show up here.'))}</div>`;
    },
  };

  /* ---------- Home reset ---------- */
  const HOME = {
    render() {
      const roomDone = (r) => ROOMS[r][1].filter((_, i) => getP(`home.rooms.${r}.${i}`)).length;
      const tot = ROOMS.reduce((a, r) => a + r[1].length, 0), dn = ROOMS.reduce((a, _, r) => a + roomDone(r), 0);
      const daily = getP(`home.daily.${T}`) || {}, dd = DAILY_RESET.filter((_, i) => daily[i]).length;
      const wk = Array.from({ length: 7 }, (_, i) => { const d = new Date(TODAY); d.setDate(d.getDate() - i); return key(d); }).filter((k) => Object.values(getP(`home.daily.${k}`) || {}).some(Boolean)).length;
      return `<div class="stack">
    ${sum([['Home reset', `${dn} / ${tot}`], ['Today’s reset', `${dd} / ${DAILY_RESET.length}`], ['Reset days this week', wk]])}
    ${card('Today’s 10-minute reset', `<p class="sub" style="margin-top:0">A quick daily reset keeps the mess from piling up. This list starts fresh every day.</p><div class="stack" style="gap:6px">${DAILY_RESET.map((x, i) => chk(`home.daily.${T}.${i}`, x, true)).join('')}</div>
      ${goalBtn({ pillar: 'environmental', title: 'Do my 10-minute home reset', type: 'habit', count: 1, per: 'day', unit: 'resets', months: 2 }, 'Add as a daily goal')}`)}
    <section><div class="sec-l" style="margin:4px 0 8px">Room by room</div><div class="stack">${ROOMS.map(([name, tasks], r) => { const d = roomDone(r); return `<details class="card fold" data-fold="home.open.${r}" ${getP('home.open.' + r) ? 'open' : ''}><summary><b>${esc(name)}</b><span class="sub" ${d === tasks.length ? 'style="color:var(--good);font-weight:600"' : ''}>${d === tasks.length ? '✓ Done' : `${d} / ${tasks.length}`}</span></summary>
      <div class="stack" style="gap:6px">${tasks.map((t, i) => chk(`home.rooms.${r}.${i}`, esc(t), true)).join('')}</div>${d ? `<button class="btn small ghost" style="margin-top:10px" data-r="homeclr" data-v="${r}">Start this room over</button>` : ''}</details>`; }).join('')}</div></section>
    ${card('Declutter tally', `<p class="sub" style="margin-top:0">Going through a closet or drawer? Count as you sort.</p><div class="sumgrid">${TALLY.map((t) => `<div style="text-align:center"><div class="k">${t}</div><div class="v">${num(getP('home.tally.' + t))}</div><div class="counter" style="justify-content:center;margin-top:6px"><button class="round" data-r="tally" data-k="${t}" data-v="-1" aria-label="${t} minus one">−</button><button class="round plus" data-r="tally" data-k="${t}" data-v="1" aria-label="${t} plus one">+</button></div></div>`).join('')}</div>
      <button class="btn small ghost" style="margin-top:12px" data-r="tallyclr">Reset the counts</button>`)}
    ${card('My home', `${lbl('My home feels best when…', 1)}${area('home.best', 'e.g. The counters are clear and there’s a candle going', 2)}${lbl('One area I keep putting off')}${inp('home.putoff', { ph: 'e.g. The garage' })}${lbl('My weekly reset day')}${pick('home.day', DAYS)}`)}</div>`;
    },
  };

  /* ---------- Environment in balance ---------- */
  const ENV = {
    render() {
      const wk = weekStartKey(), done = (a) => a.acts.filter((_, i) => getP(`env.wk.${wk}.${a.id}.${i}`)).length;
      const rows = ENV_AREAS.map((a) => ({ a, n: done(a) }));
      const low = rows.slice().sort((x, y) => x.n - y.n)[0], hi = Math.max(...rows.map((r) => r.n));
      const es = getP('env.entries') || [];
      return `<div class="stack">
    <section class="card"><p style="margin:0">Environmental wellness is about balance between three things: a home that feels peaceful, time with nature, and caring for the world around you. You don’t need to do it all. Aim for a little of each.</p></section>
    ${card('This week’s balance', `<div class="hbars envbars">${rows.map(({ a, n }) => `<div class="hb"><span class="hb-l">${a.short}</span><span class="hb-t"><span style="width:${Math.max(n ? 4 : 0, (n / a.acts.length) * 100)}%;background:${a.color}"></span></span><span class="hb-v">${n} of ${a.acts.length}</span></div>`).join('')}</div>
      <p class="hint" style="margin-bottom:0">${hi === 0 ? 'Check off things below as you do them this week. The list starts fresh every Sunday.' : low.n === hi ? 'Nicely balanced this week. Keep it up!' : `<b>${low.a.name}</b> could use a little attention this week. Try one small thing below.`}</p>`)}
    ${ENV_AREAS.map((a) => `<section class="card"><div class="envsec" style="--c:${a.color}"><h2>${a.name}</h2><p class="sub" style="margin:6px 0 0">${a.intro}</p>
      <label class="lbl" style="margin-top:16px">This week I…</label><div class="stack" style="gap:8px">${a.acts.map((t, i) => chk(`env.wk.${wk}.${a.id}.${i}`, esc(t), true)).join('')}</div>
      <label class="lbl" style="margin-top:16px">${a.own}</label>${inp(`env.own.${a.id}`, { ph: a.ownPh })}</div></section>`).join('')}
    ${card('Monthly check-in', `<p class="sub" style="margin-top:0">Once a month, rate how each area feels.</p>
      ${ENV_AREAS.map((a) => `<label class="lbl" style="margin-top:14px">${a.q}</label>${scale(`env.draft.${a.id}`, 0, 10, 'Not at all', 'Very')}`).join('')}
      <label class="lbl" style="margin-top:14px">What I want to change next month</label>${area('env.draft.note', '', 2)}
      ${saveBtn('env', 'Save check-in')}`)}
    ${es.length ? card('Past check-ins', entriesList('env', (e) => `<div class="sk-meta">${ENV_AREAS.map((a) => (e[a.id] !== undefined && e[a.id] !== '' ? `<span class="tag" style="color:${a.color}">${a.name}: ${esc(e[a.id])}/10</span>` : '')).join('')}</div>${kv('Next month', e.note)}`, '')) : ''}
    ${card('Make it a habit', `<p style="margin-top:0">Put a little balance on your Today page.</p><div class="row" style="flex-wrap:wrap;gap:8px">${goalBtn({ pillar: 'environmental', title: 'Spend time in nature', type: 'habit', count: 3, per: 'week', unit: 'times', months: 2 }, 'Nature 3 times a week')}${goalBtn({ pillar: 'environmental', title: 'One small eco habit a day', type: 'habit', count: 1, per: 'day', unit: 'times', months: 2 }, 'One eco habit a day')}</div>`)}</div>`;
    },
  };

  /* ---------- Recovery Tracker: cutting back or quitting something ---------- */
  const REC_KINDS = ['Alcohol', 'Smoking or vaping', 'Drugs', 'Self-harm', 'Gambling', 'Pornography', 'Other'];
  const REC_TRIG = ['Stress', 'Boredom', 'Loneliness', 'Anger', 'Sadness', 'Feeling ashamed', 'Tired', 'Hungry', 'An argument', 'Being around it', 'Celebrating', 'Pain', 'Can’t sleep'];
  const REC_DID = ['Waited it out', 'Called or texted someone', 'Went for a walk', 'Left the situation', 'Drank water', 'Ate something', 'Slow breathing', 'Prayer or meditation', 'Distracted myself', 'Journaled', 'Went to a meeting', 'Used a coping skill'];
  const REC_MILES = [[1, '1 day'], [7, '1 week'], [14, '2 weeks'], [30, '30 days'], [60, '60 days'], [90, '90 days'], [180, '6 months'], [365, '1 year']];
  const dayNum = (k) => Math.round((TODAY - fromKey(k)) / 86400000);
  const recName = (it) => (it.what === 'Other' ? (it.name || '').trim() || 'Other' : it.what);
  const recDays = (it) => Math.max(0, dayNum(it.since || it.start || T));
  const recBest = (it) => Math.max(recDays(it), ...(it.slips || []).map((s) => num(s.days)));
  const reachOut = '<p class="note" style="margin:10px 0 0"><b>You don’t have to do this alone.</b> Telling one person makes this easier: a friend, a sponsor, a counselor, or one of the lines below. If you’re in crisis or thinking about hurting yourself, call or text <b>988</b> any time.</p>' + hotlinesHTML(esc);
  const RECOVERY = {
    render() {
      const items = getP('recovery.items') || [], es = getP('recovery.entries') || [];
      const i = Math.min(ui.recI || 0, Math.max(0, items.length - 1)), it = items[i];
      const nd = getP('recovery.nd') || {};
      const addForm = `${lbl('What are you working on?', 1)}${pick('recovery.nd.what', REC_KINDS)}
        ${nd.what === 'Other' ? `<div style="margin-top:8px">${inp('recovery.nd.name', { ph: 'Name it in your own words' })}</div>` : ''}
        ${nd.what === 'Alcohol' ? `${lbl('My goal')}${pick('recovery.nd.mode', ['Cut back', 'Quit completely'])}` : ''}
        ${lbl('Start date')}<input type="date" data-b="recovery.nd.start" value="${esc(nd.start || T)}" aria-label="Start date">
        ${lbl('Why I’m doing this')}${area('recovery.nd.why', 'For my kids, my health, my peace…', 2)}
        <div class="row" style="gap:8px;margin-top:12px"><button class="btn primary" data-r="recstart">Start tracking</button>${items.length ? '<button class="btn" data-r="recadd">Cancel</button>' : ''}</div>`;
      let main = '';
      if (it) {
        const P0 = `recovery.items.${i}`, harm = it.what === 'Self-harm', cut = it.what === 'Alcohol' && it.mode === 'Cut back';
        if (cut) {
          const wk = Array.from({ length: 7 }, (_, d) => { const x = new Date(TODAY); x.setDate(x.getDate() - x.getDay() + d); return x; });
          const log = it.log || {}, today = num(log[T]), tot = wk.reduce((a, d) => a + num(log[key(d)]), 0), lim = num(it.limit);
          const dry = wk.filter((d) => d <= TODAY && !num(log[key(d)])).length;
          main = `<section class="card"><div class="card-head"><h2>${esc(recName(it))}</h2><span class="sub">Cutting back</span></div>
            <div class="sumgrid"><div><div class="k">Drinks this week</div><div class="v xl">${tot}${lim ? ` <span class="sub" style="font-size:15px">of ${lim}</span>` : ''}</div></div><div><div class="k">Days with no drinks this week</div><div class="v">${dry}</div></div></div>
            ${lim ? `<div class="bar" style="margin-top:10px"><span style="width:${Math.min(100, Math.round((tot / lim) * 100))}%;background:${tot > lim ? '#B4432F' : P.mental.color}"></span></div>` : ''}
            ${lim && tot > lim ? '<p class="note" style="margin:10px 0 0">You’re over your limit this week. That’s information, not failure. What made this week harder?</p>' : ''}
            <div class="recweek">${wk.map((d) => { const n = num(log[key(d)]), fut = d > TODAY; return `<div class="${key(d) === T ? 'today' : ''} ${fut ? 'fut' : ''}"><b>${fut ? '' : n}</b><span>${d.toLocaleDateString(undefined, { weekday: 'narrow' })}</span></div>`; }).join('')}</div>
            ${lbl('Drinks today')}<div class="counter" style="justify-content:flex-start"><button class="round" data-r="recdrink" data-v="-1" aria-label="One less">−</button><b class="big2" style="min-width:36px;text-align:center">${today}</b><button class="round plus" data-r="recdrink" data-v="1" aria-label="One more">+</button></div>
            <div class="grid2b" style="margin-top:12px"><label>My weekly limit (drinks)${inp(`${P0}.limit`, { type: 'number', ph: 'e.g. 7', rr: true })}</label></div>
            ${lbl('My goal')}${pick(`${P0}.mode`, ['Cut back', 'Quit completely'])}
            ${lbl('Why I’m doing this')}${area(`${P0}.why`, '', 2)}
            <button class="linkish" style="margin-top:12px" data-r="recrm">${ui.recRm ? 'Tap again to remove this tracker' : 'Remove this tracker'}</button></section>`;
        } else {
          const days = recDays(it), best = recBest(it), next = REC_MILES.find(([n]) => n > days), spend = num(it.spend);
          main = `<section class="card"><div class="card-head"><h2>${esc(recName(it))}</h2><span class="sub">Since ${fmtDate(it.since || it.start, { month: 'short', day: 'numeric', year: 'numeric' })}</span></div>
            <div class="recbig"><b>${days}</b><span>${days === 1 ? 'day' : 'days'}</span></div>
            <div class="sumgrid" style="margin-top:6px"><div><div class="k">Longest streak</div><div class="v">${best} ${best === 1 ? 'day' : 'days'}</div></div>${next ? `<div><div class="k">Next milestone</div><div class="v">${next[1]}</div></div>` : ''}${!harm && spend ? `<div><div class="k">Saved this streak</div><div class="v" style="color:var(--good)">$${Math.round((spend * days) / 7).toLocaleString()}</div></div>` : ''}</div>
            <div class="chips" style="margin-top:12px">${REC_MILES.map(([n, l]) => `<span class="chip rec-m ${days >= n ? 'on' : ''}">${days >= n ? '✓ ' : ''}${l}</span>`).join('')}</div>
            ${ui.recSlip ? `<div class="askrow" style="display:flex"><b>A slip isn’t the end.</b><p style="margin:0">${days > 0 ? `You made it ${days} ${days === 1 ? 'day' : 'days'}, and that still counts. ` : ''}You can start again today.</p>
              ${harm ? '<p class="note" style="margin:0">If you’re hurt and need medical care, please get it. If you’re thinking about ending your life, call or text <b>988</b> now. Reaching out to someone you trust is a strong next step.</p>' : '<p style="margin:0">Reaching out to someone you trust is a strong next step.</p>'}
              ${area('recovery.slipnote', 'What happened? What would help next time? (optional)', 2)}
              <div class="row" style="gap:8px"><button class="btn primary small" data-r="recslipok">Reset my count to today</button><button class="btn small" data-r="recslip">Never mind</button></div></div>`
              : `<div class="row" style="gap:12px;margin-top:14px;flex-wrap:wrap"><button class="btn small" data-r="recslip">I slipped</button></div>`}
            ${it.what === 'Alcohol' ? `${lbl('My goal')}${pick(`${P0}.mode`, ['Cut back', 'Quit completely'])}` : ''}
            ${harm ? '' : `<div class="grid2b" style="margin-top:12px"><label>What I used to spend each week<div class="money">${inp(`${P0}.spend`, { type: 'number', ph: '0', rr: true })}</div></label></div>`}
            ${lbl('Why I’m doing this')}${area(`${P0}.why`, '', 2)}
            ${(it.slips || []).length ? `<details class="gnotes" style="margin-top:10px"><summary>Earlier tries (${it.slips.length})</summary>${it.slips.slice().reverse().map((s) => `<div class="said"><span>${fmtDate(s.d, { month: 'short', day: 'numeric', year: 'numeric' })} · ${num(s.days)} ${num(s.days) === 1 ? 'day' : 'days'}</span>${s.note ? `<p>${esc(s.note)}</p>` : ''}</div>`).join('')}</details>` : ''}
            <button class="linkish" style="margin-top:12px" data-r="recrm">${ui.recRm ? 'Tap again to remove this tracker' : 'Remove this tracker'}</button></section>`;
        }
      }
      const passed = es.filter((e) => e.passed === 'Yes').length;
      return `<div class="stack">
    <section class="card"><p style="margin:0">Changing a habit that has a hold on you is hard, and it rarely goes in a straight line. Track your days, log urges when they hit, and keep a plan for the hard moments. Everything here is private to you.</p>
      <p class="note" style="margin:10px 0 0">This is a support tool, not treatment. Stopping heavy drinking or some drugs suddenly can be dangerous, so talk with a doctor before you quit.</p>${reachOut}</section>
    ${items.length ? `<div class="chips">${items.map((x, k) => `<button class="chip" data-r="recsel" data-v="${k}" aria-pressed="${k === i && !ui.recAdd}">${esc(recName(x))}</button>`).join('')}<button class="chip" data-r="recadd" aria-pressed="${!!ui.recAdd}">+ Add another</button></div>` : ''}
    ${!items.length || ui.recAdd ? card('Start a tracker', addForm) : main}
    ${items.length ? card('Log an urge', `<p class="sub" style="margin-top:0">Urges rise, peak, and pass, usually within 20 to 30 minutes. Writing it down helps you ride it out.</p>
      ${items.length > 1 ? `${lbl('Which one?', 1)}${pick('recovery.draft.about', items.map(recName))}` : ''}
      ${lbl('How strong is it?', items.length < 2)}${scale('recovery.draft.str', 0, 10, 'Barely there', 'Overwhelming')}
      ${lbl('What set it off?')}${pickOwn('recovery.draft.trig', REC_TRIG, 'recovery.own.trig', 'Something else? Add your own')}
      ${lbl('What I did instead')}${pickOwn('recovery.draft.did', REC_DID, 'recovery.own.did', 'Add your own')}
      ${lbl('Did the urge pass?')}${pick('recovery.draft.passed', ['Yes', 'Partly', 'Not yet'])}
      ${lbl('Notes')}${area('recovery.draft.note', 'Anything you want to remember about this moment', 2)}
      ${saveBtn('recovery', 'Save this urge')}
      <button class="btn small" style="margin-top:10px" data-r="opentool" data-v="coping">Open coping skills</button>`) : ''}
    ${es.length >= 2 ? card('My patterns', `${sum([['Urges logged', es.length], ['Urges that passed', passed, 'var(--good)']]).replace('<section class="card">', '<div>').replace('</section>', '</div>')}${top(es.map((e) => e.trig)).length ? `${lbl('What sets me off most')}${tags(top(es.map((e) => e.trig)))}` : ''}${top(es.map((e) => e.did)).length ? `${lbl('What helps me most')}${tags(top(es.map((e) => e.did)))}` : ''}`) : ''}
    ${card('My plan for hard moments', `${lbl('My warning signs', 1)}${area('recovery.plan.signs', 'e.g. I stop answering texts and start telling myself “just once”', 2)}
      ${lbl('Things that help')}${area('recovery.plan.helps', '', 2)}
      ${lbl('People I can reach out to')}${area('recovery.plan.people', 'Names and numbers', 2)}
      ${lbl('Places that feel safe')}${area('recovery.plan.safe', '', 2)}
      ${lbl('Reasons to keep going')}${area('recovery.plan.why', '', 2)}`)}
    ${items.length ? card('Past urges', entriesList('recovery', (e) => `<div class="sk-meta">${e.about ? `<span class="tag">${esc(e.about)}</span>` : ''}${e.str !== undefined && e.str !== '' ? `<span class="tag">Strength ${esc(e.str)}/10</span>` : ''}${e.passed ? `<span class="tag used">Passed: ${esc(e.passed)}</span>` : ''}</div>${tags(e.trig)}${tags(e.did)}${e.note ? `<p style="margin:6px 0 0">${esc(e.note)}</p>` : ''}`, 'Your logged urges will show up here.')) : ''}</div>`;
    },
  };

  /* ---------- Eating Disorder Recovery (never asks for calories, weight, or sizes) ---------- */
  const ED_MEALS = [['b', 'Breakfast'], ['s1', 'Morning snack'], ['l', 'Lunch'], ['s2', 'Afternoon snack'], ['d', 'Dinner'], ['s3', 'Evening snack']];
  const ED_URGES = ['Restrict or skip a meal', 'Binge', 'Purge', 'Over-exercise', 'Body checking', 'Hide or lie about food', 'Other'];
  const ED_FEEL = ['Anxious', 'Ashamed', 'Sad', 'Angry', 'Lonely', 'Numb', 'Overwhelmed', 'Out of control', 'Guilty', 'Tired'];
  const ED_DID = ['Ate anyway', 'Followed my meal plan', 'Called or texted someone', 'Ate with someone', 'Sat with the feeling', 'Used a coping skill', 'Distracted myself', 'Went for a gentle walk', 'Wrote it down', 'Prayer or meditation'];
  const EATING = {
    render() {
      const es = getP('eating.entries') || [], day = getP(`eating.days.${T}`) || {}, voice = getP('eating.voice') || [];
      const n = ED_MEALS.filter(([k]) => day[k]).length;
      const wk = Array.from({ length: 7 }, (_, d) => { const x = new Date(TODAY); x.setDate(x.getDate() - x.getDay() + d); return x; });
      const mains = (k) => { const dd = getP(`eating.days.${k}`) || {}; return ['b', 'l', 'd'].filter((m) => dd[m]).length; };
      const noAct = es.filter((e) => e.acted === 'No').length;
      return `<div class="stack">
    <section class="card"><p style="margin:0">Recovery from an eating disorder isn’t about willpower, and it isn’t a straight line. This page is a quiet place to keep track of regular eating, urges, and the thoughts you’re learning to answer back. It never asks for calories, weight, or sizes.</p>
      <p class="note" style="margin:10px 0 0">Eating disorders can be medically serious. If you feel faint, have chest pain, or can’t keep food or water down, get medical care right away. This page supports treatment; it doesn’t replace it.</p>
      <p class="note" style="margin:10px 0 0"><b>You don’t have to do this alone.</b> Talk to someone who understands: ANAD Helpline <a href="tel:18883757767">1-888-375-7767</a>, National Alliance for Eating Disorders <a href="tel:18666621235">1-866-662-1235</a>. If you’re in crisis, call or text <b>988</b> any time.</p>${hotlinesHTML(esc)}</section>
    ${card('Eating regularly today', `<p class="sub" style="margin-top:0">Regular meals and snacks are a foundation of recovery. If your treatment team gave you a meal plan, follow theirs.</p>
      <div class="stack" style="gap:6px">${ED_MEALS.map(([k, l]) => chk(`eating.days.${T}.${k}`, l, true)).join('')}</div>
      <p class="hint" style="margin-bottom:0">${n === 0 ? 'Check off each one as you eat it.' : n >= 5 ? 'You showed up for yourself today.' : 'Every meal you eat is a step.'}</p>
      <div class="recweek">${wk.map((d) => { const fut = d > TODAY, m = mains(key(d)); return `<div class="${key(d) === T ? 'today' : ''} ${fut ? 'fut' : ''}"><b>${fut ? '' : m >= 3 ? '✓' : m ? '·' : ''}</b><span>${d.toLocaleDateString(undefined, { weekday: 'narrow' })}</span></div>`; }).join('')}</div>
      <p class="hint" style="margin-bottom:0">A check mark means you had breakfast, lunch, and dinner that day.</p>`)}
    ${card('Log an urge', `<p class="sub" style="margin-top:0">Noticing an urge without acting on it is the skill. Log it whether or not you acted on it.</p>
      ${lbl('What was the urge?', 1)}${pick('eating.draft.urge', ED_URGES, true)}
      ${lbl('How strong was it?')}${scale('eating.draft.str', 0, 10, 'Barely there', 'Overwhelming')}
      ${lbl('What was I feeling?')}${pickOwn('eating.draft.feel', ED_FEEL, 'eating.own.feel', 'Something else? Add your own')}
      ${lbl('What was happening?')}${area('eating.draft.sit', 'Where was I, who was there, what had just happened?', 2)}
      ${lbl('What I did instead')}${pickOwn('eating.draft.did', ED_DID, 'eating.own.did', 'Add your own')}
      ${lbl('Did I act on the urge?')}${pick('eating.draft.acted', ['No', 'Partly', 'Yes'])}
      ${(getP('eating.draft.acted') || '') === 'Yes' || (getP('eating.draft.acted') || '') === 'Partly' ? '<p class="note" style="margin:8px 0 0">That doesn’t erase your progress. The next meal is a fresh start, and telling someone on your team helps.</p>' : ''}
      ${saveBtn('eating', 'Save this urge')}
      <button class="btn small" style="margin-top:10px" data-r="opentool" data-v="coping">Open coping skills</button>`)}
    ${es.length >= 2 ? card('My patterns', `${sum([['Urges logged', es.length], ['Urges I didn’t act on', noAct, 'var(--good)']]).replace('<section class="card">', '<div>').replace('</section>', '</div>')}${top(es.map((e) => e.feel)).length ? `${lbl('Feelings that show up most')}${tags(top(es.map((e) => e.feel)))}` : ''}${top(es.map((e) => e.did)).length ? `${lbl('What helps me most')}${tags(top(es.map((e) => e.did)))}` : ''}`) : ''}
    ${card('Answering the eating disorder voice', `<p class="sub" style="margin-top:0">Write down what the eating disorder tells you, then what you want to say back.</p>
      ${voice.map((v, k) => `<div class="debt"><div class="dtop"><b style="flex:1">${k + 1}</b><button class="x" data-r="del" data-path="eating.voice" data-i="${k}" aria-label="Remove">×</button></div>${lbl('What it says', 1)}${area(`eating.voice.${k}.says`, 'e.g. “You don’t deserve to eat today.”', 2)}${lbl('What I say back')}${area(`eating.voice.${k}.back`, 'e.g. “My body needs food every day, no matter what kind of day it was.”', 2)}</div>`).join('')}
      <button class="btn small" data-r="add" data-path="eating.voice">+ Add a thought</button>`)}
    ${card('My support plan', `${lbl('My treatment team', 1)}${area('eating.plan.team', 'Therapist, dietitian, doctor: names and numbers', 2)}
      ${lbl('People who can eat with me or check in')}${area('eating.plan.people', '', 2)}
      ${lbl('What helps after a meal')}${area('eating.plan.after', 'e.g. A show, a puzzle, sitting with someone, a short walk', 2)}
      ${lbl('My warning signs')}${area('eating.plan.signs', '', 2)}
      ${lbl('My reasons for recovery')}${area('eating.plan.why', '', 2)}`)}
    ${card('Past urges', entriesList('eating', (e) => `${tags(e.urge)}<div class="sk-meta">${e.str !== undefined && e.str !== '' ? `<span class="tag">Strength ${esc(e.str)}/10</span>` : ''}${e.acted ? `<span class="tag used">Acted on it: ${esc(e.acted)}</span>` : ''}</div>${tags(e.feel)}${tags(e.did)}${e.sit ? `<p style="margin:6px 0 0">${esc(e.sit)}</p>` : ''}`, 'Your logged urges will show up here.'))}</div>`;
    },
  };

  const tools = [
    { id: 'anxiety', pillar: 'mental', title: 'Anxiety Management Workbook', desc: 'Calm your body, sort your worries, and face fears step by step.', tool: ANXIETY },
    { id: 'dbt', pillar: 'mental', title: 'DBT Skills Workbook', desc: 'Diary card, the four DBT skill sets, and a DEAR MAN script builder.', tool: DBT },
    { id: 'recovery', pillar: 'mental', title: 'Recovery Tracker', desc: 'For cutting back or quitting: count your days, log urges, and keep a plan for hard moments.', tool: RECOVERY },
    { id: 'eating', pillar: 'mental', title: 'Eating Disorder Recovery', desc: 'Regular eating, urges, and answering back, with no calories or weight.', tool: EATING },
    { id: 'rainbow', pillar: 'physical', title: 'Rainbow Plate', desc: 'Eat the rainbow: fruits and vegetables sorted by color, and a plate that fills in as you go.', tool: RAINBOW_TOOL },
    { id: 'fitness', pillar: 'physical', title: 'Fitness Planner', desc: 'Plan your week, log workouts, and track minutes and personal bests.', tool: FITNESS },
    { id: 'datenight', pillar: 'relationships', title: 'Date Night Planner', desc: 'Idea bank, a “surprise me” button, a date list, budget, and memories.', tool: DATENIGHT },
    { id: 'sermons', pillar: 'spiritual', title: 'Sermon, Talk & Study Notes', desc: 'Notes from a sermon, khutbah, dharma talk, class, or podcast, with your takeaways.', tool: SERMONS },
    { id: 'bible', pillar: 'spiritual', title: 'Scripture & Sacred Texts', desc: 'Read the Bible, Torah, Quran, Bhagavad Gita, Dhammapada, Guru Granth Sahib and more, with study notes and passages to remember.', tool: BIBLE },
    { id: 'growth', pillar: 'intellectual', title: 'Personal Development Workbook', desc: 'Your strengths, a 90-day growth goal, a learning list, and weekly reflection.', tool: GROWTH },
    { id: 'env', pillar: 'environmental', title: 'Environment in Balance', desc: 'A peaceful home, time with nature, and caring for the world, with a weekly balance check.', tool: ENV },
    { id: 'home', pillar: 'environmental', title: 'Home Reset Checklist', desc: 'A daily 10-minute reset, room-by-room checklists, and a declutter tally.', tool: HOME },
  ];

  const click = (a, b) => {
    if (a === 'mgoal') {
      const g = JSON.parse(b.dataset.g); const months = g.months || 3; delete g.months;
      api.addGoal({ why: '', sure: 7, ...g, id: uid(), deadline: key(addMonths(TODAY, months)) }, 0); toast('Added to your goals'); return true;
    }
    if (a === 'recsel') { ui.recI = +b.dataset.v; ui.recAdd = false; ui.recSlip = false; ui.recRm = false; rerenderKeep(); return true; }
    if (a === 'recadd') { ui.recAdd = !ui.recAdd; rerenderKeep(); return true; }
    if (a === 'recstart') { const d = getP('recovery.nd') || {}; if (!d.what) { toast('Choose what you’re working on first'); return true; } if (d.what === 'Other' && !(d.name || '').trim()) { toast('Give it a name first'); return true; }
      const l = getP('recovery.items') || []; l.push({ what: d.what, name: (d.name || '').trim(), mode: d.what === 'Alcohol' ? d.mode || 'Quit completely' : '', start: d.start || T, since: d.start || T, why: (d.why || '').trim(), slips: [] });
      setP('recovery.items', l); setP('recovery.nd', {}); ui.recI = l.length - 1; ui.recAdd = false; save(); rerenderKeep(); toast('Tracker started. One day at a time.'); return true; }
    if (a === 'recslip') { ui.recSlip = !ui.recSlip; rerenderKeep(); return true; }
    if (a === 'recslipok') { const l = getP('recovery.items') || [], it = l[ui.recI || 0]; if (!it) return true; it.slips = [...(it.slips || []), { d: T, days: recDays(it), note: (getP('recovery.slipnote') || '').trim() }]; it.since = T; setP('recovery.items', l); setP('recovery.slipnote', ''); ui.recSlip = false; save(); rerenderKeep(); toast('Count reset. Today is day one again, and that’s okay.'); return true; }
    if (a === 'recrm') { if (!ui.recRm) { ui.recRm = true; rerenderKeep(); return true; } const l = getP('recovery.items') || []; l.splice(ui.recI || 0, 1); setP('recovery.items', l); ui.recI = 0; ui.recRm = false; save(); rerenderKeep(); return true; }
    if (a === 'recdrink') { const l = getP('recovery.items') || [], it = l[ui.recI || 0]; if (!it) return true; it.log = { ...(it.log || {}) }; it.log[T] = Math.max(0, num(it.log[T]) + +b.dataset.v); setP('recovery.items', l); save(); rerenderKeep(); return true; }
    if (a === 'ownrm') { setP(b.dataset.path, (getP(b.dataset.path) || []).filter((x) => x !== b.dataset.v)); save(); rerenderKeep(); return true; }
    if (a === 'garm') { const old = (getP('growth.areas') || '').trim(); const l = getP('growth.areaList') || (old ? [old] : []); l.splice(+b.dataset.i, 1); setP('growth.areaList', l); save(); rerenderKeep(); return true; }
    if (a === 'gsave') { const d = getP('growth.gd') || {}; const goal = (d.goal || '').trim(); if (!goal) { toast('Write your 90-day goal first'); return true; } const l = getP('growth.goals') || []; l.push({ goal, why: (d.why || '').trim(), weekly: (d.weekly || '').trim(), start: T, ms: [0, 1, 2].map((i) => ({ t: ((d.ms || {})[i] || '').trim(), done: false })) }); setP('growth.goals', l); setP('growth.gd', {}); save(); rerenderKeep(); toast('Goal saved'); return true; }
    if (a === 'dbtmod') { ui.dbtMod = b.dataset.v; ui.dbtSkill = ''; rerenderKeep(); return true; }
    if (a === 'dbtskill') { ui.dbtSkill = b.dataset.v; rerenderKeep(); return true; }
    if (a === 'dbtsave') { const id = b.dataset.v, d = getP(`dbt.pd.${id}`) || {}; const filled = Object.values(d).some((v) => (Array.isArray(v) ? v.length : v === true || String(v || '').trim())); if (!filled) { toast('Fill in at least one part first'); return true; } const l = getP('dbt.practice') || []; l.push({ skill: id, date: T, a: d }); setP('dbt.practice', l); setP(`dbt.pd.${id}`, {}); save(); rerenderKeep(); toast('Practice saved'); return true; }
    if (a === 'sermsave') { const d = { ...(getP('bible.sd') || {}) }; if (!['title', 'ref', 'notes', 'take', 'apply', 'prayer'].some((k) => String(d[k] || '').trim())) { toast('Write something first'); return true; } d.d = d.d || T; const l = getP('bible.sermons') || []; if (ui.sermEdit != null) l[ui.sermEdit] = d; else l.push(d); setP('bible.sermons', l); setP('bible.sd', {}); const was = ui.sermEdit != null; ui.sermEdit = null; save(); rerenderKeep(); toast(was ? 'Notes updated' : 'Notes saved'); return true; }
    if (a === 'sermedit') { ui.sermEdit = +b.dataset.i; setP('bible.sd', { ...(getP('bible.sermons') || [])[ui.sermEdit] }); save(); rerenderKeep(); document.querySelector('[data-b="bible.sd.title"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return true; }
    if (a === 'sermcancel') { ui.sermEdit = null; setP('bible.sd', {}); save(); rerenderKeep(); return true; }
    if (a === 'dncat') { ui.dnCat = b.dataset.v; rerenderKeep(); return true; }
    if (a === 'dnrand') { const all = Object.values(DATE_IDEAS).flat(); let t; do { t = all[Math.floor(Math.random() * all.length)]; } while (t === ui.dnIdea); ui.dnIdea = t; rerenderKeep(); return true; }
    if (a === 'dnadd') { const l = getP('datenight.list') || []; const t = b.dataset.v; const i = l.findIndex((x) => x.t === t && !x.done); if (i >= 0) { l.splice(i, 1); toast('Removed from your list'); } else { l.push({ t }); toast('Added to your list'); } if (ui.dnIdea === t) ui.dnIdea = ''; setP('datenight.list', l); save(); rerenderKeep(); return true; }
    if (a === 'rbfood') { const day = ui.rbDay || T, p = `rainbow.days.${day}`, l = [...(getP(p) || [])], v = b.dataset.v, i = l.indexOf(v); i < 0 ? l.push(v) : l.splice(i, 1); setP(p, l); save(); rerenderKeep(); return true; }
    if (a === 'rbday') { ui.rbDay = b.dataset.v === T ? null : b.dataset.v; rerenderKeep(); return true; }
    if (a === 'badd') { const r = bibleReading(); if (!r.includes(b.dataset.v)) r.push(b.dataset.v); setP('bible.reading', r); save(); rerenderKeep(); return true; }
    if (a === 'bownx') { ui.bOwn = false; rerenderKeep(); return true; }
    if (a === 'bch') { const p = `bible.read.${b.dataset.p}`; const r = [...(getP(p) || [])]; const c = +b.dataset.v, i = r.indexOf(c); i < 0 ? r.push(c) : r.splice(i, 1); setP(p, r); save(); rerenderKeep(); return true; }
    if (a === 'brm') { setP('bible.reading', bibleReading().filter((x) => x !== b.dataset.v)); save(); rerenderKeep(); toast('Removed. Your progress is kept if you add it back.'); return true; }
    if (a === 'bmem') { const v = getP('bible.verses'); const x = v[+b.dataset.i]; x.m = !x.m; setP('bible.verses', v); save(); rerenderKeep(); if (x.m) toast('Memorized!'); return true; }
    if (a === 'lstat') { setP(`growth.learn.${b.dataset.i}.s`, b.dataset.v); save(); rerenderKeep(); return true; }
    if (a === 'homeclr') { setP(`home.rooms.${b.dataset.v}`, {}); save(); rerenderKeep(); return true; }
    if (a === 'tally') { const p = 'home.tally.' + b.dataset.k; setP(p, Math.max(0, num(getP(p)) + +b.dataset.v)); save(); rerenderKeep(); return true; }
    if (a === 'tallyclr') { setP('home.tally', {}); save(); rerenderKeep(); return true; }
    return false;
  };
  const submit = (form, root, f) => {
    if (form === 'addown') { const el = f.querySelector('input'), t = el.value.trim(); if (!t) return true; const own = getP(f.dataset.list) || []; if (!own.some((x) => x.toLowerCase() === t.toLowerCase())) own.push(t); setP(f.dataset.list, own); const sel = getP(f.dataset.sel) || []; if (!sel.includes(t)) sel.push(t); setP(f.dataset.sel, sel); save(); rerenderKeep(); toast('Added. It’ll be here next time too.'); return true; }
    const val = (id) => { const el = root.querySelector('#' + id); return el ? el.value.trim() : ''; };
    const push = (path, item) => { const l = getP(path) || []; l.push(item); setP(path, l); save(); rerenderKeep(); };
    if (form === 'garea') { const t = val('ga-new'); if (t) { const old = (getP('growth.areas') || '').trim(); const l = getP('growth.areaList') || (old ? [old] : []); l.push(t); setP('growth.areaList', l); save(); rerenderKeep(); root.querySelector('#ga-new')?.focus(); } return true; }
    if (form === 'worry') { const t = val('wr-new'); if (t) push('anxiety.worries', { t, d: T }); root.querySelector('#wr-new')?.focus(); return true; }
    if (form === 'dn') { const t = val('dn-new'); if (t) push('datenight.list', { t }); return true; }
    if (form === 'rbown') { const el = f.querySelector('input'), v = el.value.trim().replace(/\s+/g, ' '); if (!v) return true; const c = f.dataset.c, own = { ...(getP('rainbow.own') || {}) }; const all = RAINBOW.flatMap((x) => [...x.foods, ...(own[x.id] || [])]);
      if (!all.some((x) => x.toLowerCase() === v.toLowerCase())) own[c] = [...(own[c] || []), v]; setP('rainbow.own', own); const day = ui.rbDay || T, p = `rainbow.days.${day}`, l = [...(getP(p) || [])], pick = all.find((x) => x.toLowerCase() === v.toLowerCase()) || v; if (!l.includes(pick)) l.push(pick); setP(p, l); save(); rerenderKeep(); return true; }
    if (form === 'bown') { const name = val('bo-name'), n = Math.round(num(val('bo-n'))); if (!name || !(n >= 1)) { toast('Add a name and how many parts it has'); return true; } const id = 'own-' + uid(); setP('bible.custom', [...ownTexts(), { id, name, n: Math.min(n, 2000) }]); const r = bibleReading(); r.push(id); setP('bible.reading', r); ui.bOwn = false; save(); rerenderKeep(); return true; }
    if (form === 'bverse') { const r = val('bv-ref'), t = val('bv-txt'); if (r || t) push('bible.verses', { r: r || 'Verse', t }); return true; }
    if (form === 'learn') { const t = val('ln-new'); if (t) push('growth.learn', { t, type: val('ln-type'), s: 'Want' }); root.querySelector('#ln-new')?.focus(); return true; }
    return false;
  };
  const change = (el) => {
    if (el.hasAttribute('data-bible-add') && el.value === '__own') { ui.bOwn = true; rerenderKeep(); setTimeout(() => document.getElementById('bo-name')?.focus(), 50); return true; }
    if (el.hasAttribute('data-bible-add') && el.value) { const r = bibleReading(); if (!r.includes(el.value)) r.push(el.value); setP('bible.reading', r); save(); rerenderKeep(); return true; }
    return false;
  };
  const outs = { dbt: DBT.outs };
  return { tools, click, submit, change, outs };
}
