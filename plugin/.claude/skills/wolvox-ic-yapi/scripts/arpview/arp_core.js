/* ============================================================================
   arp_core.js — Wolvox .arp (QuickReport / Delphi TPF0 binary DFM)
   OKUMA + YAZMA cekirdegi. Hem tarayici (window.ARP) hem Node (module.exports).

   Yazma stratejisi — GUVENLI ROUND-TRIP:
   - Parser her ozelligin HAM baytlarini (type+data) da saklar (praw) + tipini (ptype) + sirasini (porder).
   - serialize(): degismeyen her ozellik HAM baytiyla aynen yazilir -> Wolvox birebir acar.
   - Sadece DUZENLENEN ozellik (dirty) yeniden kodlanir (geometri, DataField, Hint, Caption, font, hizalama).
   - Yeni alan = mevcut bir TQRDBText "sablon"u klonlanir (tum ozellikleri hazir) + birkac alan degistirilir.

   Geometri: QuickReport bilesende hem px (Left/Top/Width/Height) hem Size.Values (0.1mm) tutar.
   Size.Values yaprak = [H,L,T,W]*F ; bant = [H,W]*F ; F = 25.4/9.6 = 2.6458333 (px->0.1mm).
   Tasima/boyutta HER IKISI senkron yazilir.
   ========================================================================== */
(function(){
"use strict";
const F = 25.4/9.6; // px -> 0.1mm
const td1254 = new TextDecoder("windows-1254");
const tdU16  = new TextDecoder("utf-16le");
const tdU8   = new TextDecoder("utf-8");
const te     = new TextEncoder(); // sadece UTF-8 uretir

/* ---- 80-bit extended <-> number ---- */
function ext80ToNum(b){let m=0n;for(let k=7;k>=0;k--)m=(m<<8n)|BigInt(b[k]);
  const se=b[8]|(b[9]<<8),sg=(se&0x8000)?-1:1,ex=se&0x7fff;
  if(ex===0&&m===0n)return 0;if(ex===0x7fff)return sg*Infinity;
  return sg*Number(m)*Math.pow(2,ex-16383-63);}
function numToExt80(x){const o=new Uint8Array(10);if(!x||!isFinite(x))return o;
  const sign=x<0?0x8000:0;x=Math.abs(x);
  let e=Math.floor(Math.log2(x)),mant=x/Math.pow(2,e);
  if(mant>=2){e++;mant/=2;}if(mant<1){e--;mant*=2;}
  let exp=e+16383;let m=Math.round(mant*Math.pow(2,63));
  if(m>=Math.pow(2,64)){m=Math.pow(2,63);exp++;}
  let bm=BigInt(m);for(let k=0;k<8;k++){o[k]=Number(bm&0xffn);bm>>=8n;}
  const se=(exp&0x7fff)|sign;o[8]=se&0xff;o[9]=(se>>8)&0xff;return o;}

/* ======================= PARSER ======================= */
class Reader{
  constructor(buf){this.b=new Uint8Array(buf);this.dv=new DataView(buf.buffer||buf,buf.byteOffset||0,buf.byteLength!=null?buf.byteLength:buf.length);this.i=0;}
  u8(){return this.b[this.i++];}
  i8(){const v=this.dv.getInt8(this.i);this.i++;return v;}
  i16(){const v=this.dv.getInt16(this.i,true);this.i+=2;return v;}
  i32(){const v=this.dv.getInt32(this.i,true);this.i+=4;return v;}
  i64(){const v=this.dv.getBigInt64(this.i,true);this.i+=8;return Number(v);}
  f64(){const v=this.dv.getFloat64(this.i,true);this.i+=8;return v;}
  f32(){const v=this.dv.getFloat32(this.i,true);this.i+=4;return v;}
  peek(){return this.b[this.i];}
  take(n){const v=this.b.subarray(this.i,this.i+n);this.i+=n;return v;}
  sstr(){return td1254.decode(this.take(this.u8()));}
  lstr(){return td1254.decode(this.take(this.i32()));}
  wstr(){return tdU16.decode(this.take(this.i32()*2));}
  u8str(){return tdU8.decode(this.take(this.i32()));}
  value(){
    const t=this.u8();
    switch(t){
      case 0:return null;
      case 1:{const a=[];while(this.peek()!==0)a.push(this.value());this.u8();return a;}
      case 2:return this.i8();
      case 3:return this.i16();
      case 4:return this.i32();
      case 5:return ext80ToNum(this.take(10));
      case 6:return this.sstr();
      case 7:return this.sstr();
      case 8:return false;
      case 9:return true;
      case 10:{const n=this.i32();return {bin:this.take(n).slice()};}
      case 11:{const s=new Set();for(;;){const x=this.sstr();if(x==="")break;s.add(x);}return s;}
      case 12:return this.lstr();
      case 13:return null;
      case 14:{const it=[];while(this.peek()!==0){const pk=this.peek();if(pk===2||pk===3||pk===4)this.value();
               const o={};while(this.peek()!==0){const pn=this.sstr();o[pn]=this.value();}this.u8();it.push(o);}this.u8();return it;}
      case 15:return this.f32();
      case 16:return this.i64()/10000;
      case 17:return this.f64();
      case 18:return this.wstr();
      case 19:return this.i64();
      case 20:return this.u8str();
      case 21:return this.f64();
      default:throw new Error("TValueType "+t+" @ "+(this.i-1));
    }
  }
}
function readPrefix(r){const b=r.peek();if((b&0xf0)===0xf0){const f=r.u8();if(f&0x02)r.value();return f;}return 0;}
function readObject(r){
  readPrefix(r);
  const o={cls:r.sstr(),name:r.sstr(),props:{},ptype:{},praw:{},porder:[],children:[],dirty:new Set()};
  while(r.peek()!==0){
    const pn=r.sstr();const t0=r.peek();const start=r.i;const v=r.value();
    o.porder.push(pn);o.props[pn]=v;o.ptype[pn]=t0;o.praw[pn]=r.b.slice(start,r.i);
  }
  r.u8();
  while(r.peek()!==0)o.children.push(readObject(r));
  r.u8();
  return o;
}
function parseArp(buf){
  const u=buf instanceof Uint8Array?buf:new Uint8Array(buf);
  const reps=[];const r=new Reader(u);
  const atSig=p=>u[p]===0x54&&u[p+1]===0x50&&u[p+2]===0x46&&u[p+3]===0x30;
  while(true){while(r.i+4<=u.length&&!atSig(r.i))r.i++;if(r.i+4>u.length)break;r.i+=4;
    try{reps.push(readObject(r));}catch(e){if(typeof console!=="undefined")console.warn("parse durdu:",e.message);break;}}
  return reps;
}

/* ======================= YAZICI ======================= */
class Buf{
  constructor(){this.a=[];}
  byte(n){this.a.push(n&0xff);return this;}
  bytes(arr){for(let k=0;k<arr.length;k++)this.a.push(arr[k]&0xff);return this;}
  i32(n){this.a.push(n&0xff,(n>>8)&0xff,(n>>16)&0xff,(n>>24)&0xff);return this;}
  sstr(s){const u=te.encode(s);this.byte(u.length);this.bytes(u);return this;} // isim/sinif (ASCII)
  out(){return new Uint8Array(this.a);}
}
function encInt(n){const b=new Buf();
  if(n>=-128&&n<=127)b.byte(2).byte(n<0?n+256:n);
  else if(n>=-32768&&n<=32767)b.byte(3).byte(n&0xff).byte((n>>8)&0xff);
  else b.byte(4).i32(n);
  return b.out();}
function encExt(x){const b=new Buf();b.byte(5).bytes(numToExt80(x));return b.out();}
function encExtList(arr){const b=new Buf();b.byte(1);for(const x of arr)b.bytes(encExt(x));b.byte(0);return b.out();}
function encStr(s,t){const u=te.encode(s);const ascii=u.every(x=>x<128);const b=new Buf();
  if(t===7){b.byte(7).byte(u.length).bytes(u);return b.out();}                 // ident
  if(ascii&&u.length<256&&(t===6||t===7||t===undefined)){b.byte(6).byte(u.length).bytes(u);return b.out();}
  if(ascii&&t===12){b.byte(12).i32(u.length).bytes(u);return b.out();}
  b.byte(20).i32(u.length).bytes(u);return b.out();                           // UTF-8 (Turkce guvenli)
}
function encSet(set){const b=new Buf();b.byte(11);for(const x of set){b.byte(x.length).bytes(te.encode(x));}b.byte(0);return b.out();}
function encBool(v){return new Uint8Array([v?9:8]);}
function encValue(name,t,v){
  if(name==="Size.Values"&&Array.isArray(v))return encExtList(v);
  if(typeof v==="boolean")return encBool(v);
  if(typeof v==="number")return Number.isInteger(v)&&(t===2||t===3||t===4||t===undefined)?encInt(v):encExt(v);
  if(typeof v==="string")return encStr(v,t);
  if(v instanceof Set)return encSet(v);
  if(Array.isArray(v))return encExtList(v); // ext list varsayilan
  throw new Error("encValue: desteklenmeyen "+name);
}
function writeObj(obj,buf){
  buf.sstr(obj.cls).sstr(obj.name);
  for(const k of obj.porder){
    buf.sstr(k);
    if(obj.dirty&&obj.dirty.has(k)){try{buf.bytes(encValue(k,obj.ptype[k],obj.props[k]));}catch(e){buf.bytes(obj.praw[k]);}}
    else buf.bytes(obj.praw[k]);
  }
  buf.byte(0);
  for(const c of obj.children)writeObj(c,buf);
  buf.byte(0);
}
function serialize(reports){
  const buf=new Buf();
  for(const rep of reports){buf.byte(0x54).byte(0x50).byte(0x46).byte(0x30);writeObj(rep,buf);}
  return buf.out();
}

/* ======================= DUZENLEME YARDIMCILARI ======================= */
function setProp(obj,name,value,type){
  if(!(name in obj.props)&&!obj.porder.includes(name))obj.porder.push(name);
  obj.props[name]=value;if(type!=null)obj.ptype[name]=type;obj.dirty.add(name);
}
function isBandObj(o){return /Band$/.test(o.cls)||/SubDetail/.test(o.cls)||/Group(Header|Footer)/.test(o.cls)||/ChildBand/.test(o.cls);}
function setGeom(obj,g){ // g:{Left,Top,Width,Height} (eksikler korunur)
  const L=g.Left!=null?Math.round(g.Left):geti(obj,"Left");
  const T=g.Top !=null?Math.round(g.Top ):geti(obj,"Top");
  const W=g.Width !=null?Math.round(g.Width ):geti(obj,"Width");
  const H=g.Height!=null?Math.round(g.Height):geti(obj,"Height");
  setProp(obj,"Left",L,obj.ptype.Left);setProp(obj,"Top",T,obj.ptype.Top);
  setProp(obj,"Width",W,obj.ptype.Width);setProp(obj,"Height",H,obj.ptype.Height);
  if("Size.Values" in obj.props){
    const sv=isBandObj(obj)?[H*F,W*F]:[H*F,L*F,T*F,W*F];
    setProp(obj,"Size.Values",sv,1);
  }
}
function geti(o,k,d){const n=Math.round(Number(o.props[k]));return Number.isFinite(n)?n:(d||0);}

function cloneObj(o){
  const n={cls:o.cls,name:o.name,props:{},ptype:{},praw:{},porder:o.porder.slice(),children:[],dirty:new Set()};
  for(const k of o.porder){n.props[k]=o.props[k];n.ptype[k]=o.ptype[k];n.praw[k]=o.praw[k];}
  return n;
}
// rapordaki ilk TQRDBText'i sablon olarak bul (tum font/frame ozellikleri hazir gelsin)
function findTemplate(rep,cls){
  let found=null;(function w(o){for(const c of o.children){if(!found&&c.cls===cls)found=c;w(c);}})(rep);
  return found;
}
function uniqName(rep,base){let max=0;(function w(o){for(const c of o.children){
  const m=c.name&&c.name.match(new RegExp("^"+base+"(\\d+)$"));if(m)max=Math.max(max,+m[1]);w(c);}})(rep);
  return base+(max+1);}

// Yeni DB alani ekle: sablonu klonla, konum + DataField + Hint degistir
function newField(rep,ds,field,grup,geom){
  const tpl=findTemplate(rep,"TQRDBText");
  if(!tpl)return null;
  const o=cloneObj(tpl);
  o.name=uniqName(rep,"QRDBText");o.dirty.add("$name");
  setProp(o,"DataField",ds+"."+field,o.ptype.DataField!=null?o.ptype.DataField:6);
  setProp(o,"Hint","DATASET="+ds+"\r\nGRUPADI="+(grup||ds)+"\r\nDATAFIELD="+field+"\r\n",o.ptype.Hint!=null?o.ptype.Hint:6);
  setGeom(o,geom);
  return o;
}
// Yeni sabit etiket ekle (TQRLabel sablonundan)
function newLabel(rep,caption,geom){
  let tpl=findTemplate(rep,"TQRLabel")||findTemplate(rep,"TQRDBText");
  if(!tpl)return null;const o=cloneObj(tpl);o.cls="TQRLabel";
  o.name=uniqName(rep,"QRLabel");
  if("DataField" in o.props){const idx=o.porder.indexOf("DataField");if(idx>=0)o.porder.splice(idx,1);delete o.props.DataField;delete o.praw.DataField;}
  setProp(o,"Caption",caption,o.ptype.Caption!=null?o.ptype.Caption:20);
  setGeom(o,geom);
  return o;
}
function deleteObj(rep,target){
  (function w(o){const i=o.children.indexOf(target);if(i>=0){o.children.splice(i,1);return true;}
    for(const c of o.children)if(w(c))return true;return false;})(rep);
}
// yeni nesneyi bir banda (ya da koke) ekle
function addToBand(band,obj){band.children.push(obj);}

const API={F,parseArp,serialize,setProp,setGeom,cloneObj,findTemplate,uniqName,newField,newLabel,deleteObj,addToBand,isBandObj,ext80ToNum,numToExt80};
if(typeof module!=="undefined"&&module.exports)module.exports=API;
else if(typeof window!=="undefined")window.ARP=API;
})();
