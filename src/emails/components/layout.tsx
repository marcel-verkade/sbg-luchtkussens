import { Body, Container, Head, Hr, Html, Link, Preview, Section, Text } from "react-email";
import type { ReactNode } from "react";
import { emailNl } from "../../lib/email/messages.nl";
import { colors, font } from "./theme";

/*
 * Shared frame for every customer email. Inline styles and table layout (via react-email)
 * so it renders the same in Gmail, Outlook (desktop + web) and Apple Mail.
 * Relative imports only: the React Email preview server bundles these files on its own.
 */
export function EmailLayout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html lang="nl" dir="ltr">
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: colors.page, margin: 0, padding: "24px 0", fontFamily: font }}>
        <Container style={{ maxWidth: 600, width: "100%", margin: "0 auto" }}>
          <Section style={{ backgroundColor: colors.navy, borderRadius: "12px 12px 0 0", padding: "20px 32px" }}>
            <Text style={{ margin: 0, color: "#ffffff", fontSize: 18, fontWeight: 700, lineHeight: "24px" }}>
              {emailNl.brand}{" "}
              <span style={{ color: colors.greenOnNavy, fontWeight: 400 }}>{emailNl.brandSuffix}</span>
            </Text>
            <Text style={{ margin: "2px 0 0", color: "#c7d0e0", fontSize: 13, lineHeight: "18px" }}>
              {emailNl.company}
            </Text>
          </Section>

          <Section style={{ backgroundColor: colors.card, padding: "32px", borderRadius: "0 0 12px 12px" }}>
            {children}

            <Hr style={{ borderColor: colors.border, margin: "32px 0 20px" }} />
            <Text style={{ margin: 0, fontSize: 15, fontWeight: 700, color: colors.text }}>
              {emailNl.contact.heading}
            </Text>
            <Text style={{ margin: "4px 0 0", fontSize: 14, lineHeight: "22px", color: colors.muted }}>
              {emailNl.contact.body}{" "}
              <Link href={emailNl.contact.url} style={{ color: colors.greenStrong, textDecoration: "underline" }}>
                {emailNl.contact.linkLabel}
              </Link>
            </Text>
          </Section>

          <Section style={{ padding: "20px 32px 0" }}>
            <Text style={{ margin: 0, fontSize: 12, lineHeight: "18px", color: colors.muted, textAlign: "center" }}>
              {emailNl.demoNotice}
            </Text>
            <Text style={{ margin: "8px 0 0", fontSize: 12, lineHeight: "18px", color: colors.muted, textAlign: "center" }}>
              {emailNl.footer}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
