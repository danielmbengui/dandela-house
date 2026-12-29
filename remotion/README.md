# Vidéo promotionnelle DANDELA House (Remotion)

Présentation cinématique en **français**, configurable sans modifier les composants React.

## Commandes

| Script | Description |
|--------|-------------|
| `npm run remotion:studio` | Prévisualisation Remotion Studio |
| `npm run remotion:render` | Export MP4 vertical 1080×1920 (H.264) |
| `npm run remotion:render:16x9` | Variante paysage 1920×1080 |
| `npm run remotion:render:1x1` | Variante carré 1080×1080 |
| `npm run remotion:render:all` | Les trois exports dans `out/remotion/` |

## Structure

```
remotion/
  dandela/
    config/          # timing, formats, textes & médias (presentation.fr.ts)
    components/      # AnimatedImage, CinematicText, etc.
    DandelaPresentation.tsx
  Root.tsx
  index.ts
```

## Modifier textes ou images

Éditer **`remotion/dandela/config/presentation.fr.ts`** uniquement.

Les fichiers médias sont servis depuis **`public/`** (voir `remotion.config.ts`).

## Musique

Piste actuelle : `public/remotion/audio/dandela-afrobeat.mp3` (Mixkit — détails dans `public/remotion/audio/LICENSE.md`). Pour changer de morceau, éditer `music.src` dans `presentation.fr.ts`.

## Spécifications

- 45 s · 30 FPS · compositions 9:16 (principal), 16:9 et 1:1
- Export : `remotion render` (codec H.264 par défaut du CLI)

## Film « chambres » (`DandelaRooms`)

62 s · 1080×1920 · PT, FR, EN. Les 5 vidéos des chambres sont lues depuis leurs URL en BDD, les photos depuis `public/images/website/`. Textes, URL et passages choisis : `remotion/rooms/roomsFilm.config.ts`.

Export : `npm run remotion:render:rooms:pt` (ou `:fr`, `:en`).

Le site utilise une version 720p allégée (`public/videos/dandela-chambres-{pt,fr,en}.mp4`). Après un nouvel export, la refaire avec ffmpeg :
`-vf scale=720:1280 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a copy -movflags +faststart`

### macOS antérieur à 15

Les binaires de Remotion 4.0.534 ne démarrent pas. `remotion.config.ts` utilise ceux de `out/remotion-bin/` s'ils existent :

```bash
mkdir -p out/remotion-bin
curl -sL "$(npm view @remotion/compositor-darwin-x64@4.0.400 dist.tarball)" | tar xz --strip-components=1 -C out/remotion-bin
```
