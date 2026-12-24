import { useState } from 'react';
import { router } from 'expo-router';
import { useGarage } from '@/lib/garage-context';
import { useSaveServiceCounties, type OwnedGarage } from '@/lib/garage';
import { CountyChecklist } from '@/components/county-checklist';
import { Body, Button, Card, ErrorText, H1, Loading, Muted, Screen } from '@/components/ui';

/** Which counties the current garage takes jobs from: decides its request feed and alerts. */
export default function ServiceCounties() {
  const { garage, loading } = useGarage();
  if (loading) return <Screen><Loading /></Screen>;
  if (!garage) return <Screen><Muted>You don’t have a garage yet.</Muted></Screen>;
  return <CountiesForm key={garage.id} garage={garage} />;
}

function CountiesForm({ garage }: { garage: OwnedGarage }) {
  const [counties, setCounties] = useState(garage.service_counties);
  const [error, setError] = useState<string | null>(null);
  const save = useSaveServiceCounties(garage.id);

  function submit() {
    if (counties.length === 0) return setError('Pick at least one county you serve.');
    setError(null);
    save.mutate(counties, {
      onSuccess: () => router.back(),
      onError: () => setError('Could not save your counties. Try again.'),
    });
  }

  return (
    <Screen edges={['bottom']}>
      <H1>{garage.name}</H1>
      <Body>You only see, and get notified about, repair requests from the counties you tick.</Body>
      <Card>
        <CountyChecklist value={counties} onChange={setCounties} />
      </Card>
      <ErrorText>{error}</ErrorText>
      <Button title="Save counties" onPress={submit} loading={save.isPending} />
    </Screen>
  );
}
