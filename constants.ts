import { PastorProfile } from './types';

export const PASTORS: PastorProfile[] = [
  {
    id: 'pastor-david',
    name: '김데이빗 목사',
    gender: 'Male',
    voiceName: 'Fenrir',
    description: '깊고 중후한 목소리로 권위 있는 말씀을 전합니다.',
    avatarColor: 'bg-slate-700',
  },
  {
    id: 'pastor-esther',
    name: '이에스더 목사',
    gender: 'Female',
    voiceName: 'Kore',
    description: '따뜻하고 부드러운 목소리로 위로를 전합니다.',
    avatarColor: 'bg-rose-700',
  },
  {
    id: 'pastor-paul',
    name: '박바울 목사',
    gender: 'Male',
    voiceName: 'Puck',
    description: '활기차고 명확한 목소리로 희망을 전합니다.',
    avatarColor: 'bg-indigo-700',
  },
  {
    id: 'pastor-sarah',
    name: '최사라 목사',
    gender: 'Female',
    voiceName: 'Zephyr',
    description: '차분하고 맑은 목소리로 지혜를 전합니다.',
    avatarColor: 'bg-emerald-700',
  },
  {
    id: 'pastor-joseph',
    name: '이요셉 목사',
    gender: 'Male',
    voiceName: 'Charon',
    description: '온화하고 나직한 목소리로 묵상을 돕습니다.',
    avatarColor: 'bg-amber-700',
  },
  {
    id: 'pastor-hannah',
    name: '정한나 목사',
    gender: 'Female',
    voiceName: 'Zephyr', // Reusing a high quality voice for a different persona
    description: '호소력 짙은 목소리로 감동을 전합니다.',
    avatarColor: 'bg-pink-700',
  },
];

export const INITIAL_PLACEHOLDER = "직접 고민을 작성하거나, 위의 주제 태그를 선택하세요.\n아무것도 입력하지 않으면 오늘의 추천 말씀을 전해드립니다.";

export const QUICK_TOPICS = [
  "위로와 평안", "지혜와 명철", "건강과 치유", 
  "가정의 행복", "재정의 축복", "용기와 희망", 
  "용서와 화해", "비전과 소명", "관계의 회복",
  "자녀를 위한 기도", "두려움 극복", "감사와 찬양",
  "인내와 끈기", "사랑과 섬김", "믿음의 성장",
  "영적 전쟁", "순종의 기쁨", "이웃 사랑",
  "고난의 의미", "천국 소망"
];