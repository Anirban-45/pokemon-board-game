// Player-facing explanations shared by the Wheels page, the Battles & events list and the wiki.

/** Events handled at the table: their result card shows this text. Keys are lowercase event names. */
export const EVDESC = {
  'all out!': 'Gym leaders fight at their best this turn: every gym leader\'s Pokémon is BP 10 until the event ends.',
  'inverse battle': 'Type matchups flip this turn: super effective becomes not very effective, and the other way round.',
  'ball shortage': 'No one can catch Pokémon this turn. The encounter buttons on the map are turned off.',
  'stat holiday': 'Gyms are closed this turn, so no gym leader fights. The Elite Four stays open.',
  'everyone dies': "Every player's Pokémon faint. The rarest and harshest event on the wheel.",
  'radio broadcast': 'Every wild Pokémon can appear this turn. All encounter buttons lead to the Radio Broadcast wheel, where each one has the same chance.',
  'big dice': 'Every player rolls two dice this turn and can move up to the total.',
  'moomoo festival': "It's the Moomoo Festival! Every player gets free Moomoo Milk, which heals all their fainted Pokémon.",
};

/** Every Event wheel event, in one or two sentences. `map` marks events that put something on the map. */
export const EVINFO = {
  ...EVDESC,
  'choose your fate': 'The player who spun picks any event from the wheel.',
  'fire!!!!': 'A fire breaks out at a random place and blocks that space until the next turn.',
  egg: 'An egg appears at a random place. Every player who reaches it can take one; it hatches after 10 steps into a Pokémon from the Egg wheel.',
  'strange tree': "A Sudowoodo blocks a random place until the next turn. It can't be fought.",
  meteor: 'A meteor crashes into a random place, picked live on the map. Handle what it hits at the table.',
  'rival battle': "Your rival Silver appears at a random place with his Crobat (BP 8). A player who runs into him can't move on until they beat him or he leaves at the next turn.",
  'wild beasts': 'Entei, Raikou and Suicune appear at three random places until the next turn. Only a player on the same spot can fight one (BP 9.5).',
  'aerodactyl abduction': 'Aerodactyl swoops down, grabs a random player and drops them at a random place.',
  'trade time': 'The Trade wheel picks who trades; every player is on it twice. Then drag the Pokémon between their cards on the Party page.',
  'team rocket': "Team Rocket appears at a random place and stays until it steals. Move it with the arrow keys: when it reaches players it steals their lead Pokémon. A Poké Doll fools it, and it leaves with the doll instead.",
  'item spawn': 'A gift box appears at a random place. Every player who reaches it can take one; open it from the bag by spinning the Item wheel.',
};
export const MAP_EVENTS = new Set(['fire!!!!', 'egg', 'strange tree', 'meteor', 'rival battle', 'wild beasts', 'aerodactyl abduction', 'team rocket', 'item spawn']);

/** Things that can stand on a map space, keyed like ENT. */
export const ENTINFO = {
  egg: 'Every player can take one egg. It sits in a party slot and hatches after 10 steps. Gone next turn.',
  item: 'Every player can take one gift box into their bag, then open it with the Item wheel. Gone next turn.',
  fire: 'Blocks the space: nobody can walk through. Gone next turn.',
  sudo: "Blocks the space and can't be fought. Gone next turn.",
  entei: 'Legendary beast, BP 9.5. Only a player on the same spot can fight it. Gone next turn.',
  raikou: 'Legendary beast, BP 9.5. Only a player on the same spot can fight it. Gone next turn.',
  suicune: 'Legendary beast, BP 9.5. Only a player on the same spot can fight it. Gone next turn.',
  silver: "Your rival, with a BP 8 Crobat. He is a blockade: a player who runs into him can't leave the spot until they beat him or he leaves at the next turn. Beat him and he leaves the map.",
  rocket: "Can't be fought. Moves with the arrow keys and steals the lead Pokémon of players it reaches; a Poké Doll fools it. Stays until it steals.",
};

/** Item notes the game itself handles; other items are played by the table's own rules. */
export const ITEMINFO = {
  'poke-doll': 'Fools Team Rocket: they take the doll instead of your Pokémon.',
  'evolution-stone': 'Evolves one of your Pokémon. Handle it at the table and update the Party page.',
};

/** Keyboard shortcuts, as [keys, what they do]. */
/** How trades work, shown in the wiki. */
export const TRADE_HOW = "Drag a Pokémon onto another player's empty slot to give it to them, or onto one of their Pokémon to swap the two.";

export const KEYS = [
  ['1 · 2 · 3 · 4', 'Open the Region map, Party, Wheels or Dice page'],
  ['Arrow keys', 'Move the selected player (or Team Rocket) along the roads on the map'],
  ['Space', 'Open the place details for where the selected player is standing (press again to close)'],
  ['Esc', 'Close a dialog or the menu'],
];
