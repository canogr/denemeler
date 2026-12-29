const fs=require('fs');const src=fs.readFileSync(__dirname+'/widget.js','utf8');
const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'x':any,apply:()=>any});
const names=['Modifier','ColorProvider','FontWeight','Alignment','Arrangement','FontFamily','Color','RoundedCornerShape'];
const F=new Function(...names,'let widget;'+src.replace(/^widget = /m,'widget = ')+';return{widget,uyari,siradaki,simdi,kalanDers,acik,PLAN,DERS,HAFTA,gunun,tatil,DAY,gun,ESLE,satir}')(...names.map(()=>any));
const {widget,uyari,siradaki,simdi,kalanDers,acik,gun,PLAN,DAY,gunun}=F;
let st=JSON.parse(JSON.stringify(widget.initialState)),ok=0,bad=0;
const T=x=>Date.parse(x+':00+03:00');const ctx=x=>({state:st,size:'large',now:T(x)});
const eq=(a,b,n)=>{JSON.stringify(a)===JSON.stringify(b)?ok++:(bad++,console.log('HATA',n,'->',a,'beklenen',b))};
const ekle=(x,g,d,p)=>{const c=ctx(x),A=widget.actions;A.form(c,{});A.sec(c,{k:'g',x:g});A.sec(c,{k:'d',x:d});A.sec(c,{k:'p',x:p});A.kaydet(c)};
const u=(x)=>uyari(st,siradaki(T(x)),simdi(T(x)));const n=(c,x)=>{const t=simdi(T(x)),L=acik(st,t);return kalanDers(L,c,L.find(e=>true),t)};
const s0='2026-12-29T17:00';
eq(u(s0),null,'sınav yok');
// 6lar: 12 Ocak Salı 3. ders. 6-B: 31 Aralık 2,3 (2), 5 Ocak 3,4 (2), 7 Ocak 2,3 (2) =6. 6-D: 4 Oca 2; 5 Oca 1,2; 8 Oca 5; 11 Oca 2; 12 Oca 1,2 =7 
ekle(s0,'6',gun(2027,1,12),3);
eq(st.sinavlar.length,1,'kayıt');eq(n('B6',s0),6,'6-B');eq(n('D6',s0),7,'6-D');eq(u(s0),'(Sınava 6 ders kaldı!)','başlık');
eq(u('2026-12-31T09:30'),'(Sınava 6 ders kaldı!)','süren ders bitmedi');eq(u('2026-12-31T10:05'),'(Sınava 5 ders kaldı!)','biten ders');
eq(u('2026-12-31T12:00'),null,'8-D Ahlak etkilenmez');
eq(u('2027-01-07T11:00')===null,true,'8-D ahlak');
eq(uyari(st,gunun(gun(2027,1,12)).find(l=>l.sinif==='6-B'),simdi(T('2027-01-07T11:05'))),'(Sıradaki ders sınav!)','6-B kalmadı');
eq(u('2027-01-12T09:15'),'(Sınava 1 ders kaldı!)','6-D son ders');
eq(u('2027-01-12T10:05'),'(Sıradaki ders sınav!)','teneffüs');eq(u('2027-01-12T10:25'),'(SINAV ŞİMDİ!)','sınav anı');
eq(uyari(st,siradaki(T('2027-01-12T11:05')),simdi(T('2027-01-12T11:05'))),null,'sınav bitti');
// tatil: 8ler 9 Şubat Salı 5; 8-D 25 Oca-5 Şub yok
st=JSON.parse(JSON.stringify(widget.initialState));ekle('2027-01-22T15:00','8',gun(2027,2,9),5);
eq(n('D8','2027-01-22T15:00'),0,'8-D tatil');eq(n('C8','2027-01-22T15:00'),2,'8-C tatil');
eq(uyari(st,siradaki(T('2027-01-22T15:05')),simdi(T('2027-01-22T15:05'))),null,'DYK sayaç yok');
// ortak sınav, öğretmenin dersi olmayan saat (Çarşamba 3)
st=JSON.parse(JSON.stringify(widget.initialState));ekle('2027-01-04T08:00','T',gun(2027,1,6),3);
eq(['B6','D6','F7','C8','D8'].map(c=>n(c,'2027-01-04T08:00')),[2,3,2,2,2],'ortak');
ekle('2027-01-04T08:00','S',gun(2027,1,14),5);eq(st.sinavlar.length,2,'iki sınav');
{const t=simdi(T('2027-01-04T08:00')),L=acik(st,t),e=L.find(x=>x.g==='S');eq(['AH','TY'].map(c=>kalanDers(L,c,e,t)),[3,2],'seçmeli')}
// düzenle, sil, geri al
{const c=ctx('2027-01-04T08:00'),A=widget.actions,id=st.sinavlar.find(e=>e.g==='S').id;A.form(c,{id});eq(st.ekran.large.p,5,'düzenle dolu');A.sec(c,{k:'p',x:7});A.kaydet(c);eq(st.sinavlar.find(e=>e.id===id).p,7,'düzenlendi');eq(st.sinavlar.length,2,'kopya yok');A.sil(c,{id});eq(st.sinavlar.length,1,'silindi');A.geriAl(c);eq(st.sinavlar.length,2,'geri alındı')}
// geçmiş saat kaydedilemez, timeline
{const c=ctx('2027-01-04T12:00'),A=widget.actions,m=st.sinavlar.length;A.form(c,{});A.sec(c,{k:'g',x:'7'});A.sec(c,{k:'d',x:gun(2027,1,4)});A.sec(c,{k:'p',x:2});A.kaydet(c);eq(st.sinavlar.length,m,'geçmiş saat');const tl=widget.timeline(ctx('2027-01-05T15:00'));eq(tl.some(e=>e.at===T('2027-01-06T10:20')+1000),true,'timeline sınav');eq(tl.length<=32,true,'tl')}
const bos=Object.entries(PLAN.o).filter(([k,v])=>v[2].length<2);eq(bos.length,0,'adımsız '+bos.map(x=>x[0]));
const kon=new Set(Object.values(PLAN.o).map(v=>v[0]));for(const k of kon){const e=F.ESLE.find(([r])=>r.test(k));if(!e||0)console.log('kitap:',k)}
console.log(['fen6','fen7','fen8'].map(g=>[...new Set(Object.values(PLAN[g]).flat().filter(k=>PLAN.o[k]).map(k=>PLAN.o[k][0]))].map(k=>k+'→'+F.ESLE.find(([r])=>r.test(k))?.[1]).join('; ')).join('\n'));
console.log('geçti',ok,'hata',bad);
