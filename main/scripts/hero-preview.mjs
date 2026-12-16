// Regenerate the inline, one-bit first paint with node scripts/hero-preview.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { openingPoints } from '../public/motion/render.js';

const size=320, stride=size/8+1;
const pixels=Buffer.alloc(stride*size);
const points=openingPoints(18000);
for(let i=0;i<points.length;i+=4){
  if(points[i+3]<.18)continue;
  const x=Math.floor((points[i]+1)*size/2), y=Math.floor((points[i+1]+1)*size/2);
  if(x<0||y<0||x>=size||y>=size)continue;
  pixels[y*stride+1+(x>>3)]|=128>>(x&7);
}
function word(x){
  const b=Buffer.alloc(4);
  b.writeUInt32BE(x);
  return b;
}
function chunk(name,body){
  const bytes=Buffer.concat([Buffer.from(name),body]);
  return Buffer.concat([word(body.length),bytes,word(crc32(bytes))]);
}
const png=Buffer.concat([
  Buffer.from('89504e470d0a1a0a','hex'),
  chunk('IHDR',Buffer.concat([word(size),word(size),Buffer.from([1,3,0,0,0])])),
  chunk('PLTE',Buffer.from([0,0,0,223,236,255])),
  chunk('tRNS',Buffer.from([0,255])),
  chunk('IDAT',deflateSync(pixels,{level:9})),
  chunk('IEND',Buffer.alloc(0))
]);
const page=new URL('../public/motion/index.html',import.meta.url);
const html=readFileSync(page,'utf8');
writeFileSync(page,html.replace(/(<img class="first-light" src=")[^"]*"/,
  '$1data:image/png;base64,'+png.toString('base64')+'"'));
console.log('Embedded '+png.length+' bytes');
