/**
 * 月カレンダー（記録した日に色がつく）。ライブラリなし・素の SVG で描く。
 * 文字列は textContent / 属性で入れるので XSS の心配はない。
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
const CELL = 40;
const GAP = 4;
const HEAD = 20;
const COLS = 7;

export interface MonthCalendarOptions {
  /** 件数の単位（例：「件」） */
  unit: string;
  /** 月の合計の前につく言葉（例：「記録した日」） */
  summaryLabel: string;
  /** SVG の読み上げ用ラベル（例：「手をつけた日のカレンダー」） */
  ariaLabel: string;
}

export interface MonthCalendar {
  /** YYYY-MM-DD → 件数 */
  update(counts: Map<string, number>): void;
}

const pad = (n: number): string => String(n).padStart(2, '0');

export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function level(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  return 3;
}

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
  return el;
}

export function createMonthCalendar(container: HTMLElement, options: MonthCalendarOptions): MonthCalendar {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth();
  let counts = new Map<string, number>();

  const head = document.createElement('div');
  head.className = 'month-cal__head';
  const prevBtn = document.createElement('button');
  prevBtn.type = 'button';
  prevBtn.className = 'month-cal__nav';
  prevBtn.setAttribute('aria-label', '前の月');
  prevBtn.textContent = '‹';
  const title = document.createElement('span');
  title.className = 'month-cal__title';
  const nextBtn = document.createElement('button');
  nextBtn.type = 'button';
  nextBtn.className = 'month-cal__nav';
  nextBtn.setAttribute('aria-label', '次の月');
  nextBtn.textContent = '›';
  head.append(prevBtn, title, nextBtn);

  const svgWrap = document.createElement('div');
  svgWrap.className = 'month-cal__body';
  const summary = document.createElement('p');
  summary.className = 'month-cal__summary';

  container.replaceChildren(head, svgWrap, summary);

  function render(): void {
    const today = new Date();
    const todayKey = toDateKey(today);
    const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
    title.textContent = `${year}年${month + 1}月`;
    nextBtn.disabled = isCurrentMonth;

    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const rows = Math.ceil((firstDow + daysInMonth) / COLS);
    const width = COLS * CELL + (COLS - 1) * GAP;
    const height = HEAD + rows * CELL + (rows - 1) * GAP;

    const svg = svgEl('svg', { viewBox: `0 0 ${width} ${height}`, class: 'month-cal__svg', role: 'img' });

    WEEKDAYS.forEach((w, i) => {
      const t = svgEl('text', {
        x: i * (CELL + GAP) + CELL / 2,
        y: 13,
        'text-anchor': 'middle',
        class: 'month-cal__weekday',
      });
      t.textContent = w;
      svg.appendChild(t);
    });

    let activeDays = 0;
    let total = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const key = toDateKey(new Date(year, month, d));
      const count = counts.get(key) ?? 0;
      if (count > 0) {
        activeDays++;
        total += count;
      }
      const idx = firstDow + d - 1;
      const x = (idx % COLS) * (CELL + GAP);
      const y = HEAD + Math.floor(idx / COLS) * (CELL + GAP);
      const lv = level(count);

      const g = svgEl('g', { class: `month-cal__day month-cal__day--lv${lv}${key === todayKey ? ' is-today' : ''}` });
      const tip = svgEl('title', {});
      tip.textContent = count > 0 ? `${month + 1}/${d}：${count}${options.unit}` : `${month + 1}/${d}`;
      g.appendChild(tip);
      g.appendChild(svgEl('rect', { x: x + 1, y: y + 1, width: CELL - 2, height: CELL - 2, rx: 8, class: 'month-cal__cell' }));
      const num = svgEl('text', {
        x: x + CELL / 2,
        y: y + CELL / 2 + 4.5,
        'text-anchor': 'middle',
        class: 'month-cal__num',
      });
      num.textContent = String(d);
      g.appendChild(num);
      svg.appendChild(g);
    }

    svg.setAttribute(
      'aria-label',
      `${options.ariaLabel}：${year}年${month + 1}月は${activeDays}日（${total}${options.unit}）`,
    );
    svgWrap.replaceChildren(svg);
    summary.textContent = `${options.summaryLabel} ${activeDays}日（${total}${options.unit}）`;
  }

  prevBtn.addEventListener('click', () => {
    month -= 1;
    if (month < 0) {
      month = 11;
      year -= 1;
    }
    render();
  });
  nextBtn.addEventListener('click', () => {
    if (nextBtn.disabled) return;
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
    render();
  });

  render();
  return {
    update(next: Map<string, number>): void {
      counts = next;
      render();
    },
  };
}
