import { GoogleGenAI, Type, Modality } from "@google/genai";
import { SermonContent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSermonText = async (topic: string, isRandomDaily: boolean = false): Promise<SermonContent> => {
  const model = "gemini-2.5-flash";
  
  // Calculate Day of Year for the daily plan logic
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);

  let userPrompt = topic;
  if (isRandomDaily) {
    userPrompt = `오늘은 1년 중 ${dayOfYear}번째 날입니다. 1년 365일 성경 통독 계획에 따라, ${dayOfYear}일차에 해당하는 성경 본문을 구약 또는 신약에서 선정하여 설교를 작성해주세요. 매일 겹치지 않는 다양한 본문을 선정해야 합니다.`;
  }

  const systemInstruction = `
    당신은 지혜롭고 자애로운 기독교 목사입니다. 
    사용자가 입력한 고민, 주제, 혹은 기도 제목을 바탕으로 위로와 지혜를 주는 말씀을 생성하세요.
    
    만약 사용자가 특별한 주제 없이 '오늘의 말씀'을 요청하거나 특정 날짜의 읽기를 요청한다면, 그 날짜에 맞는 성경 본문을 선정하세요.
    
    다음 형식을 갖춘 JSON으로 응답해야 합니다:
    1. scriptureReference: 성경 구절 위치 표기용 (예: 시편 23:1-3)
    2. scriptureReferencePronunciation: 성경 구절 위치를 낭독할 때 사용할 텍스트. 숫자를 읽을 때 반드시 '장', '절' 단위를 포함하여 한글로 자연스럽게 풀어쓰시오. (예: 시편 이십삼장 일절에서 삼절)
    3. scriptureText: 해당 성경 구절의 내용 (개역개정판 스타일)
    4. sermonTitle: 짧고 강렬한 설교 제목
    5. sermonBody: 사용자에게 전하는 설교 본문 (약 500자 내외로 풍성하고 깊이 있게 작성, 따뜻하고 격려하는 어조)
    6. illustration: 관련된 짧은 예화나 비유 (약 200자 내외). **반드시 실제 역사적 사건, 위인전의 일화, 혹은 검증된 감동적인 실화를 바탕으로 작성하시오. 가상의 이야기를 지어내지 마시오.**
    
    언어는 한국어를 사용하십시오.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: userPrompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          scriptureReference: { type: Type.STRING },
          scriptureReferencePronunciation: { type: Type.STRING },
          scriptureText: { type: Type.STRING },
          sermonTitle: { type: Type.STRING },
          sermonBody: { type: Type.STRING },
          illustration: { type: Type.STRING },
        },
        required: ["scriptureReference", "scriptureReferencePronunciation", "scriptureText", "sermonTitle", "sermonBody", "illustration"],
      },
    },
  });

  const jsonText = response.text;
  if (!jsonText) throw new Error("No text generated");
  
  return JSON.parse(jsonText) as SermonContent;
};

export const generateSermonAudio = async (text: string, voiceName: string): Promise<string> => {
  // Using the preview TTS model
  const model = "gemini-2.5-flash-preview-tts";

  const response = await ai.models.generateContent({
    model,
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: voiceName,
          },
        },
      },
    },
  });

  const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

  if (!audioData) {
    throw new Error("Failed to generate audio content");
  }

  return audioData;
};

export const generateSermonImage = async (title: string): Promise<string | undefined> => {
  const model = 'gemini-2.5-flash-image';
  
  const prompt = `
    Create a peaceful, spiritual, and high-quality image suitable for a church sermon slide or background.
    Style: Soft lighting, warm colors, impressionist or high-quality digital art.
    Subject: A visual representation of the theme "${title}".
    Mood: Comforting, holy, serene.
    Do not include any text in the image.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "16:9"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
  } catch (e) {
    console.error("Image generation failed", e);
    // Return undefined if image generation fails, so the app can still show text/audio
    return undefined;
  }
  return undefined;
};

// Helper for audio decoding logic to be used in components
export const decodeAudioData = async (
  base64Data: string,
  audioContext: AudioContext
): Promise<AudioBuffer> => {
  const binaryString = atob(base64Data);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const dataInt16 = new Int16Array(bytes.buffer);
  const sampleRate = 24000; 
  const numChannels = 1;
  
  const frameCount = dataInt16.length / numChannels;
  const buffer = audioContext.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  
  return buffer;
};