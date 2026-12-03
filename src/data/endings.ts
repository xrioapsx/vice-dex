// Endings and branching outcomes, written in our own words from the mission walkthrough
// notes (PowerPyx) and YouTube chapter lists. Each outcome links to the full mission guide.

export interface Outcome {
  name: string;
  tag?: 'good' | 'bad' | 'money' | 'neutral';
  /** How to get it (safe to read — no story spoilers) */
  how: string;
  /** What happens (spoiler, hidden until tapped) */
  result: string;
  reward?: string;
}

export interface EndingGroup {
  id: string;
  title: string;
  /** Short context, no spoilers */
  intro: string;
  tipId: string;
  when: string;
  outcomes: Outcome[];
  notes?: string[];
}

export const MAIN_ENDING: EndingGroup = {
  id: 'main',
  title: 'The story ending — The End of the Road',
  intro:
    'GTA VI has two main endings. Both come from one choice at the very end of the last mission, The End of the Road, when the car stops at Fleming Key. Nothing you did earlier locks you into one or the other, and neither one locks you out of anything: after the credits you go back to free roam before Protective Custody.',
  tipId: 'mission-the-end-of-the-road',
  when: 'Chapter 5 — the final choice of the game',
  outcomes: [
    {
      name: 'Swim for It',
      tag: 'good',
      how: 'Pick the “Swim for It” option at the final choice.',
      result:
        'Jason tricks Lucia into jumping off the bridge alone. She takes the plea deal and Jason goes to prison, so both of them live. Jason gives up his freedom so Lucia can go free, and the credits show Tommy back with Lucia.',
    },
    {
      name: 'No Surrender',
      tag: 'bad',
      how: 'Pick the “No Surrender” option at the final choice.',
      result:
        'Jason and Lucia drive at the police barricade and are shot dead in their car. The credits show Tommy playing alone, without his parents.',
    },
  ],
  notes: [
    'Want to see both? Make a manual save right before the final choice. Watch one ending, then reload that save and pick the other.',
    'One walkthrough (Perfect Score) calls one of them the “True Ending (Best Version)”, at 3:08:45 in its Chapter 5 video.',
  ],
};

/** Steps before the point of no return, in order. Shown as a mini checklist. */
export const ENDING_PREP: { text: string; tipId?: string }[] = [
  { text: 'Finish Chapter 4. Pay Abe’s Fee becomes available right after Party Hard.', tipId: 'mission-pay-abes-fee' },
  {
    text: 'Have the fee ready. The walkthrough says $75,000 on one page and $150,000 on two others, so plan for $150,000 to be safe. You pay it through the BuckMe app.',
    tipId: 'mission-unfinished-business',
  },
  {
    text: 'Move all your cash into Family Savings. Cash in your pocket is lost when the ending starts, but Family Savings are kept.',
  },
  {
    text: 'Ignore the law firm’s hint about $2 million in savings. You don’t need it: the walkthrough author got the ending with $500,000.',
  },
  {
    text: 'Side content can wait. After the credits you come back to free roam to finish missions and collectibles.',
  },
  {
    text: 'Protective Custody is the point of no return: once it starts, it runs straight into the last mission. You get a “Postpone” prompt at Abe’s door if you’re not ready.',
    tipId: 'mission-protective-custody',
  },
  {
    text: 'Leave plenty of time. Protective Custody plus The End of the Road take about an hour in the walkthrough video, so start them on a day with a longer session, not right before bed.',
    tipId: 'mission-the-end-of-the-road',
  },
];

export const SIDE_ENDINGS: EndingGroup[] = [
  {
    id: 'kirk',
    title: 'Kirk & Mr. Mangrove — 3 endings',
    intro: 'The last part of Kirk’s Skunk Ape questline ends with a choice of who to shoot, if anyone. Every option completes the quest and counts toward the Strangers & Freaks trophy.',
    tipId: 'mission-help-kirk-find-mr-mangrove',
    when: 'Help Kirk Find Mr. Mangrove (night only, Chapter 2 onward)',
    outcomes: [
      {
        name: 'Shoot Mr. Mangrove',
        tag: 'money',
        how: 'When you wake up, shoot Mr. Mangrove, then carry him to Kirk’s helicopter.',
        result: 'Kirk pays you, planning to sell Mr. Mangrove as a bigfoot. After take-off Mr. Mangrove wakes up and brings the helicopter down, and everyone on board dies.',
        reward: '$10,000 via BuckMe',
      },
      {
        name: 'Shoot Kirk',
        tag: 'neutral',
        how: 'When you wake up, shoot Kirk.',
        result: 'Mr. Mangrove carries Kirk’s body off into the swamp.',
        reward: 'No extra reward',
      },
      {
        name: 'Don’t shoot',
        tag: 'neutral',
        how: 'When you wake up, do nothing.',
        result: 'Mr. Mangrove rips Kirk’s head off and carries the body into the swamp.',
        reward: 'No extra reward',
      },
    ],
    notes: ['You get the unique Mister Mangrove Laird 350 tranquilizer rifle from this quest whichever ending you pick.'],
  },
  {
    id: 'kyle',
    title: 'Kyle McKittrick — 2 endings',
    intro: 'In Kyle’s last quest you find the police surrounding his farm. What you do there decides how it ends. Both endings count toward Strangers & Freaks.',
    tipId: 'mission-buddy-check-on-kyle',
    when: 'Buddy? (Check on Kyle)',
    outcomes: [
      {
        name: 'Let Kyle win',
        tag: 'neutral',
        how: 'Don’t talk to the police chief. Hide near the farm, out of sight, and wait. When it’s over, talk to Kyle.',
        result: 'Kyle has mutated from the chemicals. He breaks out and kills all the police, then you can hug him (it costs a little health) before he leaps away forever.',
        reward: 'None',
      },
      {
        name: 'Help the police',
        tag: 'money',
        how: 'Talk to the police and answer “Kyle’s Friend” → “I’m fine”. Follow the Mutandis agent, put on the hazmat suit, then kill Kyle quickly before he kills the cops.',
        result: 'You put down the mutated Kyle and the Mutandis agent pays you.',
        reward: '$5,000 via BuckMe',
      },
    ],
  },
];

/** Smaller choices inside missions that change the reward or what comes next. */
export const CHOICES: EndingGroup[] = [
  {
    id: 'felipe',
    title: 'Felipe — kill or spare',
    intro: 'Andrea wants Felipe dealt with for bailing on the Cartel Heist.',
    tipId: 'mission-bad-driver-find-felipe',
    when: 'Bad Driver! (Chapter 4, before Power Play)',
    outcomes: [
      { name: 'Kill Felipe', tag: 'money', how: 'Shoot him after questioning him.', result: 'Andrea pays you.', reward: '$20,000' },
      { name: 'Spare Felipe', tag: 'neutral', how: 'Choose to spare him in the dialogue.', result: 'Unlocks the optional mission Collect Felipe’s Gift, which gives you his vehicle.', reward: 'Felipe’s car' },
    ],
  },
  {
    id: 'halifax',
    title: 'Halifax — the statue deal',
    intro: 'A three-part antique-store quest. Your choices decide how much of it you get to play.',
    tipId: 'mission-dubious-provenance-visit-the-antique-store',
    when: 'Dubious Provenance (Chapter 3)',
    outcomes: [
      { name: 'Give Halifax the statue', tag: 'money', how: 'Accept his offer in Part 1. In Part 2, choose to trust him.', result: 'You get his watch as collateral, then Parts 2 and 3 unlock, ending with a chase and a storage container to loot.', reward: 'Crowex Octane “Bobby Ambrose” watch + about $2,500' },
      { name: 'Refuse', tag: 'bad', how: 'Decline in Part 1 and never call him back.', result: 'The call-back objective disappears at the end of Chapter 3, and you lose Parts 2 and 3 and their money.', reward: 'None' },
    ],
  },
  {
    id: 'shayna',
    title: 'Shayna — talk or shoot',
    intro: 'A timed Lucia-only side mission. The payout depends on how you handle Raph’s gang.',
    tipId: 'mission-this-is-a-free-call-from-pick-up-shayna',
    when: 'This is a Free Call From… (Chapter 4, timed)',
    outcomes: [
      { name: 'Talk the gang down', tag: 'neutral', how: 'Use the dialogue when the gang arrives.', result: 'They leave, and you get their drugs.', reward: 'About $1,200 in drugs' },
      { name: 'Shoot all 3 and split the bag', tag: 'money', how: 'Shoot the gang members, then split the bag with Shayna.', result: 'This is the biggest payout of the mission.', reward: 'Up to about $6,500 in total' },
    ],
  },
];
