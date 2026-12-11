// TMDB-ს მსგავსი მრგვალი ინდიკატორი: 0–10 ქულა → პროცენტი
export default function Rating({ value, large = false }: { value: number | null; large?: boolean }) {
  const pct = value == null ? null : Math.round(value * 10);
  const color = pct == null ? '#666' : pct >= 70 ? '#21d07a' : pct >= 40 ? '#d2d531' : '#db2360';
  const track = pct == null ? '#444' : pct >= 70 ? '#204529' : pct >= 40 ? '#423d0f' : '#571435';
  const r = 15.5, c = 2 * Math.PI * r;
  return (
    <div className={large ? 'ring lg' : 'ring'} aria-label={pct == null ? 'შეფასება არ არის' : `შეფასება ${pct}%`}>
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <circle cx="17" cy="17" r={r} fill="none" stroke={track} strokeWidth="2.5" />
        {pct != null && (
          <circle cx="17" cy="17" r={r} fill="none" stroke={color} strokeWidth="2.5"
            strokeLinecap="round" strokeDasharray={`${(c * pct) / 100} ${c}`} />
        )}
      </svg>
      <b>{pct == null ? 'NR' : <>{pct}<sup>%</sup></>}</b>
    </div>
  );
}
