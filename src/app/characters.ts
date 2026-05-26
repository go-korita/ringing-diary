import buzzyImage from "../../../assets/charcater/buzzy.png";
import hariImage from "../../../assets/charcater/gomam.png";
import kumoImage from "../../../assets/charcater/kumo.png";
import luckyImage from "../../../assets/charcater/lucky.png";
import mongsilImage from "../../../assets/charcater/mongsil.png";
import buzzySprite from "../../../assets/charcater/sprite/sprite-character-buzzi.png";
import hariSprite from "../../../assets/charcater/sprite/sprite-character-hari.png";
import kumoSprite from "../../../assets/charcater/sprite/sprite-character-kumo.png";
import luckySprite from "../../../assets/charcater/sprite/sprite-character-lucky.png";
import mongsilSprite from "../../../assets/charcater/sprite/sprite-character-mongsil.png";
import type { Character } from "./types";

export const TOTAL_FRIEND_COUNT = 5;

export const characters: Character[] = [
  {
    id: "lucky",
    name: "러키",
    emotion: "행운",
    color: "#4f8f44",
    introMessages: ["반가워요! 저는 러키예요.", "작은 행복과 행운을 좋아해요!"],
    promptPool: [
      "오늘 좋은 일이 있었다면,\n어떤 순간이었나요?",
      "오늘 웃게 된 순간이 있었다면,\n왜 웃음이 났는지 들려주세요!",
      "작은 행운 같았던 순간이 있었나요?\n어떤 순간이었나요?",
      "오늘 하루는 어떻게 보냈는지\n천천히 들려주세요.",
      "오늘 기억에 남은 장면이 있어요?\n어떤 장면이였어요?",
    ],
    saveMessages: [
      "들려줘서 고마워요!",
      "오늘 이야기, 잘 들었어요!",
    ],
    idleMessages: [
      "오늘도 좋은 하루 보내고 있나요?",
      "작은 행운은 늘 가까이에 있대요!",
      "천천히 둘러봐도 괜찮아요.",
      "오늘도 반짝이는 순간이 있길 바라요!",
      "여기서 같이 쉬어가요.",
    ],
    image: luckyImage,
    sprite: luckySprite,
    frameRatio: 564 / 660,
    profile: "오늘의 이야기를 먼저 건네는 친구예요.",
    personality: "다정하고 약간 수줍어요.\n소소한 행복과 작은 행운을 믿어요.",
    likes: "네잎클로버, 꽃 냄새, 햇살 좋은 자리",
    birthday: "3월 21일",
    keywords: ["행운", "수줍음", "소소한 행복"],
  },
  {
    id: "gomam",
    name: "쿠모",
    emotion: "공감",
    color: "#86aac8",
    introMessages: ["안녕...저는 쿠모예요....", "조용히 곁에 있는 걸 좋아해요..."],
    promptPool: [
      "오늘은 조금 힘들었어요..?\n어떤 순간이 그랬는지 들려줘도 괜찮아요...",
      "괜찮지 않았던 일이 있다면,\n무엇이 마음에 남았는지 이야기해줘도 괜찮아요...",
      "지금 마음에 남아 있는 장면이 있다면,\n제가 같이 들어줄게요...",
      "오늘은 어떤 하루였어요...?\n천천히 처음부터 말해줘도 괜찮아요...",
      "오늘 기억나는 장면이 있다면,\n저에게만 살짝 들려 주세요...",
    ],
    saveMessages: [
      "들려줘서 고마워요오...",
      "제가 조용히 잘 들었어요...",
    ],
    idleMessages: [
      "오늘은 조금 괜찮아졌어요..?",
      "말 안 해도 괜찮아요오...",
      "여기서 같이 가만히 있어도 좋아요...",
      "천천히 쉬어가요...",
      "마음이 조용해지는 하루면 좋겠어요...",
    ],
    image: kumoImage,
    sprite: kumoSprite,
    frameRatio: 569.5 / 577,
    profile: "조용히 옆에 있어주는 친구예요.",
    personality: "말수는 적지만 감정을 잘 공감해줘요.\n혼자 있는 시간도 좋아해요.",
    likes: "비 오는 날, 느린 걸음, 구름 바라보기",
    birthday: "9월 9일",
    keywords: ["공감", "조용함", "구름"],
  },
  {
    id: "dune",
    name: "버찌",
    emotion: "솔직함",
    color: "#d95b4d",
    introMessages: ["안녕!! 내 이름은 버찌!", "나는 솔직한 게 좋아!"],
    promptPool: [
      "오늘 짜증났던 일이 있었다면,\n뭐가 제일 거슬렸는지 말해봐!",
      "참기만 해서 답답했던 순간 있었지?\n왜 참아야 했는지도 들려줘!",
      "오늘 속상하거나 화났던 일이 있었다면,\n어떤 점이 가장 그랬어?",
      "오늘 무슨 일 있었는지\n그냥 쭉 말해봐!",
      "오늘 제일 기억나는 장면은 뭐야?\n왜 그게 남았는지도 궁금해!",
    ],
    saveMessages: [
      "좋아, 솔직하게 말해줘서 고마워!",
      "참지 않고 들려줘서 잘했어!",
    ],
    idleMessages: [
      "오늘은 좀 괜찮아?",
      "답답하면 말해도 돼!",
      "기분은 숨기지 않아도 돼!",
      "화나는 날도 있는 거야.",
      "오늘도 네 편은 여기 있어!",
    ],
    image: buzzyImage,
    sprite: buzzySprite,
    frameRatio: 565 / 660,
    profile: "감정을 솔직하게 말하는 친구예요.",
    personality: "욱하기도 하지만 금방 풀려요.\n정의감이 있고 감정 표현이 직진형이에요.",
    likes: "꼬리 펄럭이기, 씩씩거리기, 정의로운 이야기",
    birthday: "6월 3일",
    keywords: ["직진", "정의감", "솔직함"],
  },
  {
    id: "moru",
    name: "몽실",
    emotion: "응원",
    color: "#de8dc0",
    introMessages: ["안녕~ 나는 몽실이야!", "나는 반짝이는 순간을 정말 좋아해!"],
    promptPool: [
      "오늘 잘해낸 일이 있었다면,\n어떤 점이 뿌듯했는지 들려줘!",
      "오늘 뿌듯했던 순간이 있었다면,\n왜 그렇게 느꼈는지 궁금해!",
      "오늘 기분 좋아진 일이 있었다면,\n뭐가 그렇게 좋았는지 들려줘~",
      "오늘은 어떻게 보냈어~?\n기억나는 순간부터 말해줘!",
      "오늘 기억에 남는 일이 있다면,\n나한테 다 알려줘!",
    ],
    saveMessages: [
      "우와, 들려줘서 고마워~",
      "오늘 이야기 정말 잘 들었어!",
    ],
    idleMessages: [
      "오늘도 좋은 일 하나쯤 생기면 좋겠다~",
      "너 오늘도 잘하고 있어!",
      "잠깐 쉬었다 가도 좋아~",
      "반짝이는 기분이 찾아오길 바라!",
      "오늘도 마음이 말랑했으면 좋겠어~",
    ],
    image: mongsilImage,
    sprite: mongsilSprite,
    frameRatio: 564 / 660,
    profile: "칭찬과 응원을 해주는 아이예요.",
    personality: "리액션이 크고 사랑 표현이 많아요.\n감탄도 잘하고 기분 좋은 에너지가 넘쳐요.",
    likes: "반짝이, 반짝이는 자연물, 꺄르르 웃기",
    birthday: "11월 14일",
    keywords: ["칭찬", "응원", "말랑함"],
  },
  {
    id: "hari",
    name: "하리",
    emotion: "여유",
    color: "#d59b45",
    introMessages: ["안녕~ 나는 하리라고 한다냥..", "이야기 듣는 걸 좋아한다냥.."],
    promptPool: [
      "오늘은 어떻게 흘러갔냥..?\n천천히 돌아보며 들려달라냥~",
      "오늘 쉬어가고 싶었던 순간, 있었냥..?\n왜 그랬는지 들려달라냥!",
      "마음이 편안해졌던 때가 있었다면,\n어떤 순간이었는지 궁금하다냥..",
      "오늘 있었던 일을\n천천히 들려줘도 좋다냥~",
      "오늘 기억에 남은 일이 있다면,\n어떤 기억이었는지 이야기해달라냥~",
    ],
    saveMessages: [
      "천천히 들려줘서 고맙다냥~",
      "오늘 이야기, 잘 두고 가겠다냥~!",
    ],
    idleMessages: [
      "오늘도 천천히 가면 된다냥...",
      "바람 쐬듯 쉬었다 가라냥~",
      "조급하지 않아도 괜찮다냥~",
      "여기선 잠깐 멈춰 있어도 된다냥~",
      "오늘 하루도 무난히 흘러가길 바란다냥~",
    ],
    image: hariImage,
    sprite: hariSprite,
    frameRatio: 576 / 861,
    profile: "자기만의 속도로 살아가는 친구예요.",
    personality: "게으르고 여유로워요.\n현재를 즐기고 천천히 가는 걸 좋아해요.",
    likes: "버섯 위에 앉기, 낮잠 자기, 비 오는 날",
    birthday: "1월 27일",
    keywords: ["여유", "천천히", "낮잠"],
  },
];
