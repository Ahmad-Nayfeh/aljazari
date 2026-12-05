// Palette sampled from the museum photographs of the 1315 folios (research/round1/D_art_audio.md).
export const C = {
  paper: 0xe3cfa8,
  paperLight: 0xf1e3c6,
  paperStain: 0xc2a47a,
  vermilion: 0xb8402b,
  orange: 0xd07a3e,
  lapis: 0x1f4e79,
  azurite: 0x3f7391,
  waterLine: 0x9cc3d6,
  blueGrey: 0x6f7480,
  verdigris: 0x4f7a5a,
  olive: 0x6b6b45,
  orpiment: 0xe0b23e,
  pink: 0xb86a80,
  gold: 0xc9a04a,
  goldLight: 0xf2d58a,
  goldShade: 0x8a6a2a,
  ink: 0x2a2520,
  brown: 0x5a4636,
  skin: 0xe9c9a0,
};
export const css = (n: number): string => '#' + n.toString(16).padStart(6, '0');
