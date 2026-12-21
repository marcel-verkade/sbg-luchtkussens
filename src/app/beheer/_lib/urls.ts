/** URL builders for the admin screens; state lives in the URL so views can be shared and reloaded. */
export type PlanningView = "dag" | "week";

export function planningHref({ date, view, reference }: { date: string; view: PlanningView; reference?: string }): string {
  const params = new URLSearchParams({ datum: date, weergave: view });
  if (reference) params.set("reservering", reference);
  return `/beheer?${params}`;
}

export function mapHref(date: string): string {
  return `/beheer/kaart?${new URLSearchParams({ datum: date })}`;
}
