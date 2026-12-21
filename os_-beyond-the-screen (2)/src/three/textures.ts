import * as THREE from 'three';

const createdTextures: THREE.Texture[] = [];

function registerTex<T extends THREE.Texture>(tex: T, isColor = true, anisotropy = 8): T {
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  createdTextures.push(tex);
  return tex;
}

export function disposeAllProceduralTextures(): void {
  createdTextures.forEach((t) => t.dispose());
  createdTextures.length = 0;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createGridFloorTexture(anisotropy = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#060d1d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle sub-grid
  ctx.strokeStyle = 'rgba(40, 123, 255, 0.11)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Major lines
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.30)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(512, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 512);
  ctx.stroke();

  // Tiny corner crosshair dots
  ctx.fillStyle = 'rgba(0, 229, 255, 0.72)';
  ctx.fillRect(0, 0, 6, 6);
  ctx.fillRect(506, 0, 6, 6);
  ctx.fillRect(0, 506, 6, 6);
  ctx.fillRect(506, 506, 6, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 22);
  return registerTex(tex, true, anisotropy);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 4, 14, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 6, 20, 0.28)');
  grad.addColorStop(1, 'rgba(0, 6, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return registerTex(new THREE.CanvasTexture(canvas), true, 1);
}

export function createCpuIhsTexture(anisotropy = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);

  // Brushed metallic IHS gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#c2d0e0');
  grad.addColorStop(0.45, '#e2ebf5');
  grad.addColorStop(0.65, '#aebecd');
  grad.addColorStop(1, '#d1dce8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Fine brushed horizontal grain
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  for (let y = 0; y < 512; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Subtle recessed border frame
  ctx.strokeStyle = '#536275';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 464, 464);

  // Laser-etched silicon emblem
  ctx.strokeStyle = '#1b2b44';
  ctx.lineWidth = 4;
  ctx.strokeRect(184, 108, 144, 144);
  ctx.strokeStyle = '#008cb0';
  ctx.lineWidth = 3;
  ctx.strokeRect(204, 128, 104, 104);

  // Corner pin-1 triangle
  ctx.fillStyle = '#00b4d8';
  ctx.beginPath();
  ctx.moveTo(48, 464);
  ctx.lineTo(84, 464);
  ctx.lineTo(48, 428);
  ctx.closePath();
  ctx.fill();

  // Crisp laser markings
  ctx.fillStyle = '#16243a';
  ctx.textAlign = 'center';
  ctx.font = '700 44px Outfit, sans-serif';
  ctx.fillText('OS CORE', 256, 318);
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillStyle = '#2d4563';
  ctx.fillText('ARCHITECTURE X-64', 256, 356);
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#3f5a7a';
  ctx.fillText('KERNEL SCHEDULER • MMU • I/O', 256, 396);
  ctx.fillText('BEYOND THE SCREEN', 256, 426);

  return registerTex(new THREE.CanvasTexture(canvas), true, anisotropy);
}

export function createPcbTexture(anisotropy = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  ctx.fillStyle = '#0a1c2e';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle substrate grid texture
  ctx.fillStyle = '#0d253d';
  for (let y = 0; y < 512; y += 8) {
    for (let x = 0; x < 512; x += 8) {
      if ((x + y) % 16 === 0) ctx.fillRect(x, y, 4, 4);
    }
  }

  // Glowing copper/cyan PCB traces
  ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const startX = (i * 23) % 512;
    const startY = ((i * 57) % 512);
    const midX = startX + ((i % 2 === 0 ? 1 : -1) * (40 + (i % 5) * 18));
    const midY = startY + ((i % 3 === 0 ? 1 : -1) * (35 + (i % 4) * 14));
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(0, 229, 255, 0.45)' : 'rgba(62, 148, 224, 0.34)';
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(midX, startY);
    ctx.lineTo(midX, midY);
    ctx.lineTo(midX + 36, midY);
    ctx.stroke();

    // Via pads
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(startX, startY, 3, 0, Math.PI * 2);
    ctx.arc(midX + 36, midY, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Silk screen lines
  ctx.strokeStyle = 'rgba(200, 232, 255, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, 476, 476);

  return registerTex(new THREE.CanvasTexture(canvas), true, anisotropy);
}

export function createKeycapLegendTexture(anisotropy = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 256);
  ctx.fillStyle = '#141e33';
  ctx.fillRect(0, 0, 512, 256);

  const rows = [
    ['ESC', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'BACK'],
    ['TAB', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '\\'],
    ['CAPS', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', 'ENTER'],
    ['SHIFT', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'SHIFT'],
  ];

  rows.forEach((row, rIdx) => {
    const cellW = 512 / 12;
    const cellH = 52;
    const y = 8 + rIdx * cellH;
    row.forEach((label, cIdx) => {
      const x = cIdx * cellW;
      ctx.fillStyle = '#1b2842';
      ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 6);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 6);
      ctx.fillStyle = '#d7eeff';
      ctx.font = label.length > 1 ? '600 9px "JetBrains Mono", monospace' : '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + cellW / 2, y + cellH / 2 - 1);
    });
  });

  // Spacebar row hint
  ctx.fillStyle = '#1b2842';
  ctx.fillRect(128, 218, 256, 30);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
  ctx.strokeRect(128, 218, 256, 30);

  return registerTex(new THREE.CanvasTexture(canvas), true, anisotropy);
}

export function createMsDosScreenTexture(anisotropy = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 384);
  ctx.fillStyle = '#04120b';
  ctx.fillRect(0, 0, 512, 384);

  // Subtle CRT scanlines
  ctx.fillStyle = 'rgba(0, 255, 136, 0.045)';
  for (let y = 0; y < 384; y += 4) {
    ctx.fillRect(0, y, 512, 2);
  }

  ctx.fillStyle = '#4bff9e';
  ctx.font = '500 17px "JetBrains Mono", monospace';
  const lines = [
    'Microsoft(R) MS-DOS(R) Version 6.22',
    '   (C)Copyright Microsoft Corp 1981-1994.',
    '',
    'C:\\> DIR',
    ' Volume in drive C is SYSTEM_DISK',
    ' Directory of C:\\',
    '',
    'COMMAND  COM     54,645  05-31-94',
    'CONFIG   SYS        412  05-31-94',
    'AUTOEXEC BAT        628  05-31-94',
    'DOCS     <DIR>           06-12-94',
    'EDIT     COM     69,886  05-31-94',
    '        5 file(s)    125,571 bytes',
    '',
    'C:\\> EDIT NOTES.TXT_',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, 24, 38 + i * 22);
  });

  // Phosphor glow vignette
  const vig = ctx.createRadialGradient(256, 192, 100, 256, 192, 300);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,12,6,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 512, 384);

  return registerTex(new THREE.CanvasTexture(canvas), true, anisotropy);
}

export function createWindowsScreenTexture(anisotropy = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(640, 360);

  // Elegant deep blue abstract wallpaper
  const bg = ctx.createLinearGradient(0, 0, 640, 360);
  bg.addColorStop(0, '#09244d');
  bg.addColorStop(0.5, '#0e4a96');
  bg.addColorStop(1, '#081b3b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 360);

  // Ribbon bloom arc
  const bloom = ctx.createRadialGradient(340, 175, 20, 340, 175, 190);
  bloom.addColorStop(0, 'rgba(0, 212, 255, 0.55)');
  bloom.addColorStop(0.5, 'rgba(40, 123, 255, 0.25)');
  bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, 640, 360);

  // Window 1: File Explorer
  ctx.fillStyle = 'rgba(13, 25, 48, 0.90)';
  ctx.fillRect(58, 42, 280, 196);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 42, 280, 196);
  ctx.fillStyle = '#18335e';
  ctx.fillRect(58, 42, 280, 28);
  ctx.fillStyle = '#e8f4ff';
  ctx.font = '600 12px Outfit, sans-serif';
  ctx.fillText('File Explorer  •  User: Alex', 72, 60);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#1b3d6f' : '#142c52';
    ctx.fillRect(76, 86 + i * 32, 242, 22);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(84, 92 + i * 32, 10, 10);
  }

  // Window 2: Multitasking Workspace
  ctx.fillStyle = 'rgba(16, 30, 56, 0.92)';
  ctx.fillRect(288, 96, 294, 184);
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
  ctx.strokeRect(288, 96, 294, 184);
  ctx.fillStyle = '#1b3a6e';
  ctx.fillRect(288, 96, 294, 28);
  ctx.fillStyle = '#f0f7ff';
  ctx.fillText('Task Manager  •  Multitasking', 302, 114);
  // CPU bars
  const bars = [0.35, 0.58, 0.42, 0.72, 0.54, 0.65, 0.48, 0.76];
  bars.forEach((b, i) => {
    ctx.fillStyle = '#287bff';
    ctx.fillRect(310 + i * 32, 256 - b * 95, 20, b * 95);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(310 + i * 32, 256 - b * 95, 20, 4);
  });

  // Bottom Taskbar
  ctx.fillStyle = 'rgba(5, 13, 28, 0.88)';
  ctx.fillRect(0, 326, 640, 34);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i === 0 ? '#00e5ff' : i === 2 ? '#287bff' : '#6488b8';
    ctx.fillRect(236 + i * 28, 336, 16, 14);
  }
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 11px "JetBrains Mono", monospace';
  ctx.fillText('10:42', 586, 347);

  return registerTex(new THREE.CanvasTexture(canvas), true, anisotropy);
}

export function createMacOsScreenTexture(anisotropy = 8): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(640, 360);

  // Violet-blue studio gradient wallpaper
  const bg = ctx.createLinearGradient(0, 0, 640, 360);
  bg.addColorStop(0, '#120d36');
  bg.addColorStop(0.45, '#3b2482');
  bg.addColorStop(0.78, '#1e50a2');
  bg.addColorStop(1, '#091833');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 360);

  // Soft curved light ribbons
  ctx.fillStyle = 'rgba(129, 92, 255, 0.35)';
  ctx.beginPath();
  ctx.arc(470, 120, 175, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0, 229, 255, 0.22)';
  ctx.beginPath();
  ctx.arc(170, 260, 145, 0, Math.PI * 2);
  ctx.fill();

  // Top menu bar
  ctx.fillStyle = 'rgba(8, 12, 28, 0.62)';
  ctx.fillRect(0, 0, 640, 22);
  ctx.fillStyle = '#f4f8ff';
  ctx.font = '600 11px Outfit, sans-serif';
  ctx.fillText('Finder   File   Edit   View   Window   Help', 24, 15);
  ctx.fillText('Multi-account  •  10:42', 498, 15);

  // Studio Creative Window
  ctx.fillStyle = 'rgba(16, 18, 38, 0.90)';
  ctx.fillRect(88, 54, 464, 240);
  ctx.strokeStyle = 'rgba(129, 92, 255, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(88, 54, 464, 240);
  // Window controls
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(108 + i * 16, 70, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Inside design canvas preview
  ctx.fillStyle = '#0d142b';
  ctx.fillRect(108, 90, 424, 148);
  const waveGrad = ctx.createLinearGradient(108, 180, 532, 130);
  waveGrad.addColorStop(0, '#00e5ff');
  waveGrad.addColorStop(0.5, '#815cff');
  waveGrad.addColorStop(1, '#287bff');
  ctx.strokeStyle = waveGrad;
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = 0; x <= 424; x += 8) {
    const y = 164 + Math.sin(x * 0.03) * 32;
    if (x === 0) ctx.moveTo(108 + x, y);
    else ctx.lineTo(108 + x, y);
  }
  ctx.stroke();

  // Timeline bars
  ctx.fillStyle = '#287bff';
  ctx.fillRect(108, 252, 260, 12);
  ctx.fillStyle = '#815cff';
  ctx.fillRect(184, 270, 310, 12);

  // Floating Dock
  ctx.fillStyle = 'rgba(15, 22, 42, 0.72)';
  ctx.fillRect(190, 318, 260, 32);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.strokeRect(190, 318, 260, 32);
  ['#00e5ff', '#287bff', '#815cff', '#22d3ee', '#60a5fa', '#a78bfa'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(206 + i * 39, 324, 24, 20);
  });

  return registerTex(new THREE.CanvasTexture(canvas), true, anisotropy);
}

export function createAppScreenTexture(
  kind: 'office' | 'student' | 'creative' | 'web' | 'os-demo' | 'app-stack',
  anisotropy = 8,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 320);

  if (kind === 'office') {
    ctx.fillStyle = '#0e1b33';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#1b3563';
    ctx.fillRect(0, 0, 512, 36);
    ctx.fillStyle = '#e5f2ff';
    ctx.font = '600 14px Outfit, sans-serif';
    ctx.fillText('Document & Spreadsheet Suite', 18, 23);
    // White page sheet
    ctx.fillStyle = '#f4f8ff';
    ctx.fillRect(68, 56, 260, 242);
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(92, 82, 160, 12);
    ctx.fillStyle = '#64748b';
    for (let i = 0; i < 9; i++) {
      ctx.fillRect(92, 112 + i * 18, i % 3 === 0 ? 200 : 178, 6);
    }
    // Side chart card
    ctx.fillStyle = '#162c52';
    ctx.fillRect(348, 56, 134, 242);
    [0.5, 0.85, 0.62, 0.92].forEach((h, i) => {
      ctx.fillStyle = i === 3 ? '#00e5ff' : '#287bff';
      ctx.fillRect(366 + i * 26, 240 - h * 120, 16, h * 120);
    });
  } else if (kind === 'student') {
    ctx.fillStyle = '#0a162d';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#172b52';
    ctx.fillRect(16, 16, 336, 212);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 336, 212);
    // Lecture silhouette
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.arc(184, 102, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#287bff';
    ctx.fillRect(132, 138, 104, 62);
    ctx.fillStyle = '#f4f8ff';
    ctx.font = '600 13px Outfit, sans-serif';
    ctx.fillText('ONLINE LECTURE • LIVE', 30, 42);
    // Notes panel
    ctx.fillStyle = '#132445';
    ctx.fillRect(368, 16, 128, 288);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i < 2 ? '#00e5ff' : '#4a6b9e';
      ctx.fillRect(382, 38 + i * 26, 98, 10);
    }
    // Control bar
    ctx.fillStyle = '#112240';
    ctx.fillRect(16, 244, 336, 60);
    ['#00e5ff', '#287bff', '#815cff'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(124 + i * 60, 274, 14, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (kind === 'creative') {
    ctx.fillStyle = '#0d1026';
    ctx.fillRect(0, 0, 512, 320);
    // Viewport preview
    const grad = ctx.createRadialGradient(256, 132, 12, 256, 132, 160);
    grad.addColorStop(0, '#815cff');
    grad.addColorStop(0.5, '#287bff');
    grad.addColorStop(1, '#09122c');
    ctx.fillStyle = grad;
    ctx.fillRect(22, 20, 468, 198);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 3;
    ctx.strokeRect(184, 62, 144, 114);
    ctx.beginPath();
    ctx.arc(256, 119, 44, 0, Math.PI * 2);
    ctx.stroke();
    // Timeline
    ctx.fillStyle = '#16203d';
    ctx.fillRect(22, 232, 468, 72);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(34, 246, 240, 14);
    ctx.fillStyle = '#815cff';
    ctx.fillRect(110, 266, 310, 14);
    ctx.fillStyle = '#287bff';
    ctx.fillRect(58, 286, 190, 10);
  } else if (kind === 'web') {
    ctx.fillStyle = '#0a1730';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#162c54';
    ctx.fillRect(0, 0, 512, 44);
    ctx.fillStyle = '#0a1730';
    ctx.fillRect(72, 11, 356, 22);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.fillText('https://learn.os-exhibition.edu', 88, 26);
    // Hero web card
    ctx.fillStyle = '#122952';
    ctx.fillRect(28, 66, 456, 108);
    ctx.fillStyle = '#00e5ff';
    ctx.font = '700 22px Outfit, sans-serif';
    ctx.fillText('Explore Computing', 52, 112);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '400 13px Outfit, sans-serif';
    ctx.fillText('Web Applications • Research • Communication', 52, 142);
    // 3 cards
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#162d57';
      ctx.fillRect(28 + i * 158, 192, 140, 102);
      ctx.fillStyle = i === 0 ? '#00e5ff' : i === 1 ? '#287bff' : '#815cff';
      ctx.fillRect(42 + i * 158, 208, 42, 6);
    }
  } else if (kind === 'app-stack') {
    ctx.fillStyle = '#09142b';
    ctx.fillRect(0, 0, 512, 320);
    ctx.strokeStyle = '#287bff';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 492, 300);
    ctx.fillStyle = '#00e5ff';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText('APPLICATION LAYER', 28, 52);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '500 15px "JetBrains Mono", monospace';
    const lines = [
      'onClick(event) {',
      '  request = createCommand(event);',
      '  systemCall(OS_API, request);',
      '  renderResult(view);',
      '}',
    ];
    lines.forEach((l, i) => ctx.fillText(l, 32, 104 + i * 32));
  } else {
    // os-demo
    ctx.fillStyle = '#061229';
    ctx.fillRect(0, 0, 512, 320);
    const rad = ctx.createRadialGradient(256, 150, 18, 256, 150, 180);
    rad.addColorStop(0, 'rgba(0, 229, 255, 0.42)');
    rad.addColorStop(0.55, 'rgba(129, 92, 255, 0.22)');
    rad.addColorStop(1, 'rgba(5, 11, 24, 0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 512, 320);

    // Three floating OS interface panels
    ctx.fillStyle = 'rgba(10, 22, 48, 0.85)';
    ctx.fillRect(36, 48, 200, 180);
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
    ctx.strokeRect(36, 48, 200, 180);
    ctx.fillStyle = '#00e5ff';
    ctx.font = '600 14px Outfit, sans-serif';
    ctx.fillText('OS Kernel', 54, 78);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '400 12px "JetBrains Mono", monospace';
    ctx.fillText('• Scheduler', 54, 116);
    ctx.fillText('• Memory (MMU)', 54, 144);
    ctx.fillText('• Device Drivers', 54, 172);
    ctx.fillText('• File System', 54, 200);

    ctx.fillStyle = 'rgba(12, 24, 54, 0.85)';
    ctx.fillRect(264, 48, 212, 180);
    ctx.strokeStyle = 'rgba(129, 92, 255, 0.55)';
    ctx.strokeRect(264, 48, 212, 180);
    ctx.fillStyle = '#a78bfa';
    ctx.font = '600 14px Outfit, sans-serif';
    ctx.fillText('Resource Monitor', 284, 78);
    const barVals = [0.62, 0.44, 0.78, 0.36];
    barVals.forEach((v, i) => {
      ctx.fillStyle = '#1e3a6e';
      ctx.fillRect(284, 108 + i * 26, 170, 12);
      ctx.fillStyle = i % 2 === 0 ? '#00e5ff' : '#815cff';
      ctx.fillRect(284, 108 + i * 26, 170 * v, 12);
    });

    // Bottom bar
    ctx.fillStyle = 'rgba(5, 11, 24, 0.9)';
    ctx.fillRect(0, 282, 512, 38);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '600 13px Outfit, sans-serif';
    ctx.fillText('OS: BEYOND THE SCREEN', 178, 306);
  }

  return registerTex(new THREE.CanvasTexture(canvas), true, anisotropy);
}
