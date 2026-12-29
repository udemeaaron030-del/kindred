// KINDRED: question pool + picker. Each line is "question | option | option | option | option".
// Keep options under 36 characters and independent of order (they get shuffled per pair).
const parse = (type, text) => text.trim().split('\n').map((line) => {
  const [q, ...o] = line.split('|').map((s) => s.trim());
  return { type, q, o };
});

const POOL = {
  Deep: parse('Deep', `
It's 2am and you can't sleep. What's on your mind? | The future | Someone from my past | An idea I need to build | Nothing. I'm at peace
What do people usually get wrong about you? | They think I'm cold | They think I'm loud | They think I have it all together | Honestly, nothing
What are you most scared of? | Being ordinary | Being alone | Wasting my time | Losing the people I love
When things fall apart, you… | Go quiet and fix it alone | Call my people | Pray or reflect | Pretend I'm fine
What would your younger self think of you now? | Proud | Confused | Relieved | A little disappointed
What's hardest for you to say? | I'm sorry | I need help | I love you | No
What do you miss most about being a kid? | No responsibilities | Old friends | Being easily amazed | Feeling safe
What keeps you going on bad days? | People who need me | My goals | Pure stubbornness | Knowing it will pass
How do you handle a broken heart? | Throw myself into work | Talk it out with friends | Disappear for a while | Act like it never happened
What do you hide best? | Sadness | Anger | Insecurity | How much I care
What makes you feel most alive? | Creating something | Deep conversations | Adventure | Winning
What would you undo if you could? | Something I said | Something I never said | Someone I let go | Nothing, it all made me
When do you feel most like yourself? | Alone | With my closest friends | While I'm working | Somewhere far from home
What's your relationship with the past? | I visit too often | I learned and left | I'm still healing | I barely think about it
What do you want to hear more often? | I'm proud of you | I miss you | Thank you | Take a break
What makes you pull away from someone? | They get too close | They stop trying | They lie | I need space to think
How do you know you trust someone? | I can be silent with them | I tell them my secrets | I ask them for help | I stop overthinking
What are you still learning? | To let go | To be patient | To speak up | To rest
What do you overthink most? | Texts and tone | Big decisions | What people think of me | Old mistakes
If today were your last day, you'd… | Be with family | Call someone from my past | Go see the ocean | Live it like any other day
What's the loneliest feeling? | Being misunderstood | A crowded room | Good news, no one to tell | Missing who I used to be
What does crying do for you? | It helps, I feel lighter | I rarely let it happen | It makes me feel exposed | Movies get me, life doesn't
What do you chase without admitting it? | Approval | Love | Control | Excitement
Which truth took you longest to accept? | Not everyone stays | I can't fix people | I'm good enough | Life isn't fair
What do you do with anger? | Say it straight away | Swallow it | Burn it off with exercise | Wait until I'm calm
What's your quiet superpower? | Reading people | Staying calm | Bouncing back | Making people laugh
What would you want to be remembered for? | How I made people feel | What I built | How I loved | How bravely I lived
What changed you the most? | A loss | A person | A move | A failure
What feels like home? | A person | A place | A meal | A song
When someone compliments you, you… | Feel awkward | Glow all day | Don't quite believe it | Compliment them right back
What are you most protective of? | My peace | My family | My time | My heart
What are you hoping for right now? | A fresh start | Someone who gets me | A big break | Some quiet
Do you believe in soulmates? | Yes, one person | Yes, several in a lifetime | No, love is a choice | I want to believe
What's your biggest blind spot? | I give too many chances | I'm too hard on myself | I assume the worst | I don't ask for help
How do you deal with silence? | I love it | I fill it | It makes me anxious | I put music on
What do you need after a hard day? | A hug | To be left alone | Food and a show | Someone to vent to
What scares you about love? | Losing myself | Being left | Choosing wrong | Being truly seen
Which would you rather know? | How my life ends | What people really think of me | What I was meant to do | None of it
What do your closest friends come to you for? | Honest advice | A good laugh | A listening ear | A plan
When you look at the stars, you feel… | Small, in a good way | Curious | Lonely | Calm
What's your default when life gets good? | Enjoy every second | Wait for it to go wrong | Aim higher | Share it with everyone
How do you say goodbye? | Quickly, no drama | With a long hug | I avoid it | With a joke
What part of you is hardest to love? | My moods | My walls | My stubbornness | My restlessness
What did your last heartbreak teach you? | To choose better | To love myself first | To communicate | I'm still figuring it out
What kind of pain do you remember most? | Betrayal | Rejection | Regret | Loss
If you could get one honest answer, you'd ask… | An ex | A parent | A lost friend | My future self
What makes you feel understood? | Being listened to | Not having to explain | Shared humor | Someone remembering details
How often do you feel like you're pretending? | Almost never | At work, mostly | Around new people | More than I'd like
What would you do if you couldn't fail? | Start a company | Tell someone how I feel | Move across the world | Make art full time
What's the bravest thing a person can do? | Start over | Forgive | Be vulnerable | Walk away
`),
  Values: parse('Values', `
Pick one, forever. | Broke and free | Rich and bored | Famous and watched | Unknown and happy
How do you show love? | Showing up | Saying it out loud | Doing things for them | Remembering small details
What matters most in a person? | Loyalty | Ambition | Kindness | Honesty, even when it hurts
Success to you looks like… | Freedom with my time | Taking care of family | Building something that lasts | Peace of mind
What's a dealbreaker? | Lying | Laziness | Rudeness to strangers | No sense of humor
You find a wallet full of cash. You… | Track down the owner | Hand it to the police | Return it, keep a small reward | Keep it, finders keepers
A friend is clearly wrong in an argument. You… | Tell them on the spot | Tell them later in private | Back them anyway | Stay out of it
What's money for? | Freedom | Security | Experiences | Helping people I love
You get a dream job far from everyone you love. | I'm gone tomorrow | Only if they can visit | Only for a year or two | I'm staying
What makes a relationship last? | Trust | Friendship | Attraction | Effort
How should couples handle money? | Share everything | Keep it separate | One shared pot, plus our own | Whoever earns more pays more
Which would hurt most from a friend? | A lie | Gossip about me | Forgetting me | Not defending me
How do you feel about second chances? | Everyone deserves one | Depends what they did | Rarely worth it | I give too many
What do you respect most? | Discipline | Courage | Humility | Generosity
Your ideal pace of life? | Fast and full | Slow and simple | Bursts, then rest | Different every week
What do you owe your family? | Everything | Love, not obedience | Only what they gave me | Nothing by default
Kids someday? | Definitely | Maybe, with the right person | No, thanks | Already there
What's worse? | Never trying | Trying and failing | Succeeding alone | Settling
How do you make big decisions? | Gut feeling | Lists and logic | Ask people I trust | Wait until it's obvious
What does loyalty mean to you? | Staying in hard times | Honesty to my face | Defending me when I'm absent | Keeping my secrets
You win a million dollars. First move? | Invest it | Take care of family | Quit and travel | Tell absolutely no one
Which rule do you live by? | Treat people well | Trust but verify | Life is short, do it | Mind your own business
What's the best use of a free year? | Travel the world | Build my own thing | Learn new skills | Rest and be with people
An ex wants to be friends. You say… | Sure, why not | Only after some time | Absolutely not | Depends how it ended
What matters most at work? | Good pay | Good people | Meaning | Flexibility
How much should partners tell each other? | Everything | Everything that affects us both | Some things stay private | Only if asked
When is a white lie okay? | To protect feelings | For a surprise party | Never | More often than people admit
What would you give up last? | My independence | My friendships | My ambition | My sense of humor
How do you argue? | Calmly, with facts | Loud, then over it | I go silent | I joke my way out
What does a good apology need? | Changed behavior | The actual words | An explanation | Time
Who comes first? | Partner | Family | Friends | Me
Fair or kind? | Fair, always | Kind, always | Fair at work, kind at home | Kind until pushed
What do you want most from a partner? | Peace | Passion | Growth | Partnership in everything
What would you do with a secret that hurts a friend? | Tell them right away | Wait for the right moment | Confront who's behind it | Keep it to myself
Best way to spend extra money? | A trip | Something that lasts | Savings | Spoiling someone
How important is a partner's ambition? | Essential | Nice to have | Kindness matters more | Too much is a red flag
Which life sounds best? | Cabin in the mountains | Apartment in a big city | House near family | Always on the move
Your partner's phone is unlocked. You… | Don't touch it | Change the wallpaper as a joke | Take a quick peek | Hand it back to them
What's the point of a tough year? | It builds you | It shows who's real | It redirects you | There isn't one, it just happens
How do you treat promises? | Sacred | I make very few | I try my best | Life happens, plans change
What do you want more of? | Time | Money | Love | Confidence
Being right or keeping the peace? | Being right | Keeping the peace | Depends who it is | I can do both
What does commitment mean? | Choosing them daily | A forever promise | Growing together | Never giving up
What's most attractive? | Confidence | Intelligence | Warmth | Mystery
How do you want to be loved? | Loudly | Quietly | Patiently | Playfully
A stranger is being treated badly. You… | Step in right away | Get help | Check on them afterwards | Freeze, then think about it all day
What should never be a joke? | Someone's looks | Someone's family | Someone's past | Everything can be funny
What's your take on fate? | Everything happens for a reason | I make my own luck | A bit of both | It's all random
How do you give? | Anonymously | With a personal touch | With my time, not money | When someone asks
The best kind of friendship is… | Daily contact | Months apart, nothing changes | Built on shared chaos | Brutally honest
`),
  Fun: parse('Fun', `
Pineapple on pizza? Defend yourself. | Yes, and I'm proud | Absolutely not | Only if someone else orders | I don't even like pizza
Perfect Friday night? | Out with the gang | Home, movie, food | Building till 3am | Somewhere new, no plan
Your phone is at 2%. Last app you open? | X | WhatsApp | Music | Maps, I'm lost
Pick a superpower. | Read minds | Teleport | Pause time | Never need sleep
Zombie apocalypse. Your role? | The leader | The one with snacks | The strategist | First to go
Pick a pet. | Dog | Cat | Something with scales | A plant counts, right?
Your karaoke move? | Power ballad, full drama | Rap every word | Duet or nothing | I hold the drinks
Aliens land. What do you do? | Offer them snacks | Film it | Hide | Ask for a ride
How do you take your coffee? | Black | Basically dessert | Iced, even in winter | Tea person, sorry
Your group chat role? | Meme supplier | Silent reader | The planner | Replies three days later
Pick a time machine stop. | Ancient Egypt | The 1920s | The 1990s | 200 years ahead
Worst chore? | Dishes | Laundry | Cleaning the bathroom | Taking out the trash
Midnight snack? | Cereal | Leftovers | Something sweet | I'm asleep by then
Your airport style? | Three hours early | Running to the gate | Lounge and relaxed | Asleep on my bag
Pick a movie night. | Horror | Comedy | Sci-fi | Something that makes me cry
How many alarms do you set? | One | At least five | None, I just wake up | One, then snooze it forever
Socks in bed? | Always | Never | Only in winter | One on, one off
Your dance floor energy? | First on, last off | Two songs, then snacks | Shy head nod | Only if my song plays
Pick an ice cream. | Chocolate | Vanilla, a classic | Mint chocolate chip | The weirdest one they have
What's your texting style? | Full sentences | Six messages in a row | Voice notes | Emojis only
You're a ghost. Who do you haunt? | My ex | My old boss | A fancy hotel | Friends, but nicely
Beach, mountains, city or forest? | Beach | Mountains | City | Forest
Your most useless talent? | Quoting movies | Naming any song in seconds | Falling asleep anywhere | Remembering random facts
How do you watch a series? | Whole season in a night | One episode a day | Read the ending first | Fall asleep in episode two
Pick a breakfast. | Pancakes | Eggs, any style | Just coffee | Last night's pizza
Which reality show would you survive? | Cooking contest | Desert island | Dating show | Talent show
Your browser right now? | 50 tabs open | Three tabs, very tidy | I lost track last year | All on my phone
Free plane ticket tonight. Where to? | Tokyo | Paris | Rio | Cape Town
Pick a fictional world to live in. | Hogwarts | Star Wars galaxy | Middle-earth | Pokémon world
The dress code is confusing. You go… | Overdressed | Casual and confident | Ask everyone first | Suddenly I'm busy
How spicy? | Make me cry | Medium, I'm sensible | Mild, please | I lie, then suffer
Best seat on a plane? | Window | Aisle | Whole row to myself | Next to a fun stranger
Pick a party trick. | Magic | A wild story | Imitations | Leaving without saying bye
You can only keep one. | Music | Movies | Games | Books
Your shower is for… | Concerts | Winning old arguments | Big ideas | Getting clean, fast
Pick a wedding job. | Dance floor starter | Speech giver | Cake inspector | Emotional wreck
How do you handle a spider? | Rescue it | Scream | It lives here now | Move house
What's in your bag? | Snacks | Everything, just in case | Phone and keys only | Old receipts
Pick a weather. | Sunny and hot | Cozy rain | First snow | Crisp autumn air
Your cooking level? | Chef energy | Three good recipes | Toast expert | Delivery apps know my name
You're famous for a day. Why? | A viral video | An invention | A movie role | A misunderstanding
Which food could you eat forever? | Pizza | Tacos | Sushi | Noodles
Board game night. You are… | Fiercely competitive | Making up the rules | Just here for snacks | Reading the manual
Pick a robot helper. | One that cooks | One that cleans | One that answers emails | One that hypes me up
Your road trip role? | Driver | DJ | Navigator | Asleep in the back
Early bird or night owl? | Early bird | Night owl | Whatever sleep allows | Permanently tired pigeon
A song you hate is stuck in your head. You… | Sing it to infect others | Play it until it's gone | Fight it with another song | Secretly enjoy it
Pick a mini adventure. | Skydiving | Scuba diving | Hot air balloon | A very long nap
What's your emoji? | 😂 | 💀 | ❤️ | 🙃
Someone eats your labeled food. You… | Start an investigation | Leave a passive note | Eat theirs | Let it go, but remember
`),
};
const TOTAL = Object.values(POOL).reduce((n, list) => n + list.length, 0);

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Five random questions for one pair: 2 + 2 + 1 across the categories, in random order, with
// shuffled options. Skips anything in `seen`, falling back to repeats if a category runs dry.
function pickQuestions(seen = new Set()) {
  const types = shuffle(Object.keys(POOL));
  const picked = types.flatMap((type, i) => {
    const mixed = shuffle(POOL[type]);
    const fresh = mixed.filter((x) => !seen.has(x.q));
    const stale = mixed.filter((x) => seen.has(x.q));
    return [...fresh, ...stale].slice(0, i < 2 ? 2 : 1);
  });
  return shuffle(picked).map(({ type, q, o }) => ({ type, q, o: shuffle(o) }));
}

module.exports = { POOL, TOTAL, pickQuestions };
