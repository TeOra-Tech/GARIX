import { Linking } from 'react-native';
import { useGarageVerification } from '@/lib/garage';
import { Body, Button, Card } from '@/components/ui';
import { colors } from '@/lib/theme';

/** Documents are uploaded on the website, so the app links there. */
export const verificationUrl = (garageId: string) => `https://garix.ie/dashboard/garages/${garageId}/verification`;

/** Asks the owner to send their documents until they have (same rule as the website's prompt). */
export function VerifyPrompt({ garageId }: { garageId: string }) {
  const { data } = useGarageVerification(garageId);
  if (!data) return null;
  if (data.status && data.status !== 'more_info') return null;
  return (
    <Card style={{ borderColor: colors.warning }}>
      <Body>
        {data.status
          ? 'We need a bit more to verify your garage.'
          : 'Verify your garage: choose company or sole trader and send us your documents on garix.ie.'}
      </Body>
      <Button
        title={data.status ? 'See what’s needed' : 'Verify on garix.ie'}
        variant="secondary"
        onPress={() => Linking.openURL(verificationUrl(garageId))}
      />
    </Card>
  );
}
