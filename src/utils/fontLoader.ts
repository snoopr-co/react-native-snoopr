import * as Font from 'expo-font';
// import { SNOOPR_FONTS } from '../constants/fonts';

export interface FontLoadResult {
  success: boolean;
  loaded: string[];
  failed: string[];
  error?: Error;
}

// Font file mapping
// keys are the font family names used in styles (Scoped to Snoopr)
const fontFiles: Record<string, any> = {
  // Inter
  'Snoopr-Inter-Regular': require('../../assets/fonts/Inter-Regular.ttf'),
  'Snoopr-Inter-Medium': require('../../assets/fonts/Inter-Medium.ttf'),
  'Snoopr-Inter-SemiBold': require('../../assets/fonts/Inter-SemiBold.ttf'),
  'Snoopr-Inter-Bold': require('../../assets/fonts/Inter-Bold.ttf'),

  // Roboto
  'Snoopr-Roboto-Regular': require('../../assets/fonts/Roboto-Regular.ttf'),
  'Snoopr-Roboto-Medium': require('../../assets/fonts/Roboto-Medium.ttf'),
  'Snoopr-Roboto-Bold': require('../../assets/fonts/Roboto-Bold.ttf'),

  // Open Sans
  'Snoopr-OpenSans-Regular': require('../../assets/fonts/OpenSans-Regular.ttf'),
  'Snoopr-OpenSans-Medium': require('../../assets/fonts/OpenSans-Medium.ttf'),
  'Snoopr-OpenSans-SemiBold': require('../../assets/fonts/OpenSans-SemiBold.ttf'),
  'Snoopr-OpenSans-Bold': require('../../assets/fonts/OpenSans-Bold.ttf'),

  // Montserrat
  'Snoopr-Montserrat-Regular': require('../../assets/fonts/Montserrat-Regular.ttf'),
  'Snoopr-Montserrat-Medium': require('../../assets/fonts/Montserrat-Medium.ttf'),
  'Snoopr-Montserrat-SemiBold': require('../../assets/fonts/Montserrat-SemiBold.ttf'),
  'Snoopr-Montserrat-Bold': require('../../assets/fonts/Montserrat-Bold.ttf'),

  // Poppins
  'Snoopr-Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
  'Snoopr-Poppins-Medium': require('../../assets/fonts/Poppins-Medium.ttf'),
  'Snoopr-Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
  'Snoopr-Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),

  // Lato
  'Snoopr-Lato-Regular': require('../../assets/fonts/Lato-Regular.ttf'),
  'Snoopr-Lato-Bold': require('../../assets/fonts/Lato-Bold.ttf'),

  // Playfair Display
  'Snoopr-PlayfairDisplay-Regular': require('../../assets/fonts/PlayfairDisplay-Regular.ttf'),
  'Snoopr-PlayfairDisplay-Medium': require('../../assets/fonts/PlayfairDisplay-Medium.ttf'),
  'Snoopr-PlayfairDisplay-SemiBold': require('../../assets/fonts/PlayfairDisplay-SemiBold.ttf'),
  'Snoopr-PlayfairDisplay-Bold': require('../../assets/fonts/PlayfairDisplay-Bold.ttf'),

  // Merriweather
  'Snoopr-Merriweather-Regular': require('../../assets/fonts/Merriweather-Regular.ttf'),
  'Snoopr-Merriweather-Bold': require('../../assets/fonts/Merriweather-Bold.ttf'),

  // Source Code Pro
  'Snoopr-SourceCodePro-Regular': require('../../assets/fonts/SourceCodePro-Regular.ttf'),
  'Snoopr-SourceCodePro-Medium': require('../../assets/fonts/SourceCodePro-Medium.ttf'),
  'Snoopr-SourceCodePro-SemiBold': require('../../assets/fonts/SourceCodePro-SemiBold.ttf'),
  'Snoopr-SourceCodePro-Bold': require('../../assets/fonts/SourceCodePro-Bold.ttf'),
};

export async function loadSnooprFonts(): Promise<FontLoadResult> {
  const loaded: string[] = [];
  // const failed: string[] = [];

  try {
    await Font.loadAsync(fontFiles);
    loaded.push(...Object.keys(fontFiles));

    return { success: true, loaded, failed: [] };
  } catch (error) {
    return {
      success: false,
      loaded,
      failed: Object.keys(fontFiles),
      error: error as Error
    };
  }
}

export function isFontLoaded(fontFamily: string): boolean {
  return Font.isLoaded(fontFamily);
}
