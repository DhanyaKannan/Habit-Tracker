import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';
import jpeg from 'jpeg-js';
import { extractPhotoColor } from '../utils/premiumTheme';

export async function pickPhotoColor() {
  const result = await launchImageLibraryAsync({ mediaTypes: ['images'] });
  if (result.canceled) return null;

  const photo = result.assets[0];
  const context = ImageManipulator.manipulate(photo.uri);
  context.resize(photo.width >= photo.height ? { width: 96 } : { height: 96 });

  const image = await context.renderAsync();
  const sample = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
  const file = new File(sample.uri);
  try {
    const pixels = jpeg.decode(await file.bytes(), { useTArray: true });
    return extractPhotoColor(pixels.data);
  } finally {
    if (file.exists) file.delete();
  }
}
