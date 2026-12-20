import { Heading, Text } from "react-email";
import { emailNl } from "../lib/email/messages.nl";
import type { ReservationView } from "../lib/email/view";
import { EmailLayout } from "./components/layout";
import { CastleCard, DetailsTable, PrimaryButton, StatusBadge } from "./components/reservation-details";
import { headingStyle, hintStyle, introStyle } from "./components/theme";
import { sampleManageUrl, sampleView } from "./sample";

export interface ReservationMovedProps {
  view: ReservationView;
  previousDate: string;
  manageUrl: string;
}

export default function ReservationMoved({ view, previousDate, manageUrl }: ReservationMovedProps) {
  return (
    <EmailLayout preview={emailNl.moved.preview(view.date)}>
      <Heading as="h1" style={headingStyle}>
        {emailNl.moved.heading}
      </Heading>
      <Text style={introStyle}>{emailNl.moved.intro(view.firstName, previousDate)}</Text>

      <StatusBadge view={view} />
      <CastleCard view={view} />
      <DetailsTable view={view} />

      <PrimaryButton href={manageUrl}>{emailNl.manageCta}</PrimaryButton>
      <Text style={hintStyle}>{emailNl.moved.calendarNote}</Text>
    </EmailLayout>
  );
}

ReservationMoved.PreviewProps = {
  view: sampleView,
  previousDate: "zaterdag 2 januari 2027, 10:00 – 14:00 uur",
  manageUrl: sampleManageUrl,
} satisfies ReservationMovedProps;
