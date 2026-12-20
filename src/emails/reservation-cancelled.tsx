import { Heading, Text } from "react-email";
import { emailNl } from "../lib/email/messages.nl";
import type { ReservationView } from "../lib/email/view";
import { EmailLayout } from "./components/layout";
import { CastleCard, PrimaryButton, StatusBadge } from "./components/reservation-details";
import { headingStyle, hintStyle, introStyle } from "./components/theme";
import { sampleSiteUrl, sampleView } from "./sample";

export interface ReservationCancelledProps {
  view: ReservationView;
  siteUrl: string;
}

export default function ReservationCancelled({ view, siteUrl }: ReservationCancelledProps) {
  return (
    <EmailLayout preview={emailNl.cancelled.preview(view.castleName, view.date)}>
      <Heading as="h1" style={headingStyle}>
        {emailNl.cancelled.heading}
      </Heading>
      <Text style={introStyle}>{emailNl.cancelled.intro(view.firstName)}</Text>

      <StatusBadge view={view} />
      <CastleCard view={view} />
      <Text style={introStyle}>
        {emailNl.labels.reference}: <strong>{view.reference}</strong>
        <br />
        {emailNl.cancelled.refundNote}
      </Text>

      <PrimaryButton href={siteUrl}>{emailNl.cancelled.rebookCta}</PrimaryButton>
      <Text style={hintStyle}>{emailNl.cancelled.rebook}</Text>
    </EmailLayout>
  );
}

ReservationCancelled.PreviewProps = {
  view: {
    ...sampleView,
    status: "cancelled",
    statusLabel: "Geannuleerd",
    statusExplanation: "Deze reservering is geannuleerd.",
  },
  siteUrl: sampleSiteUrl,
} satisfies ReservationCancelledProps;
