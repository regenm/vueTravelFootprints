// 生成演示站使用的虚构旅行插画（SVG），不包含任何真实照片
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'demo')
mkdirSync(outDir, { recursive: true })

function defs({ sky1, sky2, water1, water2, glow, aurora }) {
  return `
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/>
    </linearGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${water1}"/><stop offset="1" stop-color="${water2}"/>
    </linearGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="${glow}" stop-opacity=".95"/>
      <stop offset=".45" stop-color="${glow}" stop-opacity=".32"/>
      <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vignette" cx=".5" cy=".44" r=".78">
      <stop offset=".58" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".3"/>
    </radialGradient>
    ${aurora ? `<linearGradient id="aurora" x1="0" y1="0" x2="1" y2=".4">
      <stop offset="0" stop-color="#58f2b0" stop-opacity="0"/>
      <stop offset=".35" stop-color="#58f2b0" stop-opacity=".7"/>
      <stop offset=".7" stop-color="#7d9cff" stop-opacity=".45"/>
      <stop offset="1" stop-color="#58f2b0" stop-opacity="0"/>
    </linearGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="22"/></filter>` : ''}
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>`
}

function svg(palette, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>${defs(palette)}</defs>
  ${body}
  <rect width="1200" height="800" fill="url(#vignette)"/>
  <rect width="1200" height="800" filter="url(#grain)" opacity=".05"/>
</svg>
`
}

function sun(x, y, r, color) {
  return `<circle cx="${x}" cy="${y}" r="${r * 4}" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
}

function clouds(y, opacity = 0.4, color = '#fff') {
  return `<g fill="${color}" opacity="${opacity}">
    <ellipse cx="240" cy="${y}" rx="150" ry="24"/><ellipse cx="340" cy="${y - 16}" rx="110" ry="20"/>
    <ellipse cx="900" cy="${y + 40}" rx="180" ry="22"/><ellipse cx="790" cy="${y + 24}" rx="110" ry="16"/>
  </g>`
}

function pagoda(x, y, s, { wall = '#5b4a3f', roof = '#8a4a34', trim = '#d9a441' } = {}) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-7" y="-92" width="14" height="92" fill="${wall}"/>
    <path d="M-52 -86 Q0 -108 52 -86 L38 -72 Q0 -88 -38 -72 Z" fill="${roof}"/>
    <rect x="-34" y="-72" width="68" height="7" fill="${trim}" opacity=".8"/>
    <rect x="-5" y="-136" width="10" height="64" fill="${wall}"/>
    <path d="M-44 -130 Q0 -150 44 -130 L32 -118 Q0 -132 -32 -118 Z" fill="${roof}"/>
    <rect x="-28" y="-118" width="56" height="6" fill="${trim}" opacity=".8"/>
    <rect x="-4" y="-178" width="8" height="48" fill="${wall}"/>
    <path d="M-36 -172 Q0 -190 36 -172 L26 -162 Q0 -174 -26 -162 Z" fill="${roof}"/>
    <line x1="0" y1="-178" x2="0" y2="-204" stroke="${trim}" stroke-width="4"/>
  </g>`
}

function torii(x, y, s, color = '#c8442e') {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${color}">
    <rect x="-62" y="-142" width="14" height="142"/>
    <rect x="48" y="-142" width="14" height="142"/>
    <path d="M-92 -152 Q0 -174 92 -152 L92 -138 Q0 -158 -92 -138 Z"/>
    <rect x="-72" y="-112" width="144" height="10"/>
    <rect x="-4" y="-166" width="8" height="18"/>
  </g>`
}

function palm(x, y, s, flip = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})">
    <path d="M0 0 C-10 -52 -2 -108 14 -158" stroke="#6b4a32" stroke-width="13" fill="none" stroke-linecap="round"/>
    <g fill="#2f7d5a">
      <path d="M14 -158 C-30 -196 -76 -190 -104 -166 C-62 -178 -26 -174 14 -158 Z"/>
      <path d="M14 -158 C0 -214 -28 -238 -58 -242 C-24 -216 -4 -190 14 -158 Z"/>
      <path d="M14 -158 C42 -216 82 -228 112 -218 C74 -204 42 -184 14 -158 Z"/>
      <path d="M14 -158 C64 -176 102 -160 118 -134 C84 -152 48 -156 14 -158 Z"/>
      <path d="M14 -158 C-24 -146 -52 -120 -56 -92 C-30 -122 0 -142 14 -158 Z"/>
    </g>
    <circle cx="8" cy="-142" r="7" fill="#8a5a34"/><circle cx="26" cy="-138" r="7" fill="#8a5a34"/>
  </g>`
}

function dome(x, y, s, body = '#f7f3ea', cap = '#2f6fa8') {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-56" y="-78" width="112" height="78" rx="4" fill="${body}"/>
    <path d="M-46 -78 Q0 -132 46 -78 Z" fill="${cap}"/>
    <rect x="-8" y="-128" width="16" height="12" fill="${body}"/>
    <rect x="-20" y="-54" width="18" height="24" rx="9" fill="${cap}" opacity=".85"/>
    <rect x="8" y="-54" width="18" height="24" rx="9" fill="${cap}" opacity=".85"/>
  </g>`
}

function eiffel(x, y, s, color = '#34343f') {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${color}">
    <path d="M0 -300 L30 -96 L10 -96 L6 -50 L-6 -50 L-10 -96 L-30 -96 Z"/>
    <path d="M-26 -210 L26 -210 L20 -196 L-20 -196 Z"/>
    <path d="M-18 -150 L18 -150 L13 -138 L-13 -138 Z"/>
    <path d="M-4 -330 L4 -330 L4 -300 L-4 -300 Z"/>
  </g>`
}

const files = {}

// 1. 西湖清晨
files['west-lake.svg'] = svg(
  { sky1: '#f6dcc0', sky2: '#a8c9dc', water1: '#9bbccc', water2: '#5f8797', glow: '#f6c47a' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(910, 190, 42, '#f8d79a')}
   ${clouds(210, 0.35)}
   <path d="M0 470 L170 350 L330 470 L470 320 L620 470 L760 370 L900 470 L1060 340 L1200 460 L1200 600 L0 600 Z" fill="#7d9aa5" opacity=".7"/>
   <path d="M0 530 L220 400 L420 530 L620 390 L820 530 L1020 410 L1200 520 L1200 620 L0 620 Z" fill="#557b88"/>
   ${pagoda(905, 500, 1.15)}
   <rect y="600" width="1200" height="200" fill="url(#water)"/>
   <g stroke="#d9e6e8" stroke-width="2" opacity=".5">
     <path d="M120 650 H360"/><path d="M520 690 H760"/><path d="M860 660 H1080"/><path d="M300 740 H520"/>
   </g>
   <path d="M60 620 Q280 500 500 620" fill="none" stroke="#8d7b68" stroke-width="18"/>
   <path d="M60 620 Q280 520 500 620" fill="none" stroke="#f2ead9" stroke-width="8"/>
   <g stroke="#2f5a44" stroke-width="3" fill="none" opacity=".8">
     <path d="M-20 20 C120 120 120 260 50 360"/><path d="M40 0 C160 120 170 250 120 340"/>
   </g>
   <g fill="#4f7d5e" opacity=".85">
     <ellipse cx="20" cy="90" rx="6" ry="14" transform="rotate(35 20 90)"/>
     <ellipse cx="80" cy="150" rx="6" ry="14" transform="rotate(40 80 150)"/>
     <ellipse cx="130" cy="230" rx="6" ry="14" transform="rotate(45 130 230)"/>
   </g>`
)

// 2. 西湖夜泊
files['west-lake-2.svg'] = svg(
  { sky1: '#6b7fa8', sky2: '#e5a98c', water1: '#6b7f96', water2: '#2f3b52', glow: '#ffd39a' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(300, 250, 34, '#ffe0ad')}
   <path d="M0 500 L180 410 L340 500 L520 380 L700 500 L880 420 L1040 500 L1200 430 L1200 620 L0 620 Z" fill="#4a5870"/>
   <rect y="600" width="1200" height="200" fill="url(#water)"/>
   <g opacity=".35" fill="#ffd39a">
     <rect x="250" y="660" width="90" height="4"/><rect x="270" y="690" width="50" height="4"/>
     <rect x="860" y="680" width="110" height="4"/>
   </g>
   <g transform="translate(760 690)">
     <path d="M-150 0 Q0 44 150 0 L120 26 Q0 60 -120 26 Z" fill="#2c2a2d"/>
     <rect x="-70" y="-28" width="140" height="28" rx="6" fill="#3d3838"/>
     <circle cx="0" cy="-34" r="14" fill="#ffd39a" opacity=".9"/>
     <line x1="80" y1="0" x2="120" y2="-150" stroke="#2c2a2d" stroke-width="5"/>
   </g>
   ${pagoda(990, 560, 0.9)}
   <g fill="#d9e6e8" opacity=".5">
     <circle cx="180" cy="180" r="2"/><circle cx="260" cy="120" r="2"/><circle cx="380" cy="200" r="1.6"/>
     <circle cx="620" cy="140" r="2"/><circle cx="980" cy="170" r="1.8"/><circle cx="1090" cy="240" r="2"/>
   </g>`
)

// 3. 故宫角楼
files['forbidden-city.svg'] = svg(
  { sky1: '#f4c98f', sky2: '#b86f5c', water1: '#8a5b50', water2: '#3f2c31', glow: '#ffcf7a' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(240, 220, 46, '#ffdda6')}
   <path d="M0 520 L240 470 L520 520 L820 460 L1200 520 L1200 620 L0 620 Z" fill="#6a4544" opacity=".6"/>
   <g transform="translate(760 560)">
     <rect x="-250" y="-120" width="500" height="120" fill="#8f3b32"/>
     <rect x="-250" y="-128" width="500" height="12" fill="#b44a3a"/>
     <path d="M-310 -120 Q0 -210 310 -120 L270 -100 Q0 -170 -270 -100 Z" fill="#d9a441"/>
     <path d="M-240 -184 Q0 -250 240 -184 L210 -168 Q0 -218 -210 -168 Z" fill="#e3b45a"/>
     <rect x="-30" y="-96" width="60" height="96" fill="#552b2b"/>
     <rect x="-190" y="-80" width="60" height="40" fill="#d9a441" opacity=".55"/>
     <rect x="130" y="-80" width="60" height="40" fill="#d9a441" opacity=".55"/>
     <line x1="0" y1="-240" x2="0" y2="-270" stroke="#d9a441" stroke-width="5"/>
   </g>
   <rect y="640" width="1200" height="160" fill="url(#water)"/>
   <g opacity=".4" fill="#e3b45a">
     <rect x="580" y="680" width="360" height="5"/><rect x="650" y="710" width="220" height="4"/>
     <rect x="700" y="740" width="120" height="3"/>
   </g>
   <g fill="#8a4a34">
     <path d="M80 640 C120 560 190 540 240 640 Z"/><path d="M180 640 C220 570 280 560 320 640 Z"/>
   </g>
   <g fill="#c96a32" opacity=".8">
     <circle cx="110" cy="590" r="22"/><circle cx="210" cy="580" r="18"/><circle cx="290" cy="600" r="16"/>
   </g>`
)

// 4. 稻城亚丁
files['yading.svg'] = svg(
  { sky1: '#7fb9dc', sky2: '#d8eef5', water1: '#59b4b0', water2: '#1f6f78', glow: '#fff3c4' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(980, 150, 34, '#fff7d6')}
   ${clouds(190, 0.6)}
   <path d="M0 500 L180 250 L330 430 L470 160 L640 450 L790 280 L960 470 L1100 300 L1200 480 L1200 620 L0 620 Z" fill="#7a8f9c"/>
   <path d="M470 160 L520 300 L470 340 L420 290 Z" fill="#f4f7f7"/>
   <path d="M180 250 L230 360 L180 400 L135 350 Z" fill="#eef4f4"/>
   <path d="M790 280 L835 390 L790 420 L750 375 Z" fill="#eef4f4"/>
   <path d="M0 560 L260 470 L520 560 L760 480 L1000 560 L1200 500 L1200 650 L0 650 Z" fill="#416b68"/>
   <rect y="620" width="1200" height="180" fill="url(#water)"/>
   <g stroke="#bff0e8" stroke-width="2" opacity=".4">
     <path d="M200 680 H480"/><path d="M640 720 H900"/><path d="M360 760 H600"/>
   </g>
   <g transform="translate(150 600)">
     <line x1="0" y1="0" x2="0" y2="-90" stroke="#5b4a3f" stroke-width="6"/>
     <g fill="#e2574c"><path d="M0 -90 L60 -76 L0 -62 Z"/></g>
     <g fill="#f2c14e"><path d="M0 -76 L-54 -62 L0 -48 Z"/></g>
     <g fill="#4f8fcc"><path d="M0 -62 L50 -48 L0 -34 Z"/></g>
   </g>
   <g fill="#2e4f4f">
     <ellipse cx="880" cy="650" rx="90" ry="22"/><ellipse cx="1010" cy="680" rx="70" ry="18"/>
   </g>`
)

// 5. 亚丁徒步
files['yading-2.svg'] = svg(
  { sky1: '#9fc9e4', sky2: '#e8f2f2', water1: '#7c9b8e', water2: '#425b51', glow: '#fff0bd' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(180, 170, 38, '#fff4cc')}
   ${clouds(260, 0.5)}
   <path d="M0 470 L220 250 L420 470 L620 210 L820 470 L1000 280 L1200 480 L1200 620 L0 620 Z" fill="#8298a0"/>
   <path d="M220 250 L270 360 L220 400 L175 350 Z" fill="#f4f7f7"/>
   <path d="M620 210 L680 350 L620 395 L565 330 Z" fill="#f7fafa"/>
   <path d="M0 570 L300 470 L620 580 L900 480 L1200 570 L1200 700 L0 700 Z" fill="#5c7a5b"/>
   <path d="M0 660 Q300 590 620 670 T1200 640 L1200 800 L0 800 Z" fill="#7d6f53"/>
   <path d="M0 700 Q260 640 520 700 T1040 690 L1200 720" fill="none" stroke="#c9b78d" stroke-width="10" opacity=".6"/>
   <g transform="translate(720 670)" fill="#3b3a36">
     <circle cx="0" cy="-54" r="10"/><path d="M-8 -44 L8 -44 L13 0 L4 0 L0 -22 L-4 0 L-13 0 Z"/>
     <path d="M8 -40 L34 -18" stroke="#3b3a36" stroke-width="6"/>
     <path d="M34 -18 L46 10" stroke="#3b3a36" stroke-width="6"/>
   </g>
   <g fill="#f2c14e" opacity=".9">
     <circle cx="120" cy="720" r="5"/><circle cx="160" cy="742" r="4"/><circle cx="220" cy="710" r="6"/>
   </g>`
)

// 6. 大理洱海
files['dali.svg'] = svg(
  { sky1: '#f8c9a8', sky2: '#b7c9d9', water1: '#d9b6a3', water2: '#6e7f96', glow: '#ffd9a3' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(840, 250, 44, '#ffe1ae')}
   ${clouds(180, 0.35)}
   <path d="M0 480 L180 340 L360 480 L540 320 L720 480 L900 360 L1080 480 L1200 400 L1200 620 L0 620 Z" fill="#7d8ea0"/>
   <rect y="590" width="1200" height="210" fill="url(#water)"/>
   <g fill="#fff8ec" opacity=".95">
     <rect x="180" y="560" width="70" height="30"/><rect x="260" y="570" width="46" height="20"/>
     <rect x="760" y="555" width="80" height="35"/><rect x="850" y="566" width="42" height="24"/>
   </g>
   <g fill="#b45b42">
     <path d="M180 560 L215 540 L250 560 Z"/><path d="M260 570 L283 555 L306 570 Z"/>
     <path d="M760 555 L800 530 L840 555 Z"/><path d="M850 566 L871 552 L892 566 Z"/>
   </g>
   <g stroke="#f4e2c8" stroke-width="2" opacity=".55">
     <path d="M100 660 H420"/><path d="M620 700 H980"/><path d="M260 750 H560"/>
   </g>
   <g fill="#547a52" opacity=".85">
     <path d="M0 620 Q200 570 400 620 L400 650 L0 650 Z"/><path d="M800 620 Q1000 570 1200 620 L1200 650 L800 650 Z"/>
   </g>
   <g fill="#f2c14e"><circle cx="520" cy="640" r="4"/><circle cx="560" cy="652" r="3"/><circle cx="600" cy="636" r="4"/></g>`
)

// 7. 丽江古城
files['lijiang.svg'] = svg(
  { sky1: '#e8b58f', sky2: '#6d7f9a', water1: '#7e8fa1', water2: '#39485c', glow: '#ffd08a' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(220, 210, 32, '#ffe0a6')}
   <path d="M0 470 L240 330 L500 470 L760 320 L1020 470 L1200 380 L1200 620 L0 620 Z" fill="#586a7e"/>
   <path d="M760 320 L820 430 L760 470 L710 420 Z" fill="#eef4f4" opacity=".9"/>
   <g transform="translate(0 560)">
     <rect x="-20" y="-100" width="250" height="140" fill="#6b4a3a"/>
     <path d="M-60 -100 L100 -170 L270 -100 L240 -80 L100 -140 L-30 -80 Z" fill="#3f3838"/>
     <rect x="260" y="-80" width="260" height="120" fill="#75503c"/>
     <path d="M230 -80 L390 -150 L560 -80 L530 -62 L390 -120 L260 -62 Z" fill="#3f3838"/>
     <rect x="560" y="-120" width="280" height="160" fill="#6b4a3a"/>
     <path d="M520 -120 L700 -200 L880 -120 L850 -100 L700 -170 L550 -100 Z" fill="#3f3838"/>
     <rect x="880" y="-90" width="340" height="130" fill="#75503c"/>
     <path d="M850 -90 L1050 -160 L1240 -90 L1210 -72 L1050 -130 L880 -72 Z" fill="#3f3838"/>
   </g>
   <g fill="#e2574c">
     <circle cx="120" cy="500" r="12"/><circle cx="380" cy="510" r="10"/><circle cx="700" cy="480" r="12"/><circle cx="980" cy="510" r="11"/>
   </g>
   <g stroke="#f2c14e" stroke-width="2" opacity=".8">
     <line x1="120" y1="480" x2="120" y2="500"/><line x1="700" y1="460" x2="700" y2="480"/><line x1="980" y1="490" x2="980" y2="510"/>
   </g>
   <rect y="620" width="1200" height="180" fill="url(#water)"/>
   <g stroke="#d9c3a3" stroke-width="3" opacity=".45">
     <path d="M160 680 H420"/><path d="M620 720 H900"/><path d="M300 760 H600"/>
   </g>`
)

// 8. 京都清水寺
files['kyoto.svg'] = svg(
  { sky1: '#f2d3b0', sky2: '#c47f68', water1: '#8a6d5d', water2: '#4a3a3a', glow: '#ffd59a' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(880, 200, 38, '#ffe0aa')}
   <path d="M0 500 L220 400 L420 500 L620 380 L820 500 L1020 410 L1200 500 L1200 640 L0 640 Z" fill="#765d58"/>
   <g transform="translate(620 560)">
     <rect x="-260" y="-60" width="520" height="60" fill="#6b4a3a"/>
     <rect x="-300" y="-80" width="600" height="20" fill="#8a5a3c"/>
     <path d="M-360 -80 Q0 -160 360 -80 L330 -62 Q0 -125 -330 -62 Z" fill="#4a3834"/>
     <rect x="-210" y="-190" width="18" height="130" fill="#8a5a3c"/>
     <rect x="192" y="-190" width="18" height="130" fill="#8a5a3c"/>
     <path d="M-250 -190 Q0 -240 250 -190 L230 -175 Q0 -215 -230 -175 Z" fill="#4a3834"/>
     <g fill="#b34a3f"><rect x="-150" y="-160" width="14" height="100"/><rect x="136" y="-160" width="14" height="100"/></g>
   </g>
   ${pagoda(310, 590, 1.25, { wall: '#6b4a3a', roof: '#3f3230', trim: '#d9a441' })}
   <g fill="#c94f3d" opacity=".85">
     <circle cx="90" cy="520" r="30"/><circle cx="150" cy="490" r="22"/><circle cx="1060" cy="500" r="34"/><circle cx="1120" cy="540" r="24"/>
   </g>
   <g fill="#e08a4a" opacity=".8">
     <circle cx="50" cy="560" r="18"/><circle cx="1000" cy="470" r="16"/><circle cx="1080" cy="450" r="20"/>
   </g>
   <g stroke="#5a3a34" stroke-width="8">
     <path d="M90 560 L70 640"/><path d="M1080 560 L1100 640"/>
   </g>`
)

// 9. 伏见稻荷
files['torii.svg'] = svg(
  { sky1: '#e8c6a5', sky2: '#9a7866', water1: '#7d6a58', water2: '#3f3634', glow: '#ffd9a0' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(860, 180, 32, '#ffe0aa')}
   <path d="M0 480 L260 380 L520 480 L780 360 L1040 480 L1200 420 L1200 640 L0 640 Z" fill="#6d5a50"/>
   <path d="M0 620 Q300 520 620 620 T1200 580 L1200 800 L0 800 Z" fill="#5a4a3e"/>
   <path d="M0 700 Q300 620 620 700 T1200 670" fill="none" stroke="#c9a77a" stroke-width="26" opacity=".5"/>
   ${torii(300, 620, 0.9)}
   ${torii(470, 580, 0.72)}
   ${torii(620, 540, 0.56)}
   ${torii(740, 500, 0.42)}
   ${torii(840, 470, 0.3)}
   <g fill="#2f4a35" opacity=".8">
     <circle cx="120" cy="420" r="70"/><circle cx="210" cy="380" r="50"/><circle cx="1040" cy="400" r="80"/>
   </g>
   <g fill="#e0a45a" opacity=".6">
     <circle cx="120" cy="420" r="22"/><circle cx="1040" cy="400" r="26"/>
   </g>`
)

// 10. 三亚海棠湾
files['sanya.svg'] = svg(
  { sky1: '#9fd9ef', sky2: '#e8f7f5', water1: '#4fc3c7', water2: '#1587a0', glow: '#fff2b8' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(960, 160, 42, '#fff6c8')}
   ${clouds(180, 0.7)}
   <path d="M0 520 Q300 500 600 520 T1200 510 L1200 800 L0 800 Z" fill="#4fb9c4"/>
   <path d="M0 600 Q300 580 600 600 T1200 590 L1200 800 L0 800 Z" fill="#2b98ae"/>
   <path d="M0 700 Q300 660 600 700 T1200 690 L1200 800 L0 800 Z" fill="#f4e3c3"/>
   <g stroke="#d6f4f1" stroke-width="3" opacity=".6">
     <path d="M100 550 Q200 540 300 550"/><path d="M700 540 Q820 530 940 540"/><path d="M300 590 Q420 580 540 590"/>
   </g>
   ${palm(170, 720, 1.35)}
   ${palm(1000, 740, 1.15, -1)}
   <g fill="#fff8ec" opacity=".9">
     <ellipse cx="460" cy="500" rx="55" ry="12"/><ellipse cx="520" cy="505" rx="40" ry="10"/>
   </g>`
)

// 11. 圣托里尼
files['santorini.svg'] = svg(
  { sky1: '#f6c3a3', sky2: '#7f9fc2', water1: '#6f95b5', water2: '#2f5477', glow: '#ffd9a6' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(900, 230, 40, '#ffe3b3')}
   <path d="M0 480 L180 360 L360 480 L540 340 L720 480 L900 380 L1080 480 L1200 420 L1200 620 L0 620 Z" fill="#7d8ea0"/>
   <rect y="600" width="1200" height="200" fill="url(#water)"/>
   <g transform="translate(0 620)">
     <rect x="60" y="-180" width="300" height="180" fill="#f7f3ea"/>
     <rect x="120" y="-220" width="180" height="40" fill="#f7f3ea"/>
     ${dome(210, -180, 1.2)}
     ${dome(360, -140, 0.9)}
     <rect x="420" y="-120" width="260" height="120" fill="#f7f3ea"/>
     ${dome(500, -120, 1.05)}
     ${dome(640, -100, 0.8)}
     <rect x="720" y="-160" width="320" height="160" fill="#f2eee2"/>
     ${dome(820, -160, 1.1)}
     ${dome(990, -130, 0.9)}
   </g>
   <g stroke="#f4e2c8" stroke-width="2" opacity=".5">
     <path d="M160 700 H460"/><path d="M700 730 H1000"/>
   </g>
   <g fill="#d9a441" opacity=".7">
     <circle cx="160" cy="540" r="4"/><circle cx="1080" cy="560" r="4"/><circle cx="880" cy="520" r="3"/>
   </g>`
)

// 12. 冰岛极光
files['aurora.svg'] = svg(
  { sky1: '#061a2b', sky2: '#12324a', water1: '#0d2436', water2: '#061521', glow: '#6cf0b6', aurora: true },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   <g filter="url(#soft)" opacity=".8">
     <path d="M-100 260 C 180 120, 380 320, 640 170 S 1050 260, 1300 100 L1300 0 L-100 0 Z" fill="url(#aurora)"/>
     <path d="M-100 420 C 220 280, 420 460, 700 300 S 1080 380, 1300 240 L1300 80 L-100 80 Z" fill="url(#aurora)" opacity=".55"/>
   </g>
   <g fill="#fff" opacity=".8">
     <circle cx="160" cy="120" r="2"/><circle cx="300" cy="70" r="1.6"/><circle cx="480" cy="140" r="2"/>
     <circle cx="640" cy="90" r="1.8"/><circle cx="820" cy="130" r="2"/><circle cx="980" cy="70" r="1.5"/>
     <circle cx="1120" cy="150" r="2"/><circle cx="720" cy="200" r="1.4"/>
   </g>
   <path d="M0 540 L180 380 L360 540 L540 330 L720 540 L900 400 L1080 540 L1200 460 L1200 700 L0 700 Z" fill="#0b1c2a"/>
   <path d="M0 620 L260 500 L520 620 L780 490 L1040 620 L1200 560 L1200 800 L0 800 Z" fill="#07131d"/>
   <path d="M0 660 Q300 620 600 660 T1200 640 L1200 800 L0 800 Z" fill="#1a2630"/>
   <g stroke="#6cf0b6" stroke-width="2" opacity=".35">
     <path d="M200 700 H520"/><path d="M680 730 H980"/>
   </g>`
)

// 13. 巴黎塞纳河
files['paris.svg'] = svg(
  { sky1: '#f0b8a0', sky2: '#5d6f93', water1: '#6a7d96', water2: '#2b3a52', glow: '#ffd49a' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(300, 230, 36, '#ffe0aa')}
   <path d="M0 520 L260 460 L520 520 L780 450 L1040 520 L1200 480 L1200 640 L0 640 Z" fill="#4a5870"/>
   ${eiffel(760, 610, 1.25)}
   <rect y="620" width="1200" height="180" fill="url(#water)"/>
   <g opacity=".4" fill="#ffd49a">
     <rect x="500" y="670" width="220" height="4"/><rect x="600" y="700" width="120" height="3"/><rect x="700" y="730" width="80" height="3"/>
   </g>
   <g transform="translate(0 560)">
     <rect x="80" y="-40" width="180" height="60" fill="#3d3a42"/>
     <rect x="120" y="-70" width="100" height="30" fill="#4a464e"/>
     <rect x="920" y="-55" width="200" height="75" fill="#3d3a42"/>
     <rect x="980" y="-90" width="90" height="35" fill="#4a464e"/>
   </g>
   <g fill="#f2c14e" opacity=".85">
     <rect x="110" y="-20" width="8" height="8"/><rect x="140" y="-20" width="8" height="8"/><rect x="170" y="-20" width="8" height="8"/>
     <rect x="960" y="-30" width="8" height="8"/><rect x="990" y="-30" width="8" height="8"/><rect x="1020" y="-30" width="8" height="8"/>
   </g>
   <path d="M420 650 Q520 590 620 650" fill="none" stroke="#c9c0b0" stroke-width="14"/>
   <path d="M460 650 Q520 610 580 650" fill="none" stroke="#3d3a42" stroke-width="8"/>`
)

// 14. 上海外滩
files['bund.svg'] = svg(
  { sky1: '#1d2b45', sky2: '#5a6f96', water1: '#3b4e6d', water2: '#131d2e', glow: '#f6d488' },
  `<rect width="1200" height="800" fill="url(#sky)"/>
   ${sun(260, 160, 26, '#f6e0a8')}
   <g fill="#1a2436">
     <rect x="120" y="380" width="80" height="240"/><rect x="220" y="330" width="64" height="290"/>
     <rect x="300" y="410" width="100" height="210"/><rect x="420" y="350" width="70" height="270"/>
     <rect x="510" y="300" width="90" height="320"/><rect x="620" y="370" width="70" height="250"/>
     <rect x="710" y="330" width="110" height="290"/><rect x="840" y="390" width="70" height="230"/>
     <rect x="930" y="320" width="100" height="300"/><rect x="1050" y="360" width="80" height="260"/>
   </g>
   <g transform="translate(760 620)">
     <path d="M0 -360 L18 -250 L6 -250 L6 0 L-6 0 L-6 -250 L-18 -250 Z" fill="#263a56"/>
     <circle cx="0" cy="-250" r="26" fill="#f2c14e" opacity=".9"/>
     <circle cx="0" cy="-310" r="16" fill="#f2c14e" opacity=".9"/>
     <circle cx="0" cy="-355" r="9" fill="#f2c14e" opacity=".9"/>
   </g>
   <g fill="#f2c14e" opacity=".75">
     <rect x="140" y="420" width="6" height="10"/><rect x="160" y="440" width="6" height="10"/><rect x="240" y="370" width="6" height="10"/>
     <rect x="330" y="450" width="6" height="10"/><rect x="450" y="390" width="6" height="10"/><rect x="540" y="340" width="6" height="10"/>
     <rect x="650" y="410" width="6" height="10"/><rect x="740" y="370" width="6" height="10"/><rect x="960" y="360" width="6" height="10"/>
     <rect x="1080" y="400" width="6" height="10"/>
   </g>
   <rect y="620" width="1200" height="180" fill="url(#water)"/>
   <g opacity=".35" fill="#f2c14e">
     <rect x="150" y="670" width="70" height="5"/><rect x="300" y="700" width="50" height="4"/><rect x="760" y="670" width="90" height="5"/>
     <rect x="930" y="710" width="70" height="4"/><rect x="520" y="740" width="120" height="4"/>
   </g>`
)

for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(outDir, name), content, 'utf8')
}

console.log(`generated ${Object.keys(files).length} demo illustrations in ${outDir}`)
