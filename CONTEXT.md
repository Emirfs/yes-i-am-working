# yes-i-am-working — proje haritasi
Durum: AKTIF
Yigin: Electron + React 19 + TypeScript, Vite ile derlenir. Hedef: masaustu
(Windows gelistirme ortami). Node.js 24 LTS veya uzeri.

Gorunen yuzu bir AI arastirma ve kod analizi tezgahi olan masaustu uygulamasi.
Altta ise secilen **yerel AI CLI'si** surukleyici bir Turkce metin anlatisi
uretip surdurur.

Saglayici kimlik dogrulamasi kurulu CLI'nin kendi abonelik oturumuna aittir;
uygulama saglayici kimlik bilgisi okumaz veya saklamaz. API anahtari gerekmez.

## SU AN
Canli dosya: <DOLDURULACAK>
Nerede kaldik: <DOLDURULACAK>
Siradaki: - [ ] <DOLDURULACAK>

Dal: `main`. Son commit 2026-09-03 (gitignore duzeni).

## Calistirma
| Komut | Ne yapar |
|---|---|
| `npm install` | Bagimliliklari kurar |
| `npm run dev` | Vite + Electron'u birlikte baslatir (gelistirme) |
| `npm run dev:web` | Yalnizca tarayici tarafi |
| `npm run build` | `tsc -b` + Vite ile uretim derlemesi |
| `npm start` | Derlenmis uygulamayi Electron ile calistirir |
| `npm run lint` | oxlint |

## Dosyalar
| Dosya | Is |
|---|---|
| `electron/main.cjs` | Ana surec: izin verilenler listesindeki saglayici surecini calistirir, cevabi ayristirir |
| `electron/preload.cjs` | Renderer'a acilan dar IPC koprusu |
| `src/main.tsx`, `App.tsx` | React renderer girisi ve tezgah arayuzu |
| `src/CharacterSetup.tsx` | Karakter/senaryo kurulum ekrani |
| `src/ObservationContent.tsx` | Uretilen anlatinin gosterildigi govde |
| `src/characterData.ts`, `aiCharacterOptions.ts` | Karakter ve saglayici secenek tanimlari |
| `src/*.css` | Tezgah, okunabilirlik, profil ve cozunurluk stilleri |
| `vite.config.ts`, `tsconfig*.json` | Derleme yapilandirmasi |
| `docs/images/` | README ekran goruntuleri (Vite renderer, headless tarayici) |
| `dist/` | Uretilen renderer ciktisi — commitlenmez |
| `AGENTS.md` / `CLAUDE.md` | Depo calisma kurallari |

## Saglayicilar
| Saglayici | Cagri sekli |
|---|---|
| OpenAI Codex CLI | `codex exec` |
| Claude Code | print modu |
| Google Antigravity | `agy` print modu |

En az bir saglayici CLI'si kurulu ve oturum acmis olmalidir.

## Bagimliliklar
- React 19, Electron 40, Vite 8, TypeScript 6, oxlint.
- Calisma zamaninda: `codex`, `claude` veya `agy` binary'lerinden en az biri.

## Dikkat
- **Renderer'in dogrudan Node.js erisimi yoktur**; her sey `preload.cjs`
  uzerindeki dar IPC koprusunden gecer.
- Saglayici surecleri **kabuk olmadan** ve salt-okunur / plan / sandbox
  modlarinda calistirilir. Bu kisit gevsetilmez.
- Saglayici listesi izin verilenler listesidir; yeni bir CLI eklemek
  `electron/main.cjs` icinde acik bir karardir.
- `dist/` uretilen ciktidir, asla commitlenmez.
