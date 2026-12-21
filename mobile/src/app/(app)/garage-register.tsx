import { useAuth } from '@/lib/auth';
import { GarageRegisterForm } from '@/components/garage-register-form';

/** A customer registering their first garage. */
export default function GarageRegister() {
  const { refreshProfile } = useAuth();
  // The garage owner role switches the app to the garage side (root navigator).
  return <GarageRegisterForm onRegistered={() => refreshProfile()} />;
}
