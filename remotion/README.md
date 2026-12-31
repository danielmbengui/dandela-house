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

## Visite guidée accueil (section « 02 / Visita guiada »)

Composition **`DandelaGuidedTour-{PT|FR|EN}-16x9`** — médias depuis la BDD (`entities_galleries` : `media=video` + photos), pas les anciens dossiers `public/images/rooms/`.

1. `npm run remotion:manifest` — génère `remotion/generated/video-tour-manifest.json` (maison, chambres, communs / services).
2. `npm run remotion:studio` — prévisualiser `DandelaGuidedTour-PT-16x9` (etc.).
3. `npm run remotion:render:site-videos` — manifest + export FR/PT/EN vers `public/videos/dandela-remotion-*.mp4` (utilisés par `VideoTourSection`).

Ajuster durées des plans : `remotion/guided-tour/guidedTour.timing.ts`. Libellés : `guidedTour.copy.ts`.

## Modifier textes ou images (ancienne présentation 16:9 statique)

Éditer **`remotion/dandela/config/presentation.build.ts`** (`DandelaPresentation-*-16x9`, toujours disponible dans le studio).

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
