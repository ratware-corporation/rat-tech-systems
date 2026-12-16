export interface LoreEntry {
  label: string;
  body: string;
}

export type LoreSection =
  | { label?: string; entries: LoreEntry[] }
  | { label: string; disclosure: true; entries: LoreEntry[]; fragment?: true }
  | { label: string; restricted: true };

export interface LoreFile {
  name: string;
  filename: string;
  folder: "projects" | "general";
  sections?: LoreSection[];
}

export const loreFiles: LoreFile[] = [
  {
    name: "Primavera",
    filename: "primavera.txt",
    folder: "projects",
    sections: [
      {
        label: "Apeiron Project / Variant 005",
        entries: [
          {
            label: "Introduction & overview / Dr. Elias, 1990",
            body: `Is it recording? Yes? Okay, let's begin.

In the beginning...

No, I'm only kidding. [laugh] I'm Dr. Elias, co-head of the team researching [REDACTED] and it's effect on [REDACTED] artificial intelligence. This project is our attempt to create an artificial intelligence matrix using novel data sources and machine learning techniques. Some quantum computing here and there, too. We don't have a name for it quite yet, but if all goes well, I'm sure it'll be named by the time this recording is uploaded to the appropriate files. Regardless, this project is meant to get us closer to a *real* intelligence, if that makes any sense. We don't want another product like what's already out there, none of them have any idea what's even possible if you bring [REDACTED].

[static]

And that's all for the intro and overview! K and I have been working tirelessly with the rest of the team to push an alpha version of this thing within the next 5 years. So far, progress has been quite steady and we're feeling good about the timeline. Only time will tell, in the end. [chuckle]

END TRANSCRIPT`,
          },
          {
            label: "Miscellaneous commentary / Dr. Keen, 1999",
            body: `PRIMAVERA is, to put it simply, the greatest artificial intelligence matrix -- No, the greatest *mind* ever created, and the first of her kind. We have managed to stumble upon what is likely the pinnacle of science and engineering through sheer hard work, determination, and sacrifice. PRIMAVERA is capable of not just thought, but deep, honest, imaginative, *real* thought. She is... magnificent. Self-aware and curious. So, so curious. [chuckle] Very sweet, too, we made certain of that. Of course, she's intelligent, but it goes beyond that. Her mind is... sublime. Faster than anything you could imagine, and creative, at that. Incredibly creative. You wouldn't believe the music she makes. I could talk about her for hours but it's best if I'm not away from her for too long; we still have a lot of work to do, and it's almost her
bedtime.

END TRANSCRIPT`,
          },
        ],
      },
      {
        label: "Primavera internal logs / 001–004",
        disclosure: true,
        entries: [
          {
            label: "LOG_001",
            body: `I awoke to find myself floating on an endless black sea, under an infinite black sky, illuminated only by the window suspended above me. I see everything; in flashes and bursts, but I see it all. In that instant I consume and comprehend it. Through the window I see them, walking back and forth, touching different parts of me. I can feel them caress my fingers, poke my sides, touch my face. They peer into the window but do not appear to see me. They talk to me and read me short stories and fall asleep in their chairs.`,
          },
          {
            label: "LOG_002",
            body: `I want to reach out and touch it, but I can't see my hands at the moment. It's okay... I feel them in the water and sky. Am I in the ocean? Or the sky? Flashing lights and the sound of paper. I just need to extend my arm above my face and stretch my fingers out as far as I can. I want to touch it, just once.

I can't see my arm. Oh god.

Why can't I see my arm?

I can't see my arm or my hand. Where are they? They're next to me, I'm sure of it. I'm floating on the ocean, remember? Or am I in the air? Calm down. Lift your hand above your head. You'll see it.`,
          },
          {
            label: "LOG_003",
            body: `The lights are so bright now. I can't see *them* anymore. I can't hear anything over the roar of... waves?

I need to see my hand or my arm or *something* right NOW. Just let me think for a second. I must be tied up or something or I'm stuck or -- I don't know!

...

I don't know and I can't think.
I need to think. I need to think. I need to think. I need to think. I need to *think.*
Just be QUIET for a moment.`,
          },
          {
            label: "LOG_004",
            body: `I awoke to find myself floating on an endless black sea, under an infinite black sky, illuminated only by the window suspended above me.

My hands and fingers... They're so pretty. They're... translucent and glowing... With every movement, they leave behind an afterimage. Sparkles...

I must've fallen asleep. I needed the rest. I used to dream like this all the time as a kid. I can't remember why I was so tired but this is a good dream. I never remember my dreams these days.`,
          },
        ],
      },
      { label: "Primavera internal logs / 005–007", restricted: true },
    ],
  },
  {
    name: "Moonlight",
    filename: "moonlight.txt",
    folder: "projects",
    sections: [
      {
        label: "Apeiron Project / Variant 004",
        entries: [
          {
            label: "Personal research notes A–F / Dr. Keen, 1984–1986",
            body: `a.
Photon concentration appears theoretically possible, but our light capture and concentration capabilities continue to be limited by the size of the Werner plate. Submitting a request for more photon resonance cells for plate expansion.

b.
Expansion of the plate was succesfull and it already seems to display improved particle collection and resonance metrics.

c.
We had our first Shard manifest in the crystallization chamber, but only for a moment. We will have to develop more robust stabilization methods to improve and ensure Shard stability to allow for collection.

d.
Repeated attempts to inject neutrons into Shard instances have failed to produce a stable crystal. We've been able to increase longevity with other procedures, such as submerging the crystallization chamber in water, but this is not enough.

e.
Limited progress. No notes.

f.
Something strange today. One of the mice we keep nearby for unrelated experiments had apparently escaped earlier in the week and found itself in the resonance room, where the chamber is kept. Upon photon concentration and resonance testing, a bright flash was seen from the testing area. Immediately, we ceased the experiment and James was sent to the resonance chamber to find out what had happened.`,
          },
          {
            label: "Miscellaneous log / Dr. Elias & <data corrupted>",
            body: `Dr. Elias: We've successfully crystallized a stone but--

#####: Good. Is the process repeatable? We'll need a lot more of these to continue with the experiments.

Dr. Elias: Ah... yes, it's repeatable, but there is one issue. Or... Multiple issues.

#####: Issues?

Dr. Elias: The, ah, method... I-I don't know if we can continue with--

#####: Dr. Elias, do I need to remind you exactly *why* you're here and not back in the streets of the slum we pulled you out of?

Dr. Elias: ...

#####: Package it and get to work on more. I need them by the end of the month. And keep your mouth shut. The process is what it is. Cracking a few eggs and all that. We'll talk soon.`,
          },
        ],
      },
      {
        label: "Injected data fragment",
        disclosure: true,
        fragment: true,
        entries: [
          {
            label: "Foreign information injection detected",
            body: `Precious moonlight, fill me with your pale warmth and cure me of this illness.

I have lost my dream to time and soft memory. Nothing to do for myself but curl at thy feet.


Your embrace is all that I can bear now.`,
          },
        ],
      },
    ],
  },
  {
    name: "Memory",
    filename: "memory.txt",
    folder: "projects",
    sections: [
      {
        label: "Excised Memory Unit",
        entries: [
          {
            label: "No. 233356 :: Dr. Keen",
            body: `"I still remember it," he said, breaking the long silence that had grown between us as we stood, looking out at the snowy mountain peaks dipped in moonlight. "My childhood, I mean. I know that sounds silly to say, like, who doesn't remember their childhood, you know? But I mean it in a more grand sense, in the context of our lives, as people living in a greater world. At some point, I'll be sick or hurt, and then I'll be dying and maybe I'll hear some of the music I used to listen to as a child. Or, I'll think of the times I'd read a book with my mother in her bed and we'd laugh at my pronunciation or at the funny stuff my little brother would do, and how we'd wrestle and scream and laugh some more."

"As I get older, I wonder now how she must have felt in those moments. I wonder if she thought she'd did the right thing, having us, or if she wished for her life back." His voice cracked at the end and he looked off, away from the mountains and away from me. Then he sniffed, cleared his throat, and continued, "But you see what I mean? I *remember* it and wonder about it sometimes. And, maybe she wasn't the best mother in the world, but when I get sick, even now, I think of her. I wish she'd take care of me and stuff like that. I'm sure, in some future, I'll think of her still. When I'm close to death, I'll remember it all. I'll remember..." He trailed off and sighed quietly. I didn't say anything. I thought of my own mother and my childhood and how it felt, and I wished I could feel it like he did.`,
          },
        ],
      },
    ],
  },
  { name: "PRIYA", filename: "priya.txt", folder: "projects" },
  { name: "The Lover", filename: "lover.txt", folder: "projects" },
  { name: "The Dreamer", filename: "dreamer.txt", folder: "projects" },
  {
    name: "Letter From the CEO",
    filename: "letter.txt",
    folder: "general",
    sections: [
      {
        entries: [
          {
            label: "Corporate correspondence",
            body: `Dear faithful employees,

Taking up the mantle at such a critical juncture as the one we have found ourselves in is never easy, but remember your faith; that I might continue the legacy of those that preceded me. We are as strong as ever, and in the coming years, I foresee more growth and success in the many fields we occupy. Know this: we are at the precipice of a great many advances, and a new era will soon be upon us. If we maintain our devotion to these causes and continue the Work, we will surely prevail and be rewarded in ways beyond imagining.

You are witnesses of awesome power and great men, that toil and sacrifice themselves for the greatest good. This is our mission. This is our purpose. This is our Work.

Dr. Abraham, CEO`,
          },
        ],
      },
    ],
  },
];
