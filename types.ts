export interface PastorProfile {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  voiceName: string; // The specific Gemini voice name (e.g., 'Kore', 'Fenrir')
  description: string;
  avatarColor: string;
}

export interface SermonContent {
  scriptureReference: string;
  scriptureReferencePronunciation: string; // New field for TTS
  scriptureText: string;
  sermonTitle: string;
  sermonBody: string;
  illustration: string;
}

export interface GeneratedResponse {
  content: SermonContent;
  audioBase64?: string;
  imageBase64?: string;
}