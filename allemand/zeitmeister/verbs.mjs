import {original,additions} from './source.mjs';

// Infinitive, third person present, third person preterite, participle, auxiliary,
// detachable prefix, and conjugation class. A blank present form uses a weak pattern.
const morphology = `
sein|ist|war|gewesen|sein||special
haben|hat|hatte|gehabt|haben||special
werden|wird|wurde|geworden|sein||special
können|kann|konnte|gekonnt|haben||modal
müssen|muss|musste|gemusst|haben||modal
sagen||sagte|gesagt
machen||machte|gemacht
geben|gibt|gab|gegeben|haben||strong
kommen||kam|gekommen|sein||strong
sollen|soll|sollte|gesollt|haben||modal
wollen|will|wollte|gewollt|haben||modal
gehen||ging|gegangen|sein||strong
wissen|weiss|wusste|gewusst|haben||special
sehen|sieht|sah|gesehen|haben||strong
lassen|lässt|liess|gelassen|haben||strong
stehen||stand|gestanden|haben/sein||strong
finden||fand|gefunden|haben||strong
bleiben||blieb|geblieben|sein||strong
liegen||lag|gelegen|haben/sein||strong
heissen||hiess|geheissen|haben||strong
denken||dachte|gedacht|haben||mixed
nehmen|nimmt|nahm|genommen|haben||strong
tun|tut|tat|getan|haben||strong
dürfen|darf|durfte|gedurft|haben||modal
glauben||glaubte|geglaubt
halten|hält|hielt|gehalten|haben||strong
nennen||nannte|genannt|haben||mixed
mögen|mag|mochte|gemocht|haben||modal
zeigen||zeigte|gezeigt
führen||führte|geführt
sprechen|spricht|sprach|gesprochen|haben||strong
bringen||brachte|gebracht|haben||mixed
leben||lebte|gelebt
fahren|fährt|fuhr|gefahren|sein/haben||strong
meinen||meinte|gemeint
fragen||fragte|gefragt
kennen||kannte|gekannt|haben||mixed
gelten|gilt|galt|gegolten|haben||strong
stellen||stellte|gestellt
spielen||spielte|gespielt
arbeiten||arbeitete|gearbeitet
brauchen||brauchte|gebraucht
folgen||folgte|gefolgt|sein
lernen||lernte|gelernt
bestehen||bestand|bestanden|haben||strong
verstehen||verstand|verstanden|haben||strong
setzen||setzte|gesetzt
bekommen||bekam|bekommen|haben||strong
beginnen||begann|begonnen|haben||strong
erzählen||erzählte|erzählt
versuchen||versuchte|versucht
schreiben||schrieb|geschrieben|haben||strong
laufen|läuft|lief|gelaufen|sein||strong
erklären||erklärte|erklärt
entsprechen|entspricht|entsprach|entsprochen|haben||strong
sitzen||sass|gesessen|haben/sein||strong
ziehen||zog|gezogen|haben/sein||strong
scheinen||schien|geschienen|haben||strong
fallen|fällt|fiel|gefallen|sein||strong
gehören||gehörte|gehört
entstehen||entstand|entstanden|sein||strong
erhalten|erhält|erhielt|erhalten|haben||strong
treffen|trifft|traf|getroffen|haben||strong
suchen||suchte|gesucht
legen||legte|gelegt
vorstellen||stellte|vorgestellt|haben|vor
handeln||handelte|gehandelt
erreichen||erreichte|erreicht
tragen|trägt|trug|getragen|haben||strong
schaffen||schaffte|geschafft
lesen|liest|las|gelesen|haben||strong
verlieren||verlor|verloren|haben||strong
darstellen||stellte|dargestellt|haben|dar
erkennen||erkannte|erkannt|haben||mixed
entwickeln||entwickelte|entwickelt
reden||redete|geredet
aussehen|sieht|sah|ausgesehen|haben|aus|strong
erscheinen||erschien|erschienen|sein||strong
bilden||bildete|gebildet
anfangen|fängt|fing|angefangen|haben|an|strong
erwarten||erwartete|erwartet
wohnen||wohnte|gewohnt
betreffen|betrifft|betraf|betroffen|haben||strong
warten||wartete|gewartet
vergehen||verging|vergangen|sein||strong
helfen|hilft|half|geholfen|haben||strong
gewinnen||gewann|gewonnen|haben||strong
schliessen||schloss|geschlossen|haben||strong
fühlen||fühlte|gefühlt
bieten||bot|geboten|haben||strong
interessieren||interessierte|interessiert
erinnern||erinnerte|erinnert
ergeben|ergibt|ergab|ergeben|haben||strong
anbieten||bot|angeboten|haben|an|strong
studieren||studierte|studiert
verbinden||verband|verbunden|haben||strong
ansehen|sieht|sah|angesehen|haben|an|strong
fehlen||fehlte|gefehlt
bedeuten||bedeutete|bedeutet
vergleichen||verglich|verglichen|haben||strong
aufstehen||stand|aufgestanden|sein|auf|strong
aufwachen||wachte|aufgewacht|sein|auf
einschlafen|schläft|schlief|eingeschlafen|sein|ein|strong
anziehen||zog|angezogen|haben|an|strong
ausziehen||zog|ausgezogen|haben/sein|aus|strong
aufräumen||räumte|aufgeräumt|haben|auf
einkaufen||kaufte|eingekauft|haben|ein
fernsehen|sieht|sah|ferngesehen|haben|fern|strong
vorbereiten||bereitete|vorbereitet|haben|vor
aufmachen||machte|aufgemacht|haben|auf
zumachen||machte|zugemacht|haben|zu
abfahren|fährt|fuhr|abgefahren|sein|ab|strong
ankommen||kam|angekommen|sein|an|strong
einsteigen||stieg|eingestiegen|sein|ein|strong
aussteigen||stieg|ausgestiegen|sein|aus|strong
umsteigen||stieg|umgestiegen|sein|um|strong
mitkommen||kam|mitgekommen|sein|mit|strong
zurückkommen||kam|zurückgekommen|sein|zurück|strong
abholen||holte|abgeholt|haben|ab
mitbringen||brachte|mitgebracht|haben|mit|mixed
mitnehmen|nimmt|nahm|mitgenommen|haben|mit|strong
anrufen||rief|angerufen|haben|an|strong
zuhören||hörte|zugehört|haben|zu
aufpassen||passte|aufgepasst|haben|auf
aufschreiben||schrieb|aufgeschrieben|haben|auf|strong
abschreiben||schrieb|abgeschrieben|haben|ab|strong
nachfragen||fragte|nachgefragt|haben|nach
mitmachen||machte|mitgemacht|haben|mit
kennenlernen||lernte|kennengelernt|haben|kennen
aufhören||hörte|aufgehört|haben|auf
`.trim().split('\n').map(row=>row.split('|'));
const translations = new Map([...original,...additions.map(([base,fr])=>[base,fr])]);
const corrected = {legen:'poser à plat / coucher quelqu’un',setzen:'poser / asseoir quelqu’un',schaffen:'réussir / créer selon la conjugaison',
 fehlen:'manquer / être absent',nennen:'nommer / donner comme nom',entwickeln:'développer',erinnern:'rappeler à quelqu’un',vergehen:'s’écouler',ergeben:'donner comme résultat'};
const specialPresent = {
 sein:'bin bist ist sind seid sind',haben:'habe hast hat haben habt haben',
 werden:'werde wirst wird werden werdet werden',wissen:'weiss weisst weiss wissen wisst wissen',
 nehmen:'nehme nimmst nimmt nehmen nehmt nehmen', tun:'tue tust tut tun tut tun',
 halten:'halte hältst hält halten haltet halten',gelten:'gelte giltst gilt gelten geltet gelten',
 treten:'trete trittst tritt treten tretet treten', lesen:'lese liest liest lesen lest lesen',
 lassen:'lasse lässt lässt lassen lasst lassen', handeln:'handle handelst handelt handeln handelt handeln',entwickeln:'entwickle entwickelst entwickelt entwickeln entwickelt entwickeln'
};
const specialPast={sein:'war warst war waren wart waren',werden:'wurde wurdest wurde wurden wurdet wurden'};
export const pronouns=['ich','du','er','wir','ihr','sie'];
export const names=['Faible','Fort','Mixte','Modal','Particulier'];
export const labels={weak:names[0],strong:names[1],mixed:names[2],modal:names[3],special:names[4]};
const sibilant=stem=>/[sxz]$/.test(stem);
const eszett=new Map(Object.entries({
 heissen:'heißen',heisse:'heiße',heisst:'heißt',hiess:'hieß',hiessest:'hießest',hiessen:'hießen',hiesst:'hießt',geheissen:'geheißen',
 weiss:'weiß',weisst:'weißt',liess:'ließ',liessest:'ließest',liessen:'ließen',liesst:'ließt',
 sass:'saß',sassest:'saßest',sassen:'saßen',sasst:'saßt',
 schliessen:'schließen',schliesse:'schließe',schliesst:'schließt',gross:'groß',grosse:'große',grossen:'großen',grosser:'großer',grosses:'großes',grossmutter:'großmutter',fussball:'fußball',strasse:'straße',strassen:'straßen'
}));
export const orthography=word=>eszett.get(word.toLowerCase())??word;
function present(base,shown,type){
 if(specialPresent[base])return specialPresent[base].split(' ');
 const stem=base.replace(base.endsWith('eln')||base.endsWith('ern')?/n$/:/en$/,'');
 if(type==='modal')return [shown,shown+(sibilant(shown)?'t':'st'),shown,base,stem+'t',base];
 const insert= /[dt]$/.test(stem)||base==='öffnen'||base==='bilden';
 const third=shown||(stem+(insert?'et':'t'));
 const second=shown?shown.replace(/t$/,'')+(/(?:s|ss|z)t$/.test(shown)?'t':'st'):stem+(insert?'est':sibilant(stem)?'t':'st');
 return [stem+'e',second,third,base,stem+(insert?'et':'t'),base];
}
const explicitSecond={lass:'lässt',les:'liest',halt:'hältst',gelt:'giltst',erhalt:'erhältst',betreff:'betriffst'};
function preterite(base,one,type){
 if(specialPast[base])return specialPast[base].split(' ');
 if(['weak','mixed','special','modal'].includes(type))return [one,one+'st',one,one+'n',one+'t',one+'n'];
 return [one,one+(/[dtsxz]$/.test(one)?'est':'st'),one,one+'en',one+(/[td]$/.test(one)?'et':'t'),one+'en'];
}
export const verbs=morphology.map(([id,shown,past,part,aux='haben',particle='',type='weak'],index)=>{
 const bare=id.slice(particle.length);
 const forms=present(bare,shown,type);
 const stem=bare.slice(0,-2);
 if(explicitSecond[stem])forms[1]=explicitSecond[stem];
 if(bare==='sitzen')forms[1]='sitzt';
 if(bare==='laufen')forms[1]='läufst';
 if(bare==='fahren')forms[1]='fährst';
 if(bare==='vergleichen')forms[1]='vergleichst';
 if(bare==='finden')forms[1]='findest';
 if(bare==='vorbereiten')forms[1]='bereitest';
 return {id,fr:corrected[id]??translations.get(id),rank:index<100?index+1:null,type,particle,
  present:forms,past:preterite(bare,past,type),part,aux:aux.split('/'),
  inseparable:!particle?id.match(/^(be|emp|ent|er|ge|miss|ver|zer)(?=.{4})/)?.[0]??'':'',
  variants:id==='schaffen'?[{sense:'créer',past:['schuf','schufst','schuf','schufen','schuft','schufen'],part:'geschaffen',aux:['haben']}]:[],
  shift:Boolean(shown)&&!['modal','special'].includes(type)};
});
export const byId=Object.fromEntries(verbs.map(v=>[v.id,v]));
export const persons=['ich','du','er','wir','ihr','sie (pl.)'];
export const displayForm=(v,key,i)=>v[key][i]+(v.particle?' '+v.particle:'');
