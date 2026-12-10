/** ごほうびアイテム（マイワールドに置かれるもの） */
export interface Reward {
  id: RewardId;
  name: string;
  emoji: string;
  /** マス自体の見た目（例: いけ は みずブロック） */
  tile?: 'water';
}

const DEFS = {
  // 最初の10字
  takibi: { name: 'たきび', emoji: '🔥' },
  ike: { name: 'いけ', emoji: '🐟', tile: 'water' },
  inu: { name: 'いぬ', emoji: '🐕' },
  kabutomushi: { name: 'カブトムシ', emoji: '🪲' },
  kuruma: { name: 'くるま', emoji: '🚗' },
  ohana: { name: 'おはな', emoji: '🌷' },
  matsu: { name: 'まつの き', emoji: '🌲' },
  chocho: { name: 'あおい ちょうちょ', emoji: '🦋' },
  kusa: { name: 'くさ', emoji: '🌿' },
  ki: { name: 'おおきな き', emoji: '🌳' },
  // 追加した48字
  michishirube: { name: 'みちしるべ', emoji: '🪧' },
  niji: { name: 'にじ', emoji: '🌈' },
  coin: { name: 'コイン', emoji: '🪙' },
  oshiro: { name: 'おしろ', emoji: '🏰' },
  taiko: { name: 'たいこ', emoji: '🥁' },
  kaigara: { name: 'かいがら', emoji: '🐚' },
  randoseru: { name: 'ランドセル', emoji: '🎒' },
  fusen: { name: 'ふうせん', emoji: '🎈' },
  bench: { name: 'いす', emoji: '🪑' },
  biidama: { name: 'ビーだま', emoji: '🔮' },
  takarabako: { name: 'たからもの', emoji: '💰' },
  kumo: { name: 'くも', emoji: '☁️' },
  otsukisama: { name: 'おつきさま', emoji: '🌙' },
  bouenkyo: { name: 'ぼうえんきょう', emoji: '🔭' },
  hoshi: { name: 'おほしさま', emoji: '⭐' },
  gakko: { name: 'がっこう', emoji: '🏫' },
  kanransha: { name: 'かんらんしゃ', emoji: '🎡' },
  clover: { name: 'よつばの クローバー', emoji: '🍀' },
  keito: { name: 'けいと', emoji: '🧶' },
  enpitsu: { name: 'えんぴつ', emoji: '✏️' },
  usagi: { name: 'うさぎ', emoji: '🐰' },
  tebukuro: { name: 'てぶくろ', emoji: '🧤' },
  door: { name: 'ドア', emoji: '🚪' },
  hanamaru: { name: 'はなまる', emoji: '💮' },
  hiyoko: { name: 'ひよこ', emoji: '🐣' },
  ishi: { name: 'いし', emoji: '🪨' },
  ringo: { name: 'りんご', emoji: '🍎' },
  sensei: { name: 'せんせい', emoji: '🧑‍🏫' },
  mezamashi: { name: 'めざましどけい', emoji: '⏰' },
  kutsu: { name: 'くつ', emoji: '👟' },
  ouchi: { name: 'おうち', emoji: '🏠' },
  otokonoko: { name: 'おとこのこ', emoji: '👦' },
  take: { name: 'たけ', emoji: '🎋' },
  present: { name: 'プレゼント', emoji: '🎁' },
  omise: { name: 'おみせ', emoji: '🏪' },
  taiyo: { name: 'たいよう', emoji: '☀️' },
  ine: { name: 'いね', emoji: '🌾' },
  himawari: { name: 'ひまわり', emoji: '🌻' },
  cake: { name: 'ケーキ', emoji: '🎂' },
  yukidaruma: { name: 'ゆきだるま', emoji: '⛄' },
  hyakuten: { name: 'ひゃくてん', emoji: '💯' },
  tegami: { name: 'てがみ', emoji: '✉️' },
  donguri: { name: 'どんぐり', emoji: '🌰' },
  ehon: { name: 'えほん', emoji: '📚' },
  nafuda: { name: 'なふだ', emoji: '📛' },
  megane: { name: 'めがね', emoji: '👓' },
  tower: { name: 'タワー', emoji: '🗼' },
  saikoro: { name: 'さいころ', emoji: '🎲' },
} as const satisfies Record<string, { name: string; emoji: string; tile?: 'water' }>;

export type RewardId = keyof typeof DEFS;

export const REWARDS = Object.fromEntries(
  Object.entries(DEFS).map(([id, d]) => [id, { id, ...d }]),
) as Record<RewardId, Reward>;
