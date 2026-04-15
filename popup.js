// --- Affiliate configuration (A/B Test) ---
const sponsorAds = [
  {
    title: "最短30分で資金調達【ラボル】",
    desc: "フリーランス向け請求書買取。今ならMFクラウド3ヶ月無料！",
    url: "https://px.a8.net/svt/ejp?a8mat=4B1LPL+DXWFQQ+40JM+1BNBJN"
  },
  {
    title: "国内最速No.1【ConoHa WING】",
    desc: "初期費用無料・月額968円〜。独自ドメイン最大2個永久無料！",
    url: "https://px.a8.net/svt/ejp?a8mat=4B1KXN+3X3R5E+50+5SG2LT"
  },
  {
    title: "次世代WPテーマ【RE:DIVER】",
    desc: "SEO・高速表示・収益化を強力支援。実績1万件超の集大成テーマ",
    url: "https://px.a8.net/svt/ejp?a8mat=4B1LPL+CONHRM+5QJK+5YRHE"
  }
];

// --- Utilities ---
function hexToRgb(hex) {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  }
  return [r, g, b];
}

function luminance(r, g, b) {
  const a = [r, g, b].map(function (v) {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

function contrastRatio(hex1, hex2) {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const l1 = luminance(rgb1[0], rgb1[1], rgb1[2]);
  const l2 = luminance(rgb2[0], rgb2[1], rgb2[2]);
  const max = Math.max(l1, l2);
  const min = Math.min(l1, l2);
  return (max + 0.05) / (min + 0.05);
}

function generatePalette(baseHex) {
  return [
    baseHex,
    shadeColor(baseHex, 20),
    shadeColor(baseHex, -20),
    '#f8fafc',
    '#0f172a'
  ];
}

function shadeColor(color, percent) {
  let R = parseInt(color.substring(1,3),16);
  let G = parseInt(color.substring(3,5),16);
  let B = parseInt(color.substring(5,7),16);

  R = parseInt(R * (100 + percent) / 100);
  G = parseInt(G * (100 + percent) / 100);
  B = parseInt(B * (100 + percent) / 100);

  R = (R<255)?R:255;  
  G = (G<255)?G:255;  
  B = (B<255)?B:255;  

  const RR = ((R.toString(16).length==1)?"0"+R.toString(16):R.toString(16));
  const GG = ((G.toString(16).length==1)?"0"+G.toString(16):G.toString(16));
  const BB = ((B.toString(16).length==1)?"0"+B.toString(16):B.toString(16));

  return "#"+RR+GG+BB;
}

let currentPalette = ['#3B82F6', '#60A5FA', '#2563EB', '#FFFFFF', '#0F172A'];

function updateUI() {
  const paletteDiv = document.getElementById('palette-display');
  paletteDiv.innerHTML = '';
  
  currentPalette.forEach(hex => {
    const wrap = document.createElement('div');
    wrap.className = 'swatch-wrapper';
    const swatch = document.createElement('div');
    swatch.className = 'swatch';
    swatch.style.backgroundColor = hex;
    const label = document.createElement('span');
    label.className = 'swatch-hex';
    label.textContent = hex.toUpperCase();
    wrap.appendChild(swatch);
    wrap.appendChild(label);
    paletteDiv.appendChild(wrap);
  });

  const ratio = contrastRatio(currentPalette[0], currentPalette[3]);
  const ratioStr = ratio.toFixed(2);
  document.getElementById('wcag-ratio').textContent = `${ratioStr}:1`;

  const icon = document.getElementById('wcag-icon');
  const statusEl = document.getElementById('wcag-status');
  const descEl = document.getElementById('wcag-desc');

  if (ratio >= 4.5) {
    icon.textContent = '✓';
    icon.className = 'status-icon success';
    statusEl.textContent = 'Pass';
    descEl.textContent = `Primary vs Light: PASS (AA compliant)`;
  } else {
    icon.textContent = '✕';
    icon.className = 'status-icon fail';
    statusEl.textContent = 'Fail';
    descEl.textContent = `Primary vs Light: FAIL (Contrast too low)`;
  }

  const css = `--color-primary: ${currentPalette[0].toUpperCase()};
--color-secondary: ${currentPalette[1].toUpperCase()};
--color-accent: ${currentPalette[2].toUpperCase()};
--color-light: ${currentPalette[3].toUpperCase()};
--color-dark: ${currentPalette[4].toUpperCase()};`;
  document.getElementById('css-preview').textContent = css;
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
  // Load initial random Ad
  const ad = sponsorAds[Math.floor(Math.random() * sponsorAds.length)];
  document.getElementById('sponsor-title').textContent = ad.title;
  document.getElementById('sponsor-desc').textContent = ad.desc;
  document.getElementById('sponsor-link').href = ad.url;

  updateUI();

  document.getElementById('pick-btn').addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: async () => {
          if (!window.EyeDropper) {
            alert("EyeDropper API is not supported in this browser.");
            return null;
          }
          const eyeDropper = new EyeDropper();
          try {
            const result = await eyeDropper.open();
            return result.sRGBHex;
          } catch(e) {
            return null;
          }
        }
      }, (results) => {
        if (chrome.runtime.lastError) {
           console.error(chrome.runtime.lastError.message);
           return;
        }
        if (results && results[0] && results[0].result) {
          const pickedHex = results[0].result;
          currentPalette = generatePalette(pickedHex);
          updateUI();
        }
      });
    } catch (e) {
      console.error(e);
    }
  });

  document.getElementById('copy-btn').addEventListener('click', () => {
    const cssText = document.getElementById('css-preview').textContent;
    navigator.clipboard.writeText(cssText).then(() => {
      const btn = document.getElementById('copy-btn');
      btn.textContent = 'Copied!';
      btn.style.background = '#10b981';
      setTimeout(() => {
        btn.textContent = 'Copy CSS Variables';
        btn.style.background = 'var(--brand-color)';
      }, 2000);
    });
  });
});
