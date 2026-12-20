// Cloudflare Turnstile in the app — the bot check Supabase Auth verifies when CAPTCHA protection
// is on. Runs in a small WebView whose page origin is garix.ie (Turnstile checks the hostname).
// Only active when EXPO_PUBLIC_TURNSTILE_SITE_KEY is set; otherwise it renders nothing.
// Tokens are single-use: bump `resetKey` after each sign-in request to get a fresh one.
import { View } from 'react-native';
import { WebView } from 'react-native-webview';

export const TURNSTILE_SITE_KEY = process.env.EXPO_PUBLIC_TURNSTILE_SITE_KEY ?? '';
export const CAPTCHA_ENABLED = TURNSTILE_SITE_KEY !== '';

function page(siteKey: string) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?onload=go&render=explicit" async defer></script>
<style>html,body{margin:0;background:transparent;display:flex;justify-content:center}</style></head>
<body><div id="t"></div><script>
function send(v){window.ReactNativeWebView.postMessage(JSON.stringify(v))}
function go(){turnstile.render('#t',{sitekey:${JSON.stringify(siteKey)},theme:'light',
  callback:function(t){send({token:t})},'expired-callback':function(){send({token:null})},'error-callback':function(){send({token:null})}})}
</script></body></html>`;
}

export function Captcha({ onToken, resetKey }: { onToken: (token: string | null) => void; resetKey: number }) {
  if (!CAPTCHA_ENABLED) return null;
  return (
    <View style={{ height: 70, width: '100%' }} accessibilityLabel="Security check">
      <WebView
        key={resetKey}
        source={{ html: page(TURNSTILE_SITE_KEY), baseUrl: 'https://garix.ie' }}
        originWhitelist={['*']}
        javaScriptEnabled
        scrollEnabled={false}
        style={{ backgroundColor: 'transparent' }}
        onMessage={(e) => {
          try {
            const { token } = JSON.parse(e.nativeEvent.data) as { token: string | null };
            onToken(token);
          } catch {
            onToken(null);
          }
        }}
      />
    </View>
  );
}
