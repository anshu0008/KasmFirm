import React from 'react';
import { Link } from 'react-router-dom';
import { KasmBox, KasmStack, KasmTypography } from '../../components/common/package';
import { PublicBand, PublicPage, publicH1Sx } from '../../components/layout/publicRhythm';
import { LEGAL_UPDATED, legalDocuments } from '../../content/legal';

const RELATED = [
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms of Service'],
  ['/ethics', 'ICAI Ethics Notice'],
];

function Document({ documentKey }) {
  const doc = legalDocuments[documentKey];

  return (
    <PublicPage>
      <PublicBand bleed sx={{ py: { xs: 7, sm: 8 }, borderBottom: '1px solid', borderColor: 'divider' }}>
        <KasmStack spacing={1.5} sx={{ maxWidth: 760 }}>
          <KasmTypography variant="overline" sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '0.12em' }}>
            KASM & Co.
          </KasmTypography>
          <KasmTypography component="h1" sx={{ ...publicH1Sx, fontSize: { xs: 36, sm: 44 } }}>
            {doc.title}
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 16, color: 'text.secondary', lineHeight: 1.7 }}>
            {doc.intro}
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 13, color: 'text.secondary' }}>
            Last updated {LEGAL_UPDATED}
          </KasmTypography>
        </KasmStack>
      </PublicBand>

      <KasmStack component="article" spacing={4} sx={{ maxWidth: 760, py: { xs: 2, sm: 3 } }}>
        {doc.sections.map((section) => (
          <KasmStack key={section.heading} component="section" spacing={1} aria-labelledby={`legal-${section.heading}`}>
            <KasmTypography id={`legal-${section.heading}`} component="h2" sx={{ fontSize: 22, fontWeight: 800, lineHeight: 1.3 }}>
              {section.heading}
            </KasmTypography>
            <KasmTypography sx={{ fontSize: 16, color: 'text.secondary', lineHeight: 1.75 }}>
              {section.body}
            </KasmTypography>
          </KasmStack>
        ))}

        <KasmStack direction="row" spacing={2} sx={{ flexWrap: 'wrap', pt: 1 }}>
          {RELATED.filter(([to]) => to !== `/${documentKey}`).map(([to, label]) => (
            <KasmBox
              key={to}
              component={Link}
              to={to}
              sx={{ fontSize: 14, fontWeight: 700, color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              {label}
            </KasmBox>
          ))}
          <KasmBox
            component={Link}
            to="/contact"
            sx={{ fontSize: 14, fontWeight: 700, color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
          >
            Contact
          </KasmBox>
        </KasmStack>
      </KasmStack>
    </PublicPage>
  );
}

export const Privacy = () => <Document documentKey="privacy" />;
export const Terms = () => <Document documentKey="terms" />;
export const Ethics = () => <Document documentKey="ethics" />;
