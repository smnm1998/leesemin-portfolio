'use client';

// 구간끼리, 구간과 바탕이 모두 구분되는 회색조. 구간 안 글자는 그 구간 색 위에서 4.5:1 이상
const styles = {
  panel: 'w-full rounded-2xl bg-gray-100 dark:bg-white/5 p-6 flex flex-col gap-4',
  legend: 'flex flex-wrap gap-x-4 gap-y-1',
  legendItem: 'flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300',
  dotA: 'w-2 h-2 rounded-sm bg-gray-900 dark:bg-gray-50 shrink-0',
  dotB: 'w-2 h-2 rounded-sm bg-gray-500 dark:bg-gray-400 shrink-0',
  row: 'flex items-center gap-2 sm:gap-3',
  label: 'w-20 sm:w-[120px] shrink-0 text-xs text-gray-700 dark:text-gray-200',
  // 모바일은 막대가 짧아 구간 값이 잘리므로 합계만 보여준다
  inlineValue: 'hidden sm:inline',
  track: 'flex-1 h-6 rounded-md overflow-hidden flex',
  seg: 'h-full last:rounded-r-md flex items-center justify-center overflow-hidden whitespace-nowrap text-[11px] font-semibold tabular-nums',
  segA: 'bg-gray-900 text-white dark:bg-gray-50 dark:text-gray-900',
  segB: 'bg-gray-500 text-white dark:bg-gray-400 dark:text-gray-900',
  total:
    'w-14 shrink-0 text-right text-[13px] font-bold text-gray-900 dark:text-white tabular-nums',
} as const;

/** 이보다 좁은 구간은 값을 막대 안에 쓰지 않는다 (전체 폭 대비 %) */
const MIN_INLINE_WIDTH = 14;

export type TimingRow = {
  label: string;
  segments: { label: string; seconds: number }[];
};

export default function TimingChart({ rows }: { rows: TimingRow[] }) {
  const max = Math.max(
    ...rows.map((row) => row.segments.reduce((sum, seg) => sum + seg.seconds, 0)),
  );
  // 구간이 하나면 합계와 같은 값이라 막대 안에 다시 쓰지 않는다
  const showInline = (rows[0]?.segments.length ?? 0) > 1;

  return (
    <div className={styles.panel}>
      <div className={styles.legend}>
        {rows[0]?.segments.map((seg, i) => (
          <span key={seg.label} className={styles.legendItem}>
            <span className={i === 0 ? styles.dotA : styles.dotB} />
            {seg.label}
          </span>
        ))}
      </div>
      {rows.map((row) => {
        const total = row.segments.reduce((sum, seg) => sum + seg.seconds, 0);
        return (
          <div key={row.label} className={styles.row}>
            <span className={styles.label}>{row.label}</span>
            <div className={styles.track}>
              {row.segments.map((seg, i) => {
                const width = (seg.seconds / max) * 100;
                return (
                  <div
                    key={seg.label}
                    className={`${styles.seg} ${i === 0 ? styles.segA : styles.segB}`}
                    style={{ width: `${width}%` }}
                  >
                    {showInline && width >= MIN_INLINE_WIDTH && (
                      <span className={styles.inlineValue}>{seg.seconds.toFixed(1)}s</span>
                    )}
                  </div>
                );
              })}
            </div>
            <span className={styles.total}>{total.toFixed(1)}s</span>
          </div>
        );
      })}
    </div>
  );
}
