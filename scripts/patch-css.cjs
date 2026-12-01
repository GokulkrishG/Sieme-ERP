const fs = require('fs');
let css = fs.readFileSync('src/index.css', 'utf8');

const oldStart = css.indexOf('/* Synchronized Slanted Light Beam');
const slantEnd = css.indexOf('.animate-slant-sweep-rtl');
const blockEnd = css.indexOf('\n', css.indexOf('}', slantEnd)) + 1;

if (oldStart === -1) {
  console.log('Block not found!');
  process.exit(1);
}

const newBlock = [
  '/* Slanted backslash Light Sweep ON TEXT ONLY via background-clip */',
  '/* Background-position animates right-to-left across a 115deg gradient */',
  '/* Only glyphs show the highlight — empty space stays clean */',
  '',
  '@keyframes text-sheen-bg {',
  '  0%   { background-position: 220% center; }',
  '  100% { background-position: -20% center; }',
  '}',
  '',
  '.text-sheen-line1 {',
  '  background: linear-gradient(',
  '    115deg,',
  '    transparent 0%, transparent 30%,',
  '    rgba(255,220,100,0.55) 42%, rgba(255,255,255,0.95) 50%,',
  '    rgba(255,200,80,0.55) 58%, transparent 70%, transparent 100%',
  '  );',
  '  background-size: 250% 100%;',
  '  background-clip: text;',
  '  -webkit-background-clip: text;',
  '  color: transparent;',
  '  animation: text-sheen-bg 3.6s cubic-bezier(0.4,0,0.2,1) infinite;',
  '  animation-delay: 0s;',
  '}',
  '',
  '.text-sheen-line2 {',
  '  background: linear-gradient(',
  '    115deg,',
  '    transparent 0%, transparent 30%,',
  '    rgba(255,180,60,0.6) 42%, rgba(255,255,255,0.98) 50%,',
  '    rgba(255,150,50,0.6) 58%, transparent 70%, transparent 100%',
  '  );',
  '  background-size: 250% 100%;',
  '  background-clip: text;',
  '  -webkit-background-clip: text;',
  '  color: transparent;',
  '  animation: text-sheen-bg 3.6s cubic-bezier(0.4,0,0.2,1) infinite;',
  '  animation-delay: 0.45s;',
  '}',
  '',
  '.text-sheen-line3 {',
  '  background: linear-gradient(',
  '    115deg,',
  '    transparent 0%, transparent 30%,',
  '    rgba(255,220,100,0.55) 42%, rgba(255,255,255,0.95) 50%,',
  '    rgba(255,200,80,0.55) 58%, transparent 70%, transparent 100%',
  '  );',
  '  background-size: 250% 100%;',
  '  background-clip: text;',
  '  -webkit-background-clip: text;',
  '  color: transparent;',
  '  animation: text-sheen-bg 3.6s cubic-bezier(0.4,0,0.2,1) infinite;',
  '  animation-delay: 0.9s;',
  '}',
  '',
].join('\n');

css = css.substring(0, oldStart) + newBlock + css.substring(blockEnd);
fs.writeFileSync('src/index.css', css);
const lines = css.split('\n').length;
console.log('Done! Lines:', lines);
