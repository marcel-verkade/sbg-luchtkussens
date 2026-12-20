import { Heading, Text } from "react-email";
import { emailNl } from "../lib/email/messages.nl";
import type { ReservationView } from "../lib/email/view";
import { EmailLayout } from "./components/layout";
import { CastleCard, DetailsTable, PriceTable, PrimaryButton, StatusBadge } from "./components/reservation-details";
import { headingStyle, hintStyle, introStyle } from "./components/theme";
import { sampleManageUrl, sampleView } from "./sample";

export interface ReservationConfirmationProps {
  view: ReservationView;
  manageUrl: string;
  cutoffDays: number;
}

export default function ReservationConfirmation({ view, manageUrl, cutoffDays }: ReservationConfirmationProps) {
  return (
    <EmailLayout preview={emailNl.confirmation.preview(view.castleName, view.date)}>
      <Heading as="h1" style={headingStyle}>
        {emailNl.confirmation.heading}
      </Heading>
      <Text style={introStyle}>{emailNl.confirmation.intro(view.firstName)}</Text>

      <StatusBadge view={view} />
      <CastleCard view={view} />
      <DetailsTable view={view} />
      <PriceTable view={view} />

      <PrimaryButton href={manageUrl}>{emailNl.manageCta}</PrimaryButton>
      <Text style={hintStyle}>{emailNl.manageHint(cutoffDays)}</Text>
      <Text style={{ ...hintStyle, marginTop: 8 }}>{emailNl.confirmation.calendarNote}</Text>
    </EmailLayout>
  );
}

ReservationConfirmation.PreviewProps = {
  view: sampleView,
  manageUrl: sampleManageUrl,
  cutoffDays: 7,
} satisfies ReservationConfirmationProps;
