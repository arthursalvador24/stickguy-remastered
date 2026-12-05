// ---------- lights (Version Six premium light; story time: a bright tiangge day -> the night Mercy rewrites the cards ->
// the reading stage at dusk (the explanation, darkest) -> the mall's cool bright fluorescents) ----------
export const LIGHTS = {
  street: {      // late morning on the tiangge street: clean blue sky, warm-white sun, cool lilac shade
    az: 120, el: 50, sky: '#b4d2ff', ground: '#8c8aa6', hemi: 1.55, sun: '#fff0d4', sunI: 2.4,
    fog: '#cfe0f2', fogNear: 40, fogFar: 260, skyTop: '#3f8fe0', skyHor: '#cfe6fb',
    sat: 1.42, gain: '#fffdf6', vig: 0.1, shadowExt: 18, cloud: '#ffffff',
  },
  night: {       // the night of the marker: blue night, the warm bulb and string lights over the stall
    az: 300, el: 38, sky: '#4a5f9a', ground: '#2a2840', hemi: 1.15, sun: '#b0c0ff', sunI: 0.6,
    fog: '#1c2444', fogNear: 18, fogFar: 140, skyTop: '#0b1534', skyHor: '#2f3f78',
    sat: 1.28, gain: '#e8e8ff', vig: 0.28, shadowExt: 18, cloud: '#3a4a7a', stars: true,
  },
  dim: {         // the reading stage: dusk blue, a low orange sun down the street onto the giant cards
    az: 45, el: 28, sky: '#9aaae2', ground: '#584a6c', hemi: 1.35, sun: '#ffa868', sunI: 1.9,
    fog: '#5a6aa0', fogNear: 20, fogFar: 160, skyTop: '#2a3f86', skyHor: '#f0a070',
    sat: 1.3, gain: '#e0dcf4', vig: 0.28, shadowExt: 16, cloud: '#e8a090',
  },
  mall: {        // the mall: cool, even, very bright fluorescent light
    az: 100, el: 72, sky: '#e4eeff', ground: '#b8c4d4', hemi: 1.75, sun: '#f4f8ff', sunI: 1.5,
    fog: '#e6eef6', fogNear: 30, fogFar: 160, skyTop: '#9fc4ef', skyHor: '#e8f2fb',
    sat: 1.34, gain: '#f4f8ff', vig: 0.1, shadowExt: 14, cloud: '#ffffff',
  },
};
