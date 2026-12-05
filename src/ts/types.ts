/** pool=候補 / hold=いまはやらない（保留） / dropped=やめた / done=対応済（やり終えた） */
export type OptionStatus = 'pool' | 'hold' | 'dropped' | 'done';

/** 集中先を選ぶための5つの観点 */
export type ScoreKey = 'importance' | 'urgency' | 'excitement' | 'impact' | 'fit';

export type Scores = Record<ScoreKey, number>;

/** users/{uid}/options/{id} */
export interface FocusOption {
  id: string;
  title: string;
  category: string;
  memo: string;
  status: OptionStatus;
  /** 各観点 1〜5 */
  scores: Scores;
  /** 対応済にした日 YYYY-MM-DD（対応済のときだけ） */
  doneDate: string | null;
  createdAt: number;
}

/** continue=続ける / swap=入れ替える（候補に戻す） / stop=やめる / done=完了（対応済にする） */
export type Decision = 'continue' | 'swap' | 'stop' | 'done';

export interface FocusRef {
  id: string;
  /** 期間を始めた時点のタイトル（候補を削除しても履歴に残すため） */
  title: string;
}

/** 今日はこれ：その日に手をつける集中先と、今日やる小さな一歩 */
export interface TodayPick {
  id: string;
  /** 今日の一歩（任意・ひとこと） */
  step: string;
}

/** users/{uid}/periods/{id} */
export interface Period {
  id: string;
  /** 開始日 YYYY-MM-DD */
  startDate: string;
  /** 期間の日数 */
  days: number;
  focus: FocusRef[];
  /** 日付 YYYY-MM-DD → 手をつけた候補IDの集合 */
  checks: Map<string, Set<string>>;
  /** 日付 YYYY-MM-DD → その日の「今日はこれ」（集中先の1つと、今日の一歩） */
  today: Map<string, TodayPick>;
  /** 保留にした候補のタイトル（手放したことを見える形で残す） */
  heldTitles: string[];
  status: 'active' | 'reviewed';
  decisions: Partial<Record<string, Decision>>;
  note: string;
  reviewedDate: string | null;
  createdAt: number;
}

/** 空きスロットの時間帯 */
export type SlotTime = 'morning' | 'noon' | 'evening' | 'night' | 'allday';

/** kept=空けておけた / filled=予定が入ってしまった */
export type SlotResult = 'kept' | 'filled';

/** users/{uid}/slots/{weekStart}（週に1枠だけ、予定を入れない時間） */
export interface BlankSlot {
  /** その週の月曜日 YYYY-MM-DD（ドキュメントID） */
  weekStart: string;
  /** 空けておく日 YYYY-MM-DD */
  day: string;
  time: SlotTime;
  result: SlotResult | null;
  /** その枠に偶然入ってきたこと */
  found: string;
}
