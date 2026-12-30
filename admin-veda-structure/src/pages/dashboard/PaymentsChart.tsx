import { money, shortDate } from "./format";

/** The smallest easy-to-read number that is at least `value`. */
const roundUp = (value: number) => {
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 1.6, 2, 3, 4, 5, 6, 8, 10].map((step) => step * power).find((step) => step >= value) ?? value;
};

const axisLabel = (value: number) =>
  value >= 100000 ? `₹${+(value / 100000).toFixed(2)}L` : value >= 1000 ? `₹${+(value / 1000).toFixed(1)}k` : `₹${value}`;

/** One bar per day; the last bar is today. */
export default function PaymentsChart({ days }: { days: { date: string; amount: number }[] }) {
  const total = days.reduce((sum, day) => sum + day.amount, 0);
  if (total === 0) return <p className="db-empty">No payments in the last 14 days.</p>;

  const top = roundUp(Math.max(...days.map((day) => day.amount)));
  return (
    <div
      className="db-chart"
      role="img"
      aria-label={`${money(total)} received in the last 14 days. ${money(days[days.length - 1].amount)} today.`}
    >
      {[top, top / 2, 0].map((value) => (
        <span key={value} className="db-chart-line" style={{ bottom: `${(value / top) * 100}%` }}>
          {value ? axisLabel(value) : "0"}
        </span>
      ))}
      <div className="db-chart-bars">
        {days.map((day, index) => {
          const today = index === days.length - 1;
          return (
            <div key={day.date} className={today ? "is-today" : ""} title={`${shortDate(day.date)}: ${money(day.amount)}`}>
              <i style={{ height: `${(day.amount / top) * 100}%` }} />
              {(days.length - 1 - index) % 3 === 0 && <span>{today ? "Today" : shortDate(day.date)}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}