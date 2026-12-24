import { captureRef } from 'react-native-view-shot';
import { isAvailableAsync, shareAsync } from 'expo-sharing';

export async function shareStreakImage(view) {
  if (!view || !(await isAvailableAsync())) throw new Error('Sharing unavailable');
  const uri = await captureRef(view, { format: 'png', result: 'tmpfile' });
  await shareAsync(uri, { mimeType: 'image/png' });
}
