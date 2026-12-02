import { useApartment } from "./context";
import { Entrance, EntranceGroup, AnimatedBar, CountUpNumber } from "./animation";
import { financeHistory } from "./finance-history";
export function FinanceChart() {
  const s = useApartment();
  const months = financeHistory(s.data.transactions);
  const maximum = Math.max(1, ...months.flatMap((month) => [month.income, month.expense]));
  return (
    <Entrance className="b-finance-history">
      <div className="card-heading">
        <div>
          <h2>Gelir & Gider</h2>
          <p className="subtitle">Son 6 ay · Onaylı kasa işlemleri</p>
        </div>
        <div className="b-ledger-legend">
          <span>
            <i className="income" />
            Gelir
          </span>
          <span>
            <i className="expense" />
            Gider
          </span>
        </div>
      </div>
      <EntranceGroup className="b-ledger-chart">
        {months.map((month) => (
          <Entrance key={month.period} className="b-ledger-month">
            <div className="b-ledger-values">
              <span>
                <CountUpNumber value={month.income} money />
              </span>
              <span>
                <CountUpNumber value={month.expense} money />
              </span>
            </div>
            <div className="b-ledger-bars">
              <div className="b-ledger-track">
                <AnimatedBar
                  className="b-ledger-bar income"
                  value={(month.income / maximum) * 100}
                />
              </div>
              <div className="b-ledger-track">
                <AnimatedBar
                  className="b-ledger-bar expense"
                  value={(month.expense / maximum) * 100}
                />
              </div>
            </div>
            <span className="b-ledger-month-label">{month.label}</span>
          </Entrance>
        ))}
      </EntranceGroup>
    </Entrance>
  );
}
