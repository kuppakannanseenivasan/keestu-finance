function BookFlipOverlay({ active, turns = 3, phase = 'in' }) {
  if (!active) {
    return null;
  }

  const financeSnippets = [
    'Scenario simulation ready',
    'Risk and allocation view',
    'Goal timeline projection',
    'Cashflow pressure test',
    'Inflation-adjusted insight',
    'Freedom runway estimate'
  ];

  const layers = Array.from({ length: Math.max(2, Math.min(4, turns)) }, (_, index) => index);
  const themes = ['violet', 'indigo', 'sky', 'teal', 'rose', 'cyan'];

  return (
    <div className={`cinematic-overlay ${phase === 'out' ? 'fade-out' : 'show'}`} aria-hidden="true">
      <div className="cinematic-fog" />
      <div className="cinematic-overlay-inner">
        {layers.map((index) => (
          <div
            key={index}
            className="cinematic-panel"
            style={{
              animationDelay: `${index * 90}ms`,
              zIndex: 40 - index
            }}
          >
            <div className="cinematic-panel-content">
              <p className="sheet-title">Finance Pulse</p>
              <div className="sheet-kpis">
                <div className={`sheet-kpi ${themes[(index + 1) % themes.length]}`}>
                  <span className="kpi-label">Projected CAGR</span>
                  <strong>{(8 + (index % 5) * 1.2).toFixed(1)}%</strong>
                </div>
                <div className={`sheet-kpi ${themes[(index + 2) % themes.length]}`}>
                  <span className="kpi-label">Risk Score</span>
                  <strong>{62 + index * 3}</strong>
                </div>
              </div>
              <div className="sheet-chart">
                {[46, 58, 51, 70, 66, 82].map((value, barIndex) => (
                  <span
                    key={`${index}-${barIndex}`}
                    className={`sheet-bar ${themes[(index + barIndex) % themes.length]}`}
                    style={{ height: `${value}%` }}
                  />
                ))}
              </div>
              <div className="sheet-lines">
                <div className="sheet-line" />
                <div className="sheet-line" />
                <div className="sheet-line short" />
              </div>
              <div className="sheet-allocation">
                <span className={`alloc equity ${themes[index % themes.length]}`} />
                <span className={`alloc debt ${themes[(index + 1) % themes.length]}`} />
                <span className={`alloc cash ${themes[(index + 2) % themes.length]}`} />
              </div>
              <p className="sheet-note">{financeSnippets[index % financeSnippets.length]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BookFlipOverlay;
