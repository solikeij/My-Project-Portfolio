'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.data = Keij.data || {};

  // Normalized 4x4 Bayer ordered dithering threshold matrix (-0.5 to +0.5).
  const bayer4x4 = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ].map(row => row.map(value => value / 16 - 0.5));

  const palettes = [
    {
      id: 'keij-blue',
      label: 'KEIJ BLUE',
      swatch: '#72a7ff',
      mode: 'ramp',
      ditherStrength: 34,
      colors: [
        [13, 18, 30],
        [28, 52, 98],
        [56, 108, 214],
        [114, 167, 255],
        [232, 241, 255],
      ],
    },
    {
      id: 'gameboy',
      label: 'GAMEBOY',
      swatch: '#8bac0f',
      mode: 'ramp',
      ditherStrength: 38,
      colors: [
        [15, 56, 15],
        [48, 98, 48],
        [139, 172, 15],
        [155, 188, 15],
      ],
    },
    {
      id: 'cyber-crt',
      label: 'CYBER CRT',
      swatch: '#00e5ff',
      mode: 'ramp',
      ditherStrength: 36,
      colors: [
        [11, 12, 24],
        [54, 24, 96],
        [224, 48, 136],
        [42, 212, 245],
        [242, 246, 255],
      ],
    },
    {
      id: 'amber',
      label: 'AMBER',
      swatch: '#ffb838',
      mode: 'ramp',
      ditherStrength: 34,
      colors: [
        [22, 13, 4],
        [92, 46, 8],
        [198, 114, 20],
        [255, 184, 56],
        [255, 241, 196],
      ],
    },
    {
      id: 'noir',
      label: 'NOIR B&W',
      swatch: '#d6dae2',
      mode: 'ramp',
      ditherStrength: 36,
      colors: [
        [14, 16, 19],
        [56, 61, 70],
        [130, 138, 150],
        [204, 210, 219],
        [244, 245, 240],
      ],
    },
    {
      id: 'retro-rgb',
      label: '8-BIT RGB',
      swatch: '#ff7066',
      mode: 'quantize',
      levels: 5,
      ditherStrength: 30,
      colors: [
        [22, 24, 34],
        [255, 112, 102],
        [114, 167, 255],
        [244, 245, 240],
      ],
    },
  ];

  const pixelResolutions = [
    { id: 'fine', label: 'FINE', width: 128, height: 80 },
    { id: 'medium', label: 'MED', width: 96, height: 60 },
    { id: 'coarse', label: 'CHUNKY', width: 64, height: 40 },
  ];

  Keij.data.cameraPalettes = {
    bayer4x4,
    palettes,
    pixelResolutions,
  };
})();
