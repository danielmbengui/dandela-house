"use client";

import { Box, Stack, Typography } from "@mui/material";

/**
 * @param {{
 *   addressLine?: string,
 *   addressLines?: string[],
 *   country?: { code: string, name: string, flag: string }|null,
 *   multiline?: boolean,
 * }} props
 */
export default function VitrineAddress({
  addressLine = "",
  addressLines = [],
  country = null,
  multiline = true,
}) {
  const hasStructured = multiline && (addressLines.length > 0 || country);

  if (!hasStructured) {
    return (
      <Typography component="div" sx={{ lineHeight: 1.6 }}>
        {addressLine}
      </Typography>
    );
  }

  return (
    <Stack spacing={0.35} sx={{ lineHeight: 1.6 }}>
      {addressLines.map((line) => (
        <Typography key={line} component="div">
          {line}
        </Typography>
      ))}
      {country ? (
        <Typography component="div" sx={{ fontWeight: 500, mt: addressLines.length ? 0.5 : 0 }}>
          {country.name}
          <Box component="span" sx={{ ml: 0.75 }} aria-hidden>
            {country.flag}
          </Box>
        </Typography>
      ) : null}
    </Stack>
  );
}