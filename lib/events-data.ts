import type { PhotoColor } from "./types";
import { todayJst, addDaysIso } from "./util";

export type EventType = "comp" | "jam" | "ws" | "shoot";
export type EventStatus =
  | "open"
  | "soon"
  | "planned"
  | "near"
  | "live"
  | "full"
  | "closed"
  | "past";

// Real parkour / tricking competitions and events.
// Source: PTvillage competition and event archive (https://pt-village.com/event/).
// Competitions are held at public venues and are not tied to a practice facility, so they have
// no facilityId and the venue is stored in venue. Capacity, fees, etc. are not public, so they are optional.
export interface AcroEvent {
  id: string;
  title: string;
  titleJa: string;
  type: EventType;
  typeLabel: string;
  date: string;
  /** Manual override for what the dates cannot tell (e.g. "full"). When absent, status is
   *  derived from the dates so the feed never goes stale — see `eventStatus`. */
  status?: EventStatus;
  featured: boolean;
  cover: PhotoColor;
  description: string;
  /** Venue (municipality and venue name). */
  venue?: string;
  /** Related facility ID (only when hosted by a facility). */
  facilityId?: string;
  endDate?: string;
  time?: string;
  capacity?: number;
  entered?: number;
  fee?: string;
  feeNote?: string;
  tags?: string[];
  headliners?: string[];
  /** Last day of the application period (YYYY-MM-DD). */
  deadline?: string;
  /** Page with the details and how to sign up: the organiser's, or the PTvillage entry. */
  url?: string;
}

export const EVENTS: AcroEvent[] = [
  {
    id: "e01",
    title: "Overheat Gathering 2026",
    titleJa: "オーバーヒート・ギャザリング 2026",
    type: "jam",
    typeLabel: "ジャム",
    date: "2026-05-02",
    endDate: "2026-05-03",
    featured: false,
    cover: "ok-lime",
    venue: "羽衣体操クラブ（大阪）",
    description:
      "トリッキングコミュニティが集う国内最大級のギャザリング。1on1のオープン・U22・U14バトルとセッションの2日間。",
    fee: "バトル ¥5,000 / ギャザリングのみ ¥3,000 / 観覧 ¥1,000",
    tags: ["トリッキング", "コミュニティ"],
  },
  {
    id: "e02",
    title: "PHOENIX GAMEZ -BEYOND THE LIMITS-",
    titleJa: "フェニックスゲームズ -BEYOND THE LIMITS-",
    type: "comp",
    typeLabel: "大会",
    date: "2026-05-03",
    featured: false,
    cover: "ok-amber",
    description: "パルクール・フリースタイルの実力を競う大会。",
    tags: ["パルクール", "フリースタイル"],
  },
  {
    id: "e03",
    title: "ぱるフェス2026",
    titleJa: "ぱるフェス2026",
    type: "jam",
    typeLabel: "ジャム",
    date: "2026-04-29",
    featured: false,
    cover: "ok-slate",
    description: "パルクールを楽しむ参加型の祭典イベント。",
    tags: ["パルクール", "フェス"],
  },
  {
    id: "e04",
    title: "第7回パルクール日本選手権予選 ＆ ネクストジェン選考会予選",
    titleJa: "第7回パルクール日本選手権予選 ＆ ネクストジェン選考会予選",
    type: "comp",
    typeLabel: "大会",
    date: "2026-04-17",
    endDate: "2026-04-19",
    featured: false,
    cover: "ok-lime",
    venue: "広島ゲートパーク（URBAN FUTURES HIROSHIMA 2026）",
    description:
      "日本体操協会が主催するパルクール日本選手権・第7回大会の予選と、ネクストジェン選考会の予選。",
    tags: ["日本選手権", "予選", "公式大会"],
  },
  {
    id: "e05",
    title: "JPL SEASON 1 – STAGE 1",
    titleJa: "JPL シーズン1 ステージ1",
    type: "comp",
    typeLabel: "大会",
    date: "2026-03-29",
    featured: false,
    cover: "ok-amber",
    description: "Japan Parkour League のリーグ戦・第1ステージ。",
    tags: ["パルクール", "リーグ戦"],
  },
  {
    id: "e06",
    title: "PARKOUR NINJA COMPETITION 2026",
    titleJa: "パルクール ニンジャ コンペティション 2026",
    type: "comp",
    typeLabel: "大会",
    date: "2026-03-28",
    featured: false,
    cover: "ok-slate",
    venue: "ニンジャ☆パーク",
    description: "全国に展開するニンジャ☆パークが主催するパルクール大会。",
    tags: ["パルクール", "全国規模"],
  },
  {
    id: "e07",
    title: "Reunion Jam 2026",
    titleJa: "リユニオン・ジャム 2026",
    type: "jam",
    typeLabel: "ジャム",
    date: "2026-03-20",
    featured: false,
    cover: "ok-lime",
    venue: "兵庫県加東市",
    description: "2泊3日で行われるパルクールジャム。全国のトレーサーが集う。",
    tags: ["パルクール", "ジャム", "合宿型"],
  },
  {
    id: "e08",
    title: "TOKIOインカラミ presents PARKOUR PREMIER CUP 2026 NewYear Special in 札幌",
    titleJa: "パルクール プレミアカップ 2026 ニューイヤースペシャル in 札幌",
    type: "comp",
    typeLabel: "大会",
    date: "2026-01-07",
    featured: false,
    cover: "ok-amber",
    venue: "札幌",
    description: "札幌で開催された新春のパルクール大会。",
    tags: ["パルクール", "北海道"],
  },
  {
    id: "e09",
    title: "FINAL MISSION 2025",
    titleJa: "ファイナルミッション 2025",
    type: "comp",
    typeLabel: "大会",
    date: "2025-12-26",
    featured: false,
    cover: "ok-slate",
    description: "年末恒例のパルクール・フリースタイル大会。",
    tags: ["パルクール", "年末"],
  },
  {
    id: "e11",
    title: "TSFes 2025 OFB2025 IKEBUKURO -1on1-",
    titleJa: "TSFes 2025 池袋 -1on1-",
    type: "comp",
    typeLabel: "大会",
    date: "2025-11-03",
    featured: false,
    cover: "ok-amber",
    venue: "池袋",
    description: "池袋で開催された1on1形式のフリースタイルバトル。",
    tags: ["フリースタイル", "1on1", "池袋"],
  },
  {
    id: "e13",
    title: "All Japan XTC 2026",
    titleJa: "オールジャパン XTC 2026（XMA・トリッキング選手権）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-08-30",
    featured: false,
    cover: "ok-amber",
    venue: "国士舘大学 多摩キャンパス",
    description:
      "XMA（エクストリームマーシャルアーツ）とトリッキングの全日本選手権。2012年から毎年開催される国内最大級の総合大会。",
    time: "開場 10:00 / XMA 10:30〜 ・ トリッキングバトル 14:00〜17:30",
    tags: ["トリッキング", "XMA", "全日本"],
  },
  // Added 2026-10-06 from the PTvillage archive and each organiser's official page.
  {
    id: "e14",
    title: "SteeZoo Gathering 2026",
    titleJa: "スティーズー・ギャザリング 2026",
    type: "jam",
    typeLabel: "ジャム",
    date: "2026-05-30",
    endDate: "2026-05-31",
    featured: false,
    cover: "ok-slate",
    venue: "HERO STUDIO 磯子店（横浜市磯子区）",
    description:
      "1on1トリッキングバトルを中心に、セッション・ワークショップ・撮影会・アフターパーティーまで詰め込んだ2日間のギャザリング。",
    fee: "2日通し ¥6,000 / 1日 ¥3,000〜4,000 / ナイトショー観覧 ¥2,000",
    tags: ["トリッキング", "1on1", "横浜"],
  },
  {
    id: "e15",
    title: "JAPAN PARKOUR HERO'S Jr. 2026",
    titleJa: "ジャパン パルクール ヒーローズ ジュニア 2026",
    type: "comp",
    typeLabel: "大会",
    date: "2026-05-31",
    featured: false,
    cover: "ok-lime",
    venue: "刈谷市総合運動公園（KARIYA URBAN FES. 2026）",
    description:
      "15歳以下を対象にしたパルクールのフリースタイルバトル。刈谷のアーバンスポーツフェスの一企画として開催。",
    fee: "入場無料",
    tags: ["パルクール", "ジュニア", "愛知"],
  },
  {
    id: "e16",
    title: "パルクールの日 2026 関東合同JAM",
    titleJa: "パルクールの日 2026 関東合同JAM ＆ 全国連携イベント",
    type: "jam",
    typeLabel: "ジャム",
    date: "2026-08-09",
    featured: false,
    cover: "ok-amber",
    venue: "宮下パーク（東京都渋谷区）ほか全国の提携施設",
    description:
      "8月9日「パルクールの日」に合わせ、日本パルクール協会と全国の施設が連携して開く練習会。初心者向けの体験枠もあり、事前申込不要。",
    fee: "参加無料",
    tags: ["パルクール", "ジャム", "初心者歓迎"],
  },
  {
    id: "e17",
    title: "第7回パルクール日本選手権決勝 ／ ネクストジェン選考会決勝",
    titleJa: "第7回パルクール日本選手権決勝 ／ 第7回パルクールネクストジェン選考会決勝",
    type: "comp",
    typeLabel: "大会",
    date: "2026-09-05",
    endDate: "2026-09-06",
    featured: false,
    cover: "ok-slate",
    venue: "COCOLAND体育館（山口県宇部市）",
    description:
      "日本体操協会が主催するパルクール日本選手権の決勝大会。フリースタイルとスピードの2種目で日本一を決める。",
    tags: ["日本選手権", "公式大会", "山口"],
  },
  {
    id: "e18",
    title: "YOKOHAMA URBAN SPORTS FESTIVAL '26（OFB）",
    titleJa: "横浜アーバンスポーツフェスティバル '26 パルクール OFB",
    type: "comp",
    typeLabel: "大会",
    date: "2026-10-17",
    endDate: "2026-10-18",
    featured: false,
    cover: "ok-lime",
    venue: "横浜赤レンガ倉庫イベント広場・赤レンガパーク（横浜市中区新港1-1）",
    description:
      "横浜赤レンガで開かれるアーバンスポーツの祭典。パルクールはトーナメント形式のバトル「OFB（One Flow Battle）」を実施。",
    time: "11:00〜20:00（競技時間は後日発表）",
    fee: "入場無料",
    tags: ["パルクール", "フリースタイル", "横浜"],
  },
  {
    id: "e19",
    title: "JPL SEASON 1 – 第2戦",
    titleJa: "JPL シーズン1 第2戦（MAX ATTACK岡崎）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-10-24",
    featured: false,
    cover: "ok-amber",
    venue: "パルクールパーク MAX ATTACK 岡崎（愛知県岡崎市大和町沓市場86-1）",
    facilityId: "f117",
    description:
      "スピード・スキル・フリースタイルの3種目を3対3で争う Japan Parkour League の第2戦。屋内施設で照明演出つきの開催。",
    time: "開場 15:00 / 開始 15:45（オープニングのあと 16:00〜18:50 に3対3のチームバトル全5試合、18:50 表彰、19:10〜19:30 JPLセッション）",
    tags: ["パルクール", "リーグ戦", "愛知"],
  },
  {
    id: "e20",
    title: "Tricking Battle of Q-shu 2026",
    titleJa: "トリッキング バトル オブ 九州 2026",
    type: "comp",
    typeLabel: "大会",
    date: "2026-10-30",
    endDate: "2026-11-01",
    featured: false,
    cover: "ok-slate",
    venue: "Do Challenge Club 小山店（熊本市東区小山2-13-15）",
    facilityId: "f95",
    description:
      "日本トリッキング協会が主催する3日間のトリッキング大会。U-12バトルとオープンバトルに加え、ギャザリング・ワークショップ・ナイトパーティーも開催。",
    time: "U-12 バトル 10/31 11:50〜13:30 ・ オープンバトル 10/31 13:30〜18:00（予選）・11/1 11:30〜15:00（ベスト16）",
    fee: "バトル ¥3,000 / ワークショップ ¥3,000 / ギャザリング ¥1,000（1日） / 観覧 ¥1,000（1日）",
    feeNote: "会場では現金のみ",
    deadline: "2026-10-24",
    tags: ["トリッキング", "1on1", "熊本"],
  },
  {
    id: "e21",
    title: "PARKOUR TOP OF JAPAN YOKOSUKA 2026",
    titleJa: "パルクール トップ・オブ・ジャパン 横須賀 2026",
    type: "comp",
    typeLabel: "大会",
    date: "2026-11-08",
    featured: false,
    cover: "ok-lime",
    venue: "ヴェルニー公園 いこいの広場（神奈川県横須賀市汐入町1-1）",
    description:
      "東京都体操協会パルクール委員会が主催する屋外大会。フリースタイルとスピードランを男女別に実施し、ライブパフォーマンスも併催。",
    // The Tokyo commission's event page says 11:00〜17:00; the city's press release says
    // 11:00〜16:30 (planned) and adds the rain cancellation. The newer, more specific one is kept.
    time: "11:00〜16:30（予定）",
    fee: "観覧無料",
    feeNote: "雨天中止",
    tags: ["パルクール", "トップ選手", "横須賀"],
  },
  {
    id: "e22",
    title: "JPL OPEN YOKKAICHI 2026",
    titleJa: "JPL オープン 四日市 2026（JPL トーナメント）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-12-05",
    endDate: "2026-12-06",
    featured: false,
    cover: "ok-amber",
    venue: "四日市市民公園（三重県四日市市・近鉄四日市駅から徒歩3〜5分）",
    description:
      "性別・年齢の制限なく出場できる Japan Parkour League の一般参加戦。1日目はフリー・スキル・スピードの個人戦、2日目は勝ち上がった18名が3人1組で戦う決勝トーナメントで、優勝チームは JPL ファイナルの出場権を得る。",
    time: "12/5 12:30〜 ・ 12/6 10:00〜",
    fee: "観覧無料",
    feeNote: "出場は JPL CREW への会員登録が条件。定員に達すると締め切り前でも受付終了",
    deadline: "2026-11-15",
    tags: ["パルクール", "リーグ戦", "三重"],
  },
  // Added 2026-10-07 from the organisers' own pages (yusf.jp, pk-oni.or.jp, jpn-gym.or.jp).
  {
    id: "e23",
    title: "YUSF パルオニ TEAM BATTLE 2026",
    titleJa: "YUSF パルクール鬼ごっこ チームバトル 2026",
    type: "comp",
    typeLabel: "大会",
    date: "2026-10-17",
    featured: false,
    cover: "ok-slate",
    venue: "横浜赤レンガ倉庫イベント広場・赤レンガパーク（横浜市中区新港1-1）",
    description:
      "YOKOHAMA URBAN SPORTS FESTIVAL '26 で開かれる、パルクール鬼ごっこ（パルオニ）の小学生チーム戦。U-9（小1〜3）と U-12（小1〜6）の2カテゴリーで、1チーム3名まで。会場では事前予約不要の体験会もある。",
    fee: "入場無料",
    feeNote: "エントリーは先着順（U-9・U-12 各9チーム）。当日、受付で保護者の同意書が必要",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "横浜"],
  },
  {
    id: "e24",
    title: "パルクール鬼ごっこ ボートレース芦屋カップ 2026",
    titleJa: "パルクール鬼ごっこ ボートレース芦屋カップ 2026",
    type: "comp",
    typeLabel: "大会",
    date: "2026-10-24",
    endDate: "2026-10-25",
    featured: false,
    cover: "ok-lime",
    venue: "BOAT RACE 芦屋 西プラザ（福岡県遠賀郡芦屋町芦屋3540）",
    description:
      "一般社団法人パルクール鬼ごっこ協会が開く小学生の大会。U-8・U-10・U-12 の個人戦とチーム戦があり、優勝者は全国大会「SGパルオニチャンピオンシップ」の出場権を得る。事前予約不要の体験会も両日開く。",
    time: "両日 10:00〜16:00",
    fee: "参加無料",
    feeNote: "レース開催日は20歳以上にボートレース場の入場料 ¥100。大会は事前申込制（個人戦は各カテゴリー最大32名）",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "福岡"],
  },
  {
    id: "e25",
    title: "第63回全日本トランポリン & タンブリング競技選手権大会",
    titleJa: "第63回全日本トランポリン & タンブリング競技選手権大会",
    type: "comp",
    typeLabel: "大会",
    date: "2026-11-19",
    endDate: "2026-11-22",
    featured: false,
    cover: "ok-amber",
    venue: "タクミアリーナ（大館市樹海体育館・秋田県大館市）",
    description:
      "日本体操協会が主催する全日本選手権。今大会からトランポリン・タンブリング・ダブルミニトランポリンの3種別を同時に行い、タンブリングは11月21日に予選、22日に決勝。",
    fee: "観戦無料",
    tags: ["タンブリング", "全日本", "公式大会", "秋田"],
  },
  // Added 2026-10-11 from the organisers' own pages (city.minokamo.lg.jp, onibattle.com and its
  // hacomono schedule, ninjapark.net).
  {
    id: "e26",
    title: "パルクール鬼ごっこ体験会＆トライアル大会2026",
    titleJa: "パルクール鬼ごっこ体験会＆トライアル大会2026（美濃加茂）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-11-14",
    featured: false,
    cover: "ok-lime",
    venue: "ぎふ清流里山公園 屋根付き広場（岐阜県美濃加茂市山之上町2292-1）",
    description:
      "美濃加茂市が開くパルクール鬼ごっこの体験会とトライアル大会。体験会はどなたでも参加でき、トライアル大会は市内在住の小学生が小学1・2年、3・4年、5・6年の3部門で競う（各部門の入賞者に粗品）。",
    time: "体験会 9:00〜 ・ トライアル大会 受付 小学1・2年 10:00 / 3・4年 11:10 / 5・6年 12:20（表彰 11:30 / 12:40 / 13:50）",
    fee: "参加無料",
    feeNote: "体験会・トライアル大会とも市の申込みフォームから申込（10月10日〜10月31日）。トライアル大会は各部門20名・先着順",
    deadline: "2026-10-31",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "岐阜"],
  },
  {
    id: "e27",
    title: "第15回オニバトCUP",
    titleJa: "第15回オニバトCUP（パルクール鬼ごっこ オニバト 下丸子店）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-10-25",
    featured: false,
    cover: "ok-amber",
    venue: "PARKOUR ONIGOCCO オニバト 下丸子店（東京都大田区下丸子3-28-7 1F）",
    facilityId: "f02",
    description:
      "パルクール鬼ごっこ施設「オニバト」下丸子店が開く15回目の大会。U6・U8・U10・U12 の4カテゴリーに分かれて行い、参加は予約スケジュールから申し込む。",
    time: "U6 9:30〜10:30 / U8 10:30〜12:00 / U10 12:30〜14:00 / U12 14:30〜15:30",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "東京"],
  },
  {
    id: "e28",
    title: "ニンジャ☆パーク JR 武蔵浦和店 アクロバット特別レッスン",
    titleJa: "アクロバット特別レッスン（ニンジャ☆パーク JR 武蔵浦和店）",
    type: "ws",
    typeLabel: "ワークショップ",
    date: "2026-10-25",
    featured: false,
    cover: "ok-slate",
    venue: "ニンジャ☆パーク JR 武蔵浦和店（埼玉県さいたま市南区白幡5-11-20）",
    facilityId: "f58",
    description:
      "古河店の TAKUMI 先生を招いて JR 武蔵浦和店で開くアクロバットの特別レッスン。アクロバットをしてみたい子向けの初心者OKクラスと、トランポリンを使って1人でバク宙ができる人が捻り技などに挑む上級者クラスがある。",
    time: "15:00〜 初心者OKクラス / 16:00〜 上級者クラス",
    fee: "月額会員 ¥1,650 / ビジター(一般)会員 ¥3,300",
    feeNote: "当日参加もできるが参加人数に定員があり、事前予約がおすすめ",
    tags: ["アクロバット", "バク宙", "埼玉"],
  },
  // Added 2026-11-02 from the organisers' own pages (japanparkour.jp, pk-oni.or.jp, jpn-gym.or.jp).
  {
    id: "e29",
    title: "JPL SEASON 1 ROUND 3",
    titleJa: "JPL シーズン1 第3戦（名古屋）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-11-21",
    featured: false,
    cover: "ok-amber",
    venue: "フラワーガーデン（名古屋駅直結）",
    description:
      "Japan Parkour League の第3戦。公式はファイナル進出をかけた戦いと告知している。詳細ページは準備中で、時間やチケットは未発表。",
    tags: ["パルクール", "リーグ戦", "愛知"],
  },
  {
    id: "e30",
    title: "JPL SEASON 1 ROUND 4",
    titleJa: "JPL シーズン1 第4戦（名古屋）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-11-22",
    featured: false,
    cover: "ok-amber",
    venue: "フラワーガーデン（名古屋駅直結）",
    description:
      "Japan Parkour League の第4戦。第3戦の翌日に同じ会場で開かれ、これもファイナル進出をかけた戦い。詳細ページは準備中で、時間やチケットは未発表。",
    tags: ["パルクール", "リーグ戦", "愛知"],
  },
  {
    id: "e31",
    title: "パルクール鬼ごっこ ボートレース尼崎カップ 2026/27",
    titleJa: "パルクール鬼ごっこ ボートレース尼崎カップ 2026/27",
    type: "comp",
    typeLabel: "大会",
    date: "2026-11-14",
    endDate: "2026-11-15",
    featured: false,
    cover: "ok-lime",
    venue: "BOAT RACE 尼崎（兵庫県尼崎市水明町199-1）",
    description:
      "一般社団法人パルクール鬼ごっこ協会が開く小学生の大会で、本戦は15日。U-8・U-10・U-12 の個人戦とチーム戦があり、14日は未就学児と女子のエキシビションを行う。事前予約不要の体験会も開く。",
    time: "両日 10:00〜16:00",
    fee: "参加無料",
    feeNote: "20歳以上はボートレース場の入場料 ¥100。大会は事前申込制（個人戦は各カテゴリー最大32名）",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "兵庫"],
  },
  {
    id: "e32",
    title: "2026川崎トランポリンジャパンオープン",
    titleJa: "2026川崎トランポリンジャパンオープン",
    type: "comp",
    typeLabel: "大会",
    date: "2026-12-04",
    endDate: "2026-12-06",
    featured: false,
    cover: "ok-amber",
    venue: "東急ドレッセとどろきアリーナ（神奈川県川崎市中原区等々力1-3）",
    description: "日本体操協会が主催するトランポリンの大会。観戦は無料で、YouTube LIVE とリアルタイムスコアの案内もある。",
    fee: "観戦無料",
    tags: ["トランポリン", "公式大会", "神奈川"],
  },
  // Added 2026-12-15 from the organisers' own pages (pk-oni.or.jp, kolnhiroshima.com, japanparkour.jp, pk-guild.jp).
  {
    id: "e33",
    title: "パルクール鬼ごっこ ボートレース多摩川カップ 2026/27",
    titleJa: "パルクール鬼ごっこ ボートレース多摩川カップ 2026/27",
    type: "comp",
    typeLabel: "大会",
    date: "2027-01-10",
    endDate: "2027-01-11",
    featured: false,
    cover: "ok-lime",
    venue: "BOAT RACE 多摩川（東京都府中市是政4-11）",
    description:
      "パルクール鬼ごっこの小学生の大会で、本戦は11日。U-8・U-10・U-12 の個人戦とチーム戦があり、優勝すると全国大会「SGパルオニチャンピオンシップ」の参加権を得る。10日は未就学児と小学生女子のエキシビションで、両日とも予約不要の体験会がある。",
    time: "両日 10:00〜16:00",
    fee: "参加無料",
    feeNote: "20歳以上はボートレース場の入場料 ¥100。20歳未満は保護者の同伴が必要。大会は事前申込制（個人戦は各カテゴリー最大32名）",
    url: "https://pt-village.com/event/tournament/pk-oni-boatrace-tamagawa-cup-2026-27/",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "東京"],
  },
  {
    id: "e34",
    title: "パルクール鬼ごっこ ボートレース津カップ 2026/27",
    titleJa: "パルクール鬼ごっこ ボートレース津カップ 2026/27",
    type: "comp",
    typeLabel: "大会",
    date: "2027-01-10",
    endDate: "2027-01-11",
    featured: false,
    cover: "ok-lime",
    venue: "BOAT RACE 津（三重県津市藤方637）",
    description:
      "パルクール鬼ごっこの小学生の大会で、本戦は11日。U-8・U-10・U-12 の個人戦とチーム戦があり、優勝すると全国大会「SGパルオニチャンピオンシップ」の参加権を得る。10日は未就学児と小学生女子のエキシビションで、両日とも予約不要の体験会がある。",
    time: "10日 10:00〜16:00 ・ 11日 10:00〜16:30",
    fee: "参加無料",
    feeNote: "レース開催日は20歳以上はボートレース場の入場料 ¥100。20歳未満は保護者の同伴が必要。大会は事前申込制（個人戦は各カテゴリー最大32名）",
    url: "https://pt-village.com/event/tournament/pk-oni-boatrace-tsu-cup-2026-27/",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "三重"],
  },
  {
    id: "e35",
    title: "Köln杯2027",
    titleJa: "Köln杯2027（スピード＆フリースタイル）",
    type: "comp",
    typeLabel: "大会",
    date: "2027-01-16",
    endDate: "2027-01-17",
    featured: false,
    cover: "ok-slate",
    venue: "Köln 本店（広島県安芸郡坂町坂東1-2-16）",
    facilityId: "f81",
    description:
      "広島のパルクール施設 Köln が開く大会。16日はコースを走るタイムを競うスピード、17日は3人の審判が熟練度・流れ・構成を採点するフリースタイル。どちらも小学生の部と大人の部（中学生以上）があり、賞金も出る。",
    time: "16日 スピード 13:30〜18:30 ・ 17日 フリースタイル 13:00〜17:00（いずれも予定）",
    fee: "小学生 ¥1,000 / 大人 ¥3,000",
    feeNote: "両種目に出る場合は種目ごとに出場料がかかる",
    url: "https://pt-village.com/event/tournament/koln-cup-2027/",
    tags: ["パルクール", "スピード", "フリースタイル", "広島"],
  },
  {
    id: "e36",
    title: "パルクール鬼ごっこ ボートレース鳴門カップ 2026/27",
    titleJa: "パルクール鬼ごっこ ボートレース鳴門カップ 2026/27",
    type: "comp",
    typeLabel: "大会",
    date: "2027-01-23",
    endDate: "2027-01-24",
    featured: false,
    cover: "ok-lime",
    venue: "BOAT RACE 鳴門 ウズホール（徳島県鳴門市撫養町大桑島字濘岩浜48-1）",
    description:
      "パルクール鬼ごっこの小学生の大会で、本戦は24日。U-8・U-10・U-12 の個人戦とチーム戦があり、優勝すると全国大会「SGパルオニチャンピオンシップ」の参加権を得る。23日は未就学児と小学生女子のエキシビションで、両日とも予約不要の体験会がある。",
    time: "23日 10:00〜16:00 ・ 24日 10:00〜16:30",
    fee: "参加無料",
    feeNote: "20歳未満は保護者の同伴が必要。大会は事前申込制（個人戦は各カテゴリー最大32名）",
    url: "https://pt-village.com/event/tournament/pk-oni-boatrace-naruto-cup-2026-27/",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "徳島"],
  },
  {
    id: "e37",
    title: "JPL SEASON 1 FINAL",
    titleJa: "JPL シーズン1 ファイナル（金城ふ頭アリーナ）",
    type: "comp",
    typeLabel: "大会",
    date: "2027-02-13",
    featured: true,
    cover: "ok-amber",
    venue: "金城ふ頭アリーナ（名古屋市港区）",
    description:
      "Japan Parkour League シーズン1の最終戦で、公式はパルクールだけでアリーナを貸し切る日本初の大会としている。ファイナルのページは「2/13 開催予定」、トップページは「2/13 or 2/20」の表記で、時間やチケットは未発表。",
    url: "https://pt-village.com/event/tournament/jpl-season1-final/",
    tags: ["パルクール", "リーグ戦", "愛知"],
  },
  {
    id: "e38",
    title: "流宴 若き門戸編",
    titleJa: "流宴 若き門戸編（小学生限定のパルクール大会）",
    type: "comp",
    typeLabel: "大会",
    date: "2027-04-04",
    featured: false,
    cover: "ok-slate",
    venue: "PK Guild 鶴見店（大阪市鶴見区横堤5-6-13）",
    description:
      "小学生だけが出られるパルクールのフロー（流れ）の大会。全員が2本の FLOW を行って合計点で競い、1本目のあとに中間発表がある。採点は小学生用に改訂したDスコアを使い、上位5名を表彰する。時間・参加費・エントリーは決まり次第発表される。",
    url: "https://pt-village.com/event/tournament/ryuen-wakaki-monko-2027/",
    tags: ["パルクール", "フロー", "キッズ", "大阪"],
  },
  // Added 2026-12-21 from the PTvillage archive (each event's page, which cites the organiser's Instagram, LINE or
  // pk-oni.or.jp).
  {
    id: "e39",
    title: "FINAL MISSION 2026",
    titleJa: "ファイナル・ミッション 2026（MISSION PARKOUR PARK TOKYO）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-12-27",
    featured: false,
    cover: "ok-amber",
    venue: "MISSION PARKOUR PARK TOKYO（東京都江戸川区松江2-27-15）",
    facilityId: "f01",
    description:
      "MISSION PARKOUR PARK TOKYO の年末のパルクール大会。技とスピードの両方を採点し、合計点で順位を決める。U-12・U-16・WOMENS・OPEN・PRO のカテゴリーがあり、初心者からトップ選手までが出られる。時間は11月14日時点で未発表。",
    fee: "参加費 ¥3,000",
    feeNote: "エントリーは施設の公式LINEかInstagramのリンクから（選考あり）",
    deadline: "2026-12-10",
    url: "https://pt-village.com/event/tournament/final-mission-2026/",
    tags: ["パルクール", "東京"],
  },
  {
    id: "e40",
    title: "4TH ABILITY SPEEDRUN",
    titleJa: "第4回 アビリティ スピードラン（Ability Parkour のスピードラン大会）",
    type: "comp",
    typeLabel: "大会",
    date: "2026-12-27",
    featured: false,
    cover: "ok-lime",
    venue: "Ability Parkour ＠TENPAI（福岡県筑紫野市永岡948-1-2）",
    facilityId: "f122",
    description:
      "決められたコースをどれだけ速く通り抜けられるかを競うスピードランの大会。キッズ1〜3年（40名）・キッズ4〜6年（30名）・オープン（15名）の部門ごとに予選と決勝があり、表彰のあとに抽選会もある。当初の12月28日から27日に変わった。",
    time: "10:00〜17:00（午前の受付 10:00・午後の受付 13:30）",
    fee: "レッスン会員 ¥1,500 / 一般 ¥2,500 / 観覧無料",
    feeNote: "申し込みは Ability Parkour 公式Instagramのハイライト「イベント情報」のリンクから（DM不可・各部門に定員あり）",
    url: "https://pt-village.com/event/tournament/ability-speedrun-4-2026/",
    tags: ["パルクール", "スピード", "キッズ", "福岡"],
  },
  {
    id: "e41",
    title: "パルクール感謝祭 2026",
    titleJa: "パルクール感謝祭 2026（UNIVERSAL PARKOUR・福岡）",
    type: "ws",
    typeLabel: "ワークショップ",
    date: "2026-12-27",
    featured: false,
    cover: "ok-slate",
    venue: "福岡市博多体育館（福岡市）",
    description:
      "福岡のパルクール教室 UNIVERSAL PARKOUR の年末のイベント。第1部は小中学生向けの初心者体験会で、跳ぶ・着地するなどの基本の動きを練習する。第2部は会員だけの合同練習と交流の時間。",
    time: "第1部（体験会）13:15〜14:00 ・ 第2部（会員の合同練習）14:00〜17:00",
    fee: "参加無料",
    feeNote: "どちらも事前申込制で、UNIVERSAL PARKOUR の公式LINEから申し込む",
    url: "https://pt-village.com/event/event/parkour-kanshasai-2026-fukuoka/",
    tags: ["パルクール", "体験会", "キッズ", "福岡"],
  },
  {
    id: "e42",
    title: "SGパルオニチャンピオンシップ in ボートレース宮島",
    titleJa: "SGパルオニチャンピオンシップ in ボートレース宮島（2026/27シーズン全国大会）",
    type: "comp",
    typeLabel: "大会",
    date: "2027-03-28",
    featured: false,
    cover: "ok-amber",
    venue: "ボートレース宮島（広島県廿日市市）",
    description:
      "各地のボートレース場で開くパルクール鬼ごっこの大会「ボートレースカップ」の優勝者が集まり、日本一を決める全国大会。全国大会に出る代表には遠征の支援がある。時間・カテゴリー・参加費は11月20日時点で未発表。",
    url: "https://pt-village.com/event/tournament/pk-oni-sg-championship-miyajima-2027/",
    tags: ["パルクール", "鬼ごっこ", "キッズ", "広島"],
  },
  // Added 2026-12-23 from the PTvillage archive.
  {
    id: "e43",
    title: "村山 マルチスポーツフェスタ2027",
    titleJa: "村山 マルチスポーツフェスタ2027（パルクール体験会・転倒予防移動術教室）",
    type: "ws",
    typeLabel: "ワークショップ",
    date: "2027-01-24",
    featured: false,
    cover: "ok-lime",
    venue: "村山市民体育館（山形県村山市）",
    description:
      "村山市スポーツ協会が Chimaira と開くスポーツの体験イベント。トランポリンやボルダリングなどのブースのほか、30分のパルクール体験会が12時と15時の2回ある。大人向けには、パルクールの動きを取り入れて転びにくい体の使い方を学ぶ教室もある（9:30〜10:20、申込方法は12月4日時点で未発表）。",
    time: "10:00〜16:00（パルクール体験会 12:00 / 15:00）",
    fee: "ブース ¥1,000 / 教室 ¥500 / フリーパス ¥2,000",
    feeNote: "予約不要の当日受付。各教室は開始15分前から先着順",
    url: "https://pt-village.com/event/event/chimaira-murayama-2027-01/",
    tags: ["パルクール", "体験会", "キッズ", "山形"],
  },
];

export const EVENT_TYPES: { key: "all" | EventType; label: string; color: string }[] = [
  { key: "all", label: "すべて", color: "var(--ink)" },
  { key: "comp", label: "大会", color: "oklch(0.7 0.2 25)" },
  { key: "jam", label: "ジャム", color: "var(--accent)" },
  { key: "ws", label: "ワークショップ", color: "oklch(0.7 0.18 240)" },
  { key: "shoot", label: "撮影会", color: "oklch(0.78 0.16 80)" },
];

export const EVENT_STATUS: Record<EventStatus, { label: string; class: string }> = {
  open: { label: "募集中", class: "st-open" },
  soon: { label: "締切間近", class: "st-soon" },
  planned: { label: "開催予定", class: "st-open" },
  near: { label: "まもなく開催", class: "st-soon" },
  live: { label: "開催中", class: "st-open" },
  full: { label: "満員", class: "st-full" },
  closed: { label: "受付終了", class: "st-closed" },
  past: { label: "開催済み", class: "st-past" },
};

// Effective status for an event, derived from its dates so the feed stays correct over time.
// Until the event is over, an explicit `status` (e.g. "full") wins. The labels about
// applications ("募集中", "締切間近", "受付終了") are used only when the deadline is known;
// other events just say how close they are.
export function eventStatus(e: AcroEvent, today: string = todayJst()): EventStatus {
  const end = e.endDate ?? e.date;
  if (end < today) return "past";
  if (e.status) return e.status;
  if (e.date <= today) return "live";
  if (e.deadline) {
    if (e.deadline < today) return "closed";
    return e.deadline <= addDaysIso(today, 7) ? "soon" : "open";
  }
  return e.date <= addDaysIso(today, 14) ? "near" : "planned";
}
