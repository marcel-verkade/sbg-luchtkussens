import { Heading, Text } from "react-email";
import { emailNl } from "../lib/email/messages.nl";
import type { ReservationView } from "../lib/email/view";
import { EmailLayout } from "./components/layout";
import { CastleCard, DetailsTable, PriceTable, StatusBadge } from "./components/reservation-details";
import { headingStyle, hintStyle, introStyle } from "./components/theme";
import { sampleView } from "./sample";

export interface ReservationConfirmedProps {
  view: ReservationView;
  cutoffDays: number;
}

/**
 * Sent when an employee confirms the request in /beheer. Only the token's hash is stored, so this
 * email cannot carry a working manage link: it points the customer to the link in the first email.
 */
export default function ReservationConfirmed({ view, cutoffDays }: ReservationConfirmedProps) {
  return (
    <EmailLayout preview={emailNl.confirmed.preview(view.castleName, view.date)}>
      <Heading as="h1" style={headingStyle}>
        {emailNl.confirmed.heading}
      </Heading>
      <Text style={introStyle}>{emailNl.confirmed.intro(view.firstName)}</Text>

      <StatusBadge view={view} />
      <CastleCard view={view} />
      <DetailsTable view={view} />
      <PriceTable view={view} paymentNote={emailNl.confirmed.paymentNote} />

      <Text style={hintStyle}>{emailNl.confirmed.manageNote(cutoffDays)}</Text>
      <Text style={{ ...hintStyle, marginTop: 8 }}>{emailNl.confirmed.calendarNote}</Text>
    </EmailLayout>
  );
}

ReservationConfirmed.PreviewProps = {
  view: {
    ...sampleView,
    status: "confirmed",
    statusLabel: "Bevestigd",
    statusExplanation: "Je reservering is bevestigd door SBG.",
  },
  cutoffDays: 7,
} satisfies ReservationConfirmedProps;
