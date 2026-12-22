import { Body, Card, H2, Muted, Pill } from '@/components/ui';
import { BuyButton } from '@/components/buy-button';
import type { OwnedGarage } from '@/lib/garage';

/** Shown in place of a Pro tool for Basic garages. */
export function ProUpsell({ garage, feature, body }: { garage: OwnedGarage; feature: string; body: string }) {
  return (
    <Card>
      <Pill text="Garix Pro" />
      <H2>{feature} is part of Garix Pro</H2>
      <Body>{body}</Body>
      <Muted>Pro also gives you unlimited quotes with no credits, and replies to reviews.</Muted>
      {garage.status === 'active' ? (
        <BuyButton garageId={garage.id} product="pro" title="Upgrade to Garix Pro" />
      ) : (
        <Muted>You can upgrade once your garage is verified.</Muted>
      )}
    </Card>
  );
}
