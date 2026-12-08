// Development-only sample sessions for screenshots and UI work: open the dev server with
// ?demo=setup, ?demo=choices, ?demo=session or ?demo=signal. Never bundled into builds.
import { characterOptionsByCategory, emptyCharacterDraft } from '../characterData'
import type { TranscriptEntry } from '../sessionPrompt'

const seed = 'An archaeological expedition beneath a salt desert, following a staircase absent from every survey.'

const profile = {
  ...emptyCharacterDraft,
  name: 'Leyla Arden',
  fieldName: 'Tuz',
  title: 'Survey cartographer',
  archetype: 'methodical-investigator',
  origin: 'monastery-gardens',
  aptitude: 'forensic-patience',
  flaw: 'compulsive-curiosity',
  bond: 'missing-kin',
  ambition: 'publish-the-truth',
}

const transcript: TranscriptEntry[] = [
  { role: 'system', text: 'Local workspace initialized. Provider authentication will be inherited from the selected CLI.', time: '09:41:02' },
  { role: 'system', text: 'Subject profile sealed. World synthesis started.', time: '09:44:17' },
  {
    role: 'assistant',
    time: '09:44:51',
    text: `**Kayıt 01 — Merdivenin ağzı**

Tuz düzlüğü öğleden sonra beyaza değil, eski bir kemiğin sarısına çalıyor. Kamp çadırlarının gölgesi, haritada olmayan basamakların ilk üçünü yarıya kadar örtüyor. Basamaklar tuzdan değil; tuzun altından çıkan, üzerinde ince çizgiler taşıyan koyu bir taştan.

Ekibin jeoloğu Saim, kazının kenarında diz çökmüş, eldiveninin ucuyla dördüncü basamaktaki işaretleri temizliyor. Sesini alçaltıyor:

> Bunlar aşınma izi değil. Biri bunları saymış.

Aşağıdan, merdivenin karanlığından, düzenli aralıklarla hafif bir hava akımı yükseliyor. Sanki yeraltında bir şey nefes alıyor. Telsizde kamp şefi Mirela'nın sesi cızırtıyla geliyor: gün batmadan kimse ikinci sahanlığın altına inmeyecek.`,
  },
  { role: 'operator', text: 'Dördüncü basamaktaki çizgileri defterime kopyalayıp önceki sayfalardaki işaretlerle karşılaştırıyorum.', time: '09:47:03' },
  {
    role: 'assistant',
    time: '09:47:40',
    text: `Kurşun kalem tuz tozunda kayıyor ama çizgiler sabırla kâğıda geçiyor: yedi kısa çentik, bir uzun yarık, sonra yine yedi. Defterin önceki sayfalarında, manastır bahçelerindeki sulama taşlarından kopyaladığın düzene tıpatıp benziyor; yalnızca sıra tersine.

Saim omzunun üstünden bakıyor, bir süre susuyor. "Tersine sayıyorsa," diyor sonunda, "aşağıda bir yerde sıfıra varıyor demektir."

Rüzgâr dönüyor. Merdivenden yükselen hava bu kez sıcak ve hafifçe demir kokuyor.`,
  },
  { role: 'operator', text: 'Mirela görmeden ikinci sahanlığa kadar inip aşağıdaki sesi dinlemeye çalışıyorum.', time: '09:49:12' },
]

const signalReply: TranscriptEntry = {
  role: 'assistant',
  time: '09:49:44',
  text: `Basamaklar beklediğinden dik. Her adımda tuz kabuğu çatırdıyor ve sesin yukarıya, kampa doğru taşındığını hissediyorsun. İkinci sahanlığa iki basamak kala, Mirela'nın çadırının fermuarı açılıyor.

Aşağıdaki ses artık daha net: metal üstünde metal, ağır ve sabırlı. Durup dinlemek mi, yoksa görülmeden geri çekilmek mi — ikisi de bir sonraki birkaç saniyeye bağlı.

Bu girişimin sonucu belirsiz. Devam etmek için bir çözümleme sinyali üretin.`,
}

const resolved: TranscriptEntry = {
  role: 'assistant',
  time: '09:50:31',
  text: `**Çözümleme: 14 — Sessizce iniyorsun; Mirela seni görmüyor ama Saim görüyor.**

Sahanlığın soğuk taşına sırtını dayadığında ses netleşiyor: biri, çok aşağıda, bir zinciri halka halka çekiyor. Her çekişte merdivenin nefesi değişiyor.

Yukarıda Saim kazının ağzında durmuş, sana bakıyor. Bir şey söylemiyor. Sadece elini kaldırıp yedi parmağını gösteriyor, sonra bir tane daha.`,
}

export function demoSession(name: string) {
  const base = { provider: 'claude', scenario: seed, profile, generatedOptions: characterOptionsByCategory }
  if (name === 'setup') return { provider: 'claude', scenario: seed, profile: { ...emptyCharacterDraft, name: 'Leyla Arden' } }
  if (name === 'choices') return { ...base, profile: { ...profile, archetype: 'methodical-investigator', origin: '', aptitude: '', flaw: '', bond: '', ambition: '' }, setupStep: 1 }
  if (name === 'signal') return { ...base, profileConfirmed: true, transcript: [...transcript, signalReply], awaitingSignal: true }
  return { ...base, profileConfirmed: true, transcript: [...transcript, signalReply, resolved], lastSignal: 14 }
}
