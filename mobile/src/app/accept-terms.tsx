import { useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { signOut } from '@/lib/push';
import { Body, Button, Checkbox, ErrorText, H1, Muted, Screen } from '@/components/ui';
import { colors, fonts, space } from '@/lib/theme';

function DocLink({ title, url }: { title: string; url: string }) {
  return (
    <Text
      accessibilityRole="link"
      accessibilityHint="Opens in your browser"
      onPress={() => Linking.openURL(url)}
      style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.navy, textDecorationLine: 'underline', paddingVertical: 6 }}
    >
      {title}
    </Text>
  );
}

/**
 * Shown after sign-in when the account hasn't accepted the current terms version
 * (the root navigator decides, from needs_terms_acceptance()).
 */
export default function AcceptTerms() {
  const qc = useQueryClient();
  const [checked, setChecked] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function accept() {
    if (!checked) return setError('Tick the box to accept the terms and privacy policy.');
    setPending(true);
    setError(null);
    const { error: rpcError } = await supabase.rpc('accept_terms');
    if (rpcError) {
      setPending(false);
      return setError('Could not save your acceptance. Try again.');
    }
    await qc.invalidateQueries({ queryKey: ['terms_needed'] });
    setPending(false);
  }

  return (
    <Screen>
      <View style={{ gap: space.sm }}>
        <Text style={{ fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 2, color: colors.goldText }}>BEFORE YOU CONTINUE</Text>
        <H1>Our terms and privacy policy</H1>
        <Body>
          To use your Garix account, please read and accept our terms of service and privacy policy. If we’ve
          updated them since you last accepted, we ask again.
        </Body>
      </View>
      <View>
        <DocLink title="Terms of service" url="https://garix.ie/legal/terms" />
        <DocLink title="Privacy policy" url="https://garix.ie/legal/privacy" />
      </View>
      <Checkbox label="I have read and accept the terms of service and the privacy policy" checked={checked} onChange={setChecked} />
      <ErrorText>{error}</ErrorText>
      <Button title={pending ? 'Saving…' : 'Accept and continue'} onPress={accept} disabled={pending} />
      <Button title="Sign out" variant="secondary" onPress={() => signOut()} />
      <Muted>
        Don’t want to accept? Sign out, or delete your account at garix.ie/legal/delete-account.
      </Muted>
    </Screen>
  );
}
