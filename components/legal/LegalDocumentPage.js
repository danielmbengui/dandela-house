import { Box, Container, Stack, Typography } from "@mui/material";
import { Link } from "@/i18n/navigation";
import { getLegalContent } from "@/lib/legal/content";

const LEGAL_NAV = [
  { kind: "terms", href: "/legal/terms", labelKey: "relatedTerms" },
  { kind: "privacy", href: "/legal/privacy", labelKey: "relatedPrivacy" },
];

function LegalDocNav({ kind, content, sx }) {
  return (
    <Stack
      component="nav"
      aria-label={`${content.relatedTerms} · ${content.relatedPrivacy}`}
      direction="row"
      spacing={{ xs: 2, sm: 3 }}
      flexWrap="wrap"
      sx={sx}
    >
      {LEGAL_NAV.map((item) => {
        const active = kind === item.kind;
        return (
          <Box
            key={item.kind}
            component={Link}
            href={item.href}
            aria-current={active ? "page" : undefined}
            sx={{
              color: active ? "var(--primary)" : "var(--text-muted)",
              fontWeight: active ? 700 : 500,
              fontSize: 15,
              textDecoration: "none",
              borderBottom: active ? "2px solid var(--primary)" : "2px solid transparent",
              pb: 0.35,
              transition: "color 180ms ease, border-color 180ms ease",
              "&:hover": { color: "var(--primary)" },
            }}
          >
            {content[item.labelKey]}
          </Box>
        );
      })}
    </Stack>
  );
}

/**
 * @param {{ locale: string, kind: "terms" | "privacy" }} props
 */
export default function LegalDocumentPage({ locale, kind }) {
  const content = getLegalContent(locale, kind);
  if (!content) return null;

  return (
    <Container maxWidth="md" sx={{ py: { xs: 5, md: 8 }, pb: { xs: 8, md: 12 } }}>
      <Typography variant="overline" sx={{ color: "var(--primary)", letterSpacing: "0.12em" }}>
        DANDELA House
      </Typography>
      <Typography component="h1" variant="h3" sx={{ mt: 1, mb: 0.5, fontWeight: 700, letterSpacing: "-0.02em" }}>
        {content.title}
      </Typography>
      <Typography variant="body2" sx={{ color: "var(--text-muted)", mb: 2 }}>
        {content.updated}
      </Typography>

      <LegalDocNav kind={kind} content={content} sx={{ mb: 3 }} />

      <Box
        sx={{
          p: 2.25,
          mb: 4,
          borderRadius: 2,
          border: "1px dashed var(--border-strong)",
          bgcolor: "var(--surface)",
        }}
      >
        <Typography variant="body2" sx={{ color: "var(--text-muted)", lineHeight: 1.65 }}>
          {content.platformNote}
        </Typography>
        <Typography variant="caption" sx={{ display: "block", mt: 1.25, color: "var(--text-faint)" }}>
          {content.disclaimer}
        </Typography>
      </Box>

      <Typography sx={{ mb: 4, lineHeight: 1.75, fontSize: "1.05rem" }}>{content.intro}</Typography>

      <Stack component="article" spacing={4}>
        {content.sections.map((section) => (
          <Box key={section.title}>
            <Typography component="h2" variant="h6" sx={{ fontWeight: 700, mb: 1.5 }}>
              {section.title}
            </Typography>
            <Stack spacing={1.25} component="ul" sx={{ m: 0, pl: 2.25 }}>
              {section.paragraphs.map((paragraph) => (
                <Typography
                  key={paragraph}
                  component="li"
                  sx={{ color: "var(--text)", lineHeight: 1.75, pl: 0.5 }}
                >
                  {paragraph}
                </Typography>
              ))}
            </Stack>
          </Box>
        ))}
      </Stack>

      <Box sx={{ mt: 6, pt: 3, borderTop: "1px solid var(--border)" }}>
        <LegalDocNav kind={kind} content={content} />
      </Box>
    </Container>
  );
}