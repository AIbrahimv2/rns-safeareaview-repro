import { Host, ModalBottomSheet, RNHostView } from '@expo/ui/jetpack-compose';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';

// Repro: the experimental SafeAreaView inside React Native content hosted by
// a Compose ModalBottomSheet. Compose re-dispatches window insets to the
// hosted view on every frame while the sheet moves. Open the sheet with each
// button and compare frame timing (adb shell dumpsys gfxinfo <package> framestats).
type Content = 'view' | 'safe-area-view';

const SIDE_EDGES = { left: true, right: true, top: false, bottom: false };

export default function App() {
  const [content, setContent] = useState<Content | null>(null);
  const { width, height } = useWindowDimensions();

  return (
    <View style={styles.screen}>
      <Pressable testID="open-view" style={styles.button} onPress={() => setContent('view')}>
        <Text style={styles.label}>Sheet with a View</Text>
      </Pressable>
      <Pressable
        testID="open-safe-area-view"
        style={styles.button}
        onPress={() => setContent('safe-area-view')}>
        <Text style={styles.label}>Sheet with a SafeAreaView</Text>
      </Pressable>

      {content !== null && (
        <Host style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <ModalBottomSheet onDismissRequest={() => setContent(null)} skipPartiallyExpanded>
            <RNHostView>
              <View style={{ width, height: height * 0.7 }}>
                {content === 'view' ? (
                  <View style={styles.content}>
                    <Text style={styles.label}>Plain View</Text>
                  </View>
                ) : (
                  <SafeAreaView edges={SIDE_EDGES} style={styles.content}>
                    <Text style={styles.label}>SafeAreaView, edges left and right</Text>
                  </SafeAreaView>
                )}
              </View>
            </RNHostView>
          </ModalBottomSheet>
        </Host>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', gap: 24, padding: 24 },
  button: { padding: 20, borderRadius: 12, backgroundColor: '#dde3ea' },
  label: { fontSize: 18, textAlign: 'center' },
  content: { flex: 1, padding: 24 },
});
