import giftBalloonImg from '@/assets/cards/emotions/gift-balloon.png';
import giftHugImg from '@/assets/cards/emotions/gift-hug.png';
import giftLampImg from '@/assets/cards/emotions/gift-lamp.png';
import giftTissueImg from '@/assets/cards/emotions/gift-tissue.png';
import happyImg from '@/assets/cards/emotions/happy.png';
import sadImg from '@/assets/cards/emotions/sad.png';
import surprisedImg from '@/assets/cards/emotions/surprised.png';
import worriedImg from '@/assets/cards/emotions/worried.png';
import type { CareGiftItem, EmotionFaceItem, EmotionScenarioItem } from '../types/kidGame.types';

export const EMOTION_FACES: EmotionFaceItem[] = [
  {
    id: 'happy',
    label: 'Vui vẻ',
    image: happyImg,
    accentColor: '#fef08a',
  },
  {
    id: 'sad',
    label: 'Buồn bã',
    image: sadImg,
    accentColor: '#bae6fd',
  },
  {
    id: 'surprised',
    label: 'Ngạc nhiên',
    image: surprisedImg,
    accentColor: '#f5d0fe',
  },
  {
    id: 'worried',
    label: 'Lo lắng',
    image: worriedImg,
    accentColor: '#d1fae5',
  },
];

export const EMOTION_CARE_GIFTS: CareGiftItem[] = [
  {
    id: 'hug',
    label: 'Ôm ấm áp',
    spokenComfort: 'Ôm bạn thật ấm áp! Bạn Mây Sao vui trở lại rồi!',
    image: giftHugImg,
    accentColor: '#fecdd3',
  },
  {
    id: 'balloon',
    label: 'Tặng bóng bay',
    spokenComfort: 'Tặng bạn bóng bay cầu vồng! Thật tuyệt vời!',
    image: giftBalloonImg,
    accentColor: '#fef08a',
  },
  {
    id: 'lamp',
    label: 'Bật đèn sao',
    spokenComfort: 'Bật đèn sao ấm áp giúp bạn hết lo lắng rồi!',
    image: giftLampImg,
    accentColor: '#e9d5ff',
  },
  {
    id: 'tissue',
    label: 'Đưa khăn mềm',
    spokenComfort: 'Lau nhẹ má cho bạn nhé! Bạn Mây Sao mỉm cười rồi!',
    image: giftTissueImg,
    accentColor: '#bae6fd',
  },
];

export const EMOTION_SCENARIOS: EmotionScenarioItem[] = [
  {
    id: 'em-happy-balloon',
    storyPrompt: 'Bạn Mây Sao vừa được tặng một quả bóng bay cầu vồng!',
    emotionId: 'happy',
    bestGiftId: 'balloon',
    spokenEmotionPraise: 'Đúng rồi! Bạn Mây Sao đang rất vui vẻ!',
  },
  {
    id: 'em-sad-icecream',
    storyPrompt: 'Ôi, que kem của bạn Mây Sao vừa rơi mất rồi.',
    emotionId: 'sad',
    bestGiftId: 'tissue',
    spokenEmotionPraise: 'Đúng rồi! Bạn Mây Sao đang hơi buồn một chút.',
  },
  {
    id: 'em-surprised-gift',
    storyPrompt: 'Mở hộp quà ra có chùm sao cầu vồng bay lên bất ngờ!',
    emotionId: 'surprised',
    bestGiftId: 'balloon',
    spokenEmotionPraise: 'Đúng rồi! Bạn Mây Sao đang rất ngạc nhiên!',
  },
  {
    id: 'em-worried-thunder',
    storyPrompt: 'Trời tối có tiếng mưa nhỏ bên ngoài cửa sổ.',
    emotionId: 'worried',
    bestGiftId: 'lamp',
    spokenEmotionPraise: 'Đúng rồi! Bạn Mây Sao đang hơi lo lắng.',
  },
  {
    id: 'em-happy-castle',
    storyPrompt: 'Bạn Mây Sao vừa tự xếp xong lâu đài thật đẹp!',
    emotionId: 'happy',
    bestGiftId: 'hug',
    spokenEmotionPraise: 'Đúng rồi! Bạn Mây Sao vui vẻ tự hào quá!',
  },
  {
    id: 'em-sad-miss',
    storyPrompt: 'Bạn Mây Sao đang nhớ bố mẹ một chút xíu.',
    emotionId: 'sad',
    bestGiftId: 'hug',
    spokenEmotionPraise: 'Đúng rồi! Bạn Mây Sao đang hơi buồn.',
  },
];

export const EMOTION_MIRROR_COVER_IMAGE = happyImg;
