import { useRef, useState, type ComponentType, type Ref } from 'react';
import { Text, TextInput, View } from 'react-native';
import { WebView as RNWebView, type WebViewMessageEvent, type WebViewProps } from 'react-native-webview';
import { Button } from '@/components/ui/Button';
import { monoText } from '@/constants/theme';

/**
 * Code Simulator: menjalankan kode C di sandbox WebView terisolasi memakai JSCPP
 * (interpreter C berbasis JavaScript). Output printf dikirim balik lewat postMessage.
 *
 * TODO(Front End 1): bundel jscpp secara lokal (assets/) agar bisa offline;
 * saat ini dimuat dari CDN jsDelivr.
 */
const SANDBOX_HTML = `<!doctype html><html><head><meta name="viewport" content="width=device-width">
<script src="https://cdn.jsdelivr.net/npm/JSCPP@2.0.9/dist/JSCPP.es5.min.js"></script></head><body><script>
function send(o){window.ReactNativeWebView.postMessage(JSON.stringify(o));}
document.addEventListener('message', handle); window.addEventListener('message', handle);
function handle(e){
  var out='';
  try {
    JSCPP.run(e.data, '', { stdio: { write: function(s){ out += s; } }, maxTimeout: 3000 });
    send({ ok: true, output: out });
  } catch (err) { send({ ok: false, output: out, error: String(err) }); }
}
send({ ready: true });
</script></body></html>`;

interface Props {
  initialCode: string;
  onOutput: (output: string) => void;
  disabled?: boolean;
}

// Tipe WebView 14 tidak mencantumkan `ref`, padahal runtime-nya tetap meneruskan ref berisi postMessage().
type WebViewHandle = { postMessage: (data: string) => void };
const WebView = RNWebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebViewHandle> }>;

export function CodeSimulator({ initialCode, onOutput, disabled }: Props) {
  const ref = useRef<WebViewHandle>(null);
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  const onMessage = (e: WebViewMessageEvent) => {
    const msg = JSON.parse(e.nativeEvent.data);
    if (msg.ready) return;
    setRunning(false);
    const text = msg.ok ? msg.output : `${msg.output}\n[error] ${msg.error}`;
    setOutput(text);
    if (msg.ok) onOutput(msg.output);
  };

  const run = () => {
    setRunning(true);
    ref.current?.postMessage(code);
  };

  return (
    <View>
      <TextInput
        multiline
        editable={!disabled}
        value={code}
        onChangeText={setCode}
        autoCapitalize="none"
        autoCorrect={false}
        className="min-h-[160px] bg-code-bg p-4 font-mono text-[14px] text-code-text"
        style={monoText}
        textAlignVertical="top"
      />
      <Button title="Jalankan Kode" icon="play" variant="secondary" onPress={run} loading={running} className="mt-3" />
      {output !== null ? (
        <View className="mt-3 bg-code-head p-4">
          <Text className="mb-1 font-body-md text-[12px] text-sky-light">Output</Text>
          <Text className="font-mono text-[13px] text-[#C3E88D]" style={monoText}>{output || '(kosong)'}</Text>
        </View>
      ) : null}
      <View style={{ height: 0, width: 0, overflow: 'hidden' }}>
        <WebView
          ref={ref}
          originWhitelist={['*']}
          source={{ html: SANDBOX_HTML }}
          onMessage={onMessage}
          javaScriptEnabled
          incognito
        />
      </View>
    </View>
  );
}
