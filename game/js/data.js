'use strict';
// Chucky — fan tribute. Evidence: original-Xbox game by Vicious Cycle Software
// (Engine 2.6), map/region/loading-screen structure, dev cheats menu, English
// loc layer incl. "Chucky"/"Loading"/"New G...". Genre unknown; "Chucky" +
// maps suggests horror. Original top-down maze horror: escape with fuses.
const DATA = {
  tile: 40,
  player: { speed: 130, hp: 100, sanity: 100, radius: 11 },
  doll: { hp: 1, speed: 62, dmg: 12, sanityDrain: 6 },
  sanity: { drainNear: 7, drainFar: 0.6, regen: 3 },
  levels: [
    { name: 'Nursery', fuses: 4, map: [
      '#####################',
      '#P....#.......#.....#',
      '#.###.#.#####.#.###.#',
      '#.#...#.#...#.#...#.#',
      '#.#.###.#.#.#.###.#.#',
      '#...#...#.#.#.....#.#',
      '###.#.#.#.#.#####.#.#',
      '#...#.#...#.......#.#',
      '#.#.#####.#######.#.#',
      '#.#.......#.......#.#',
      '#.#######.#.#####.#.#',
      '#.#.....#.#.#...#.#.#',
      '#.#.###.#.#.#.#.#.#.#',
      '#...#...#...#...#...#',
      '#####################',
    ], dolls: 4 },
    { name: 'Playroom', fuses: 5, map: [
      '#####################',
      '#P..#.....#.........#',
      '#.#.#.###.#.#######.#',
      '#.#...#...#.#.....#.#',
      '#.#####.#.#.#.###.#.#',
      '#.....#.#...#.#...#.#',
      '#####.#.#####.#.###.#',
      '#...#.#.....#.#.#...#',
      '#.#.#.#####.#.#.#.###',
      '#.#.#.#...#.#...#...#',
      '#.#.#.#.#.#.#####.###',
      '#...#.#.#.#.......#.#',
      '#.###.#.#.#######.#.#',
      '#.....#.#.......#.#.#',
      '#####################',
    ], dolls: 6 },
  ],
};
if (typeof module !== 'undefined') module.exports = DATA;
