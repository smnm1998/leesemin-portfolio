'use client';

// 막대와 바탕은 3:1, 글자는 4.5:1 이상 대비가 나도록 고른 회색조 (라이트 bg-gray-100 · 다크 white/5 패널 기준)
const styles = {
  panel: 'w-full rounded-2xl bg-gray-100 dark:bg-white/5 p-6 flex flex-col gap-5',
  group: 'flex flex-col gap-1.5',
  groupLabel: 'text-sm font-semibold text-gray-900 dark:text-gray-50',
  row: 'flex items-center gap-2',
  rowLabel: 'w-[52px] shrink-0 text-xs text-gray-600 dark:text-gray-300',
  track: 'flex-1 h-4 rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden',
  fillBefore: 'h-full rounded-full bg-gray-400',
  fillAfter: 'h-full rounded-full bg-gray-900 dark:bg-gray-50',
  val: 'min-w-[92px] shrink-0 text-right text-[13px] font-semibold tabular-nums whitespace-nowrap',
  valBefore: 'text-gray-700 dark:text-gray-200',
  valAfter: 'text-gray-900 dark:text-white',
} as const;

export type ComparisonRow = {
  label: string;
  before: number;
  after: number;
  unit?: string;
};

const formatValue = (value: number, unit: string) =>
  `${value.toLocaleString('ko-KR')}${unit === '%' ? '' : ' '}${unit}`;

export default function ComparisonChart({ rows }: { rows: ComparisonRow[] }) {
  const max = Math.max(...rows.flatMap((row) => [row.before, row.after]), 1);

  return (
    <div className={styles.panel}>
      {rows.map((row) => {
        const unit = row.unit ?? '%';
        return (
          <div key={row.label} className={styles.group}>
            <p className={styles.groupLabel}>{row.label}</p>
            <div className={styles.row}>
              <span className={styles.rowLabel}>수정 전</span>
              <div className={styles.track}>
                <div
                  className={styles.fillBefore}
                  style={{ width: `${(row.before / max) * 100}%` }}
                />
              </div>
              <span className={`${styles.val} ${styles.valBefore}`}>
                {formatValue(row.before, unit)}
              </span>
            </div>
            <div className={styles.row}>
              <span className={styles.rowLabel}>수정 후</span>
              <div className={styles.track}>
                <div
                  className={styles.fillAfter}
                  style={{ width: `${(row.after / max) * 100}%` }}
                />
              </div>
              <span className={`${styles.val} ${styles.valAfter}`}>
                {formatValue(row.after, unit)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
