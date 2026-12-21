import { router } from 'expo-router';
import { useGarage } from '@/lib/garage-context';
import { GarageRegisterForm } from '@/components/garage-register-form';

/** An owner adding another garage: the app switches to it once it's registered. */
export default function RegisterAnotherGarage() {
  const { selectGarage } = useGarage();
  return (
    <GarageRegisterForm
      onRegistered={(garageId) => {
        selectGarage(garageId);
        if (router.canGoBack()) router.back();
        else router.replace('/garage');
      }}
    />
  );
}
