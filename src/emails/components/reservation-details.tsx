import { Button, Column, Img, Link, Row, Section, Text } from "react-email";
import type { CSSProperties, ReactNode } from "react";
import { emailNl } from "../../lib/email/messages.nl";
import type { ReservationView } from "../../lib/email/view";
import { colors } from "./theme";

const statusStyle: Record<ReservationView["status"], { background: string; color: string }> = {
  requested: { background: colors.amberSoft, color: colors.amberText },
  confirmed: { background: colors.greenSoft, color: colors.greenStrong },
  cancelled: { background: colors.redSoft, color: colors.redText },
};

const labelCell: CSSProperties = {
  width: "38%",
  padding: "8px 12px 8px 0",
  fontSize: 14,
  lineHeight: "20px",
  color: colors.muted,
  verticalAlign: "top",
};
const valueCell: CSSProperties = {
  padding: "8px 0",
  fontSize: 14,
  lineHeight: "20px",
  color: colors.text,
  fontWeight: 600,
  verticalAlign: "top",
};

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Row style={{ borderBottom: `1px solid ${colors.border}` }}>
      <Column style={labelCell}>{label}</Column>
      <Column style={valueCell}>{children}</Column>
    </Row>
  );
}

export function StatusBadge({ view }: { view: ReservationView }) {
  const style = statusStyle[view.status];
  return (
    <Section style={{ backgroundColor: style.background, borderRadius: 8, padding: "12px 16px", margin: "0 0 24px" }}>
      <Text style={{ margin: 0, fontSize: 14, lineHeight: "20px", color: style.color }}>
        <strong>
          {emailNl.labels.status}: {view.statusLabel.toLowerCase()}
        </strong>{" "}
        — {view.statusExplanation}
      </Text>
    </Section>
  );
}

export function CastleCard({ view }: { view: ReservationView }) {
  return (
    <Section style={{ border: `1px solid ${colors.border}`, borderRadius: 10, margin: "0 0 24px" }}>
      <Row>
        <Column style={{ width: 140, padding: 12, verticalAlign: "middle" }}>
          <Img
            src={view.castleImageUrl}
            alt={view.castleName}
            width={128}
            height={96}
            style={{ display: "block", width: 128, height: 96, objectFit: "cover", borderRadius: 6 }}
          />
        </Column>
        <Column style={{ padding: "12px 16px 12px 4px", verticalAlign: "middle" }}>
          <Text style={{ margin: 0, fontSize: 12, lineHeight: "16px", color: colors.muted, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            {emailNl.labels.castle}
          </Text>
          <Text style={{ margin: "4px 0 0", fontSize: 17, lineHeight: "24px", fontWeight: 700, color: colors.text }}>
            <Link href={view.castleUrl} style={{ color: colors.text, textDecoration: "none" }}>
              {view.castleName}
            </Link>
          </Text>
          <Text style={{ margin: "4px 0 0", fontSize: 14, lineHeight: "20px", color: colors.text }}>
            {view.date}
            <br />
            {view.startTime} – {view.endTime} uur
          </Text>
        </Column>
      </Row>
    </Section>
  );
}

export function DetailsTable({ view }: { view: ReservationView }) {
  return (
    <Section style={{ margin: "0 0 24px" }}>
      <DetailRow label={emailNl.labels.reference}>
        <span style={{ fontFamily: "Menlo, Consolas, monospace", letterSpacing: "0.04em" }}>{view.reference}</span>
      </DetailRow>
      <DetailRow label={emailNl.labels.date}>{view.date}</DetailRow>
      <DetailRow label={emailNl.labels.time}>
        {view.startTime} – {view.endTime} uur
      </DetailRow>
      <DetailRow label={emailNl.labels.address}>
        {view.addressLines[0]}
        <br />
        {view.addressLines[1]}
      </DetailRow>
      <DetailRow label={emailNl.labels.delivery}>{view.delivery}</DetailRow>
      <DetailRow label={emailNl.labels.setup}>{view.setup}</DetailRow>
      {view.extras.length > 0 && <DetailRow label={emailNl.labels.extras}>{view.extras.join(", ")}</DetailRow>}
      {view.notes && <DetailRow label={emailNl.labels.notes}>{view.notes}</DetailRow>}
    </Section>
  );
}

const priceCell: CSSProperties = { padding: "4px 0", fontSize: 14, lineHeight: "20px", color: colors.text };
const amountCell: CSSProperties = { ...priceCell, textAlign: "right", whiteSpace: "nowrap" };

export function PriceTable({ view, paymentNote = emailNl.price.paymentNote }: { view: ReservationView; paymentNote?: string }) {
  return (
    <Section style={{ backgroundColor: colors.page, borderRadius: 10, padding: "16px 20px", margin: "0 0 24px" }}>
      <Text style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 700, color: colors.text }}>{emailNl.price.heading}</Text>
      {view.priceLines.map((line) => (
        <Row key={line.label}>
          <Column style={priceCell}>{line.label}</Column>
          <Column style={amountCell}>{line.amount}</Column>
        </Row>
      ))}
      <Row style={{ borderTop: `1px solid ${colors.border}` }}>
        <Column style={{ ...priceCell, paddingTop: 8 }}>{emailNl.price.subtotal}</Column>
        <Column style={{ ...amountCell, paddingTop: 8 }}>{view.subtotal}</Column>
      </Row>
      <Row>
        <Column style={priceCell}>{emailNl.price.vat}</Column>
        <Column style={amountCell}>{view.vat}</Column>
      </Row>
      <Row>
        <Column style={{ ...priceCell, fontWeight: 700, fontSize: 16 }}>{emailNl.price.total}</Column>
        <Column style={{ ...amountCell, fontWeight: 700, fontSize: 16 }}>{view.total}</Column>
      </Row>
      <Text style={{ margin: "8px 0 0", fontSize: 13, lineHeight: "18px", color: colors.muted }}>{paymentNote}</Text>
    </Section>
  );
}

export function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Section style={{ textAlign: "center", margin: "8px 0 12px" }}>
      {/* react-email's Button adds the MSO padding hacks Outlook desktop needs. */}
      <Button
        href={href}
        style={{
          display: "inline-block",
          backgroundColor: colors.greenStrong,
          color: "#ffffff",
          fontSize: 16,
          fontWeight: 700,
          lineHeight: "20px",
          padding: "14px 28px",
          borderRadius: 8,
          textDecoration: "none",
        }}
      >
        {children}
      </Button>
    </Section>
  );
}
