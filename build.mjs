import {copyFileSync as cp} from 'node:fs';
import sharp from 'sharp';
const f=n=>`node_modules/@fontsource/${n}-normal.woff2`;
for(const w of [400,500,600])cp(f(`barlow/files/barlow-latin-${w}`),`public/b${w}.woff2`);
for(const w of [600,700])cp(f(`barlow-condensed/files/barlow-condensed-latin-${w}`),`public/c${w}.woff2`);
const flag=await sharp('node_modules/@twemoji/svg/1f1fa-1f1f8.svg',{density:1800}).resize(880,880).png().toBuffer();
const icon=await sharp({create:{width:1024,height:1024,channels:3,background:'#fff'}}).composite([{input:flag}]).png().toBuffer();
for(const n of [180,192,512])await sharp(icon).resize(n,n).png().toFile(`public/icon-${n}.png`);
