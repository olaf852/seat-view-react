import { useEffect, useRef, useState } from 'react';
import { createCabin, ROWS, LET } from './cabin.js';

const isWindow = (l) => l === 'A' || l === 'F';
const isAisle = (l) => l === 'C' || l === 'D';

function priceFor(r, l, h) {
  const base = 180 + (isWindow(l) ? 12 : isAisle(l) ? 8 : -10) + (r <= 6 ? 30 : 0) + (r === 12 ? 45 : 0) + (r >= 18 ? -15 : 0);
  const f = (h >= 6 && h < 9) || (h >= 17 && h < 20) ? 1.15 : h >= 22 || h < 5 ? 0.82 : 1;
  return { price: Math.round(base * f), factor: f };
}

function notesFor(r, l) {
  const n = [];
  const type = isWindow(l) ? 'نافذة' : isAisle(l) ? 'ممر' : 'وسط';
  if (type === 'نافذة') {
    n.push('تستند إلى الجدار وترى الخارج، لكن الخروج يحتاج أن يتحرك جارك.');
    if (r >= 9 && r <= 15) n.push('الجناح يغطي جزءاً من المنظر.');
  }
  if (type === 'ممر') n.push('حرية في الحركة، لكن يمر بجانبك الركاب والعربة.');
  if (type === 'وسط') n.push('بين راكبين وبدون نافذة.');
  if (r === 1) n.push('الصف الأول: لا مقعد أمامك، فأمتعتك لا تُوضع تحت مقعد أمامي.');
  if (r === 12) n.push('صف الطوارئ: مساحة أرجل أكبر بوضوح.');
  if (r >= 18) n.push('قريب من الحمامات والمطبخ: حركة وضجيج.');
  if (r === 20) n.push('المقعد الأخير: الاتكاء محدود.');
  return { type, notes: n };
}

// layout numbers must match the CSS (row height 32, exit-row gap 18, plane top padding 64)
const rowTop = (r) => 64 + (r - 1) * 32 + (r >= 12 ? 18 : 0);
const wingTop = rowTop(9);
const wingHeight = rowTop(15) + 32 - wingTop;

export default function App() {
  const stageRef = useRef(null);
  const cabin = useRef(null);
  const [sel, setSel] = useState({ r: 5, l: 'A' });
  const [time, setTime] = useState('10:00');

  const [hh, mm] = (time || '10:00').split(':').map(Number);
  const hour = hh + (mm || 0) / 60;

  useEffect(() => {
    cabin.current = createCabin(stageRef.current);
    cabin.current.select(sel.r, sel.l);
    cabin.current.setHour(hour);
    return () => cabin.current.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { cabin.current && cabin.current.select(sel.r, sel.l); }, [sel]);
  useEffect(() => { cabin.current && cabin.current.setHour(hour); }, [hour]);

  const { type, notes } = notesFor(sel.r, sel.l);
  const { price, factor } = priceFor(sel.r, sel.l, hour);
  const priceNote = factor > 1 ? 'ذروة الصباح أو المساء' : factor < 1 ? 'رحلة ليلية أرخص' : 'سعر عادي';

  return (
    <>
      <header>
        <h1>مقعدي</h1>
        <p>اضغط على أي مقعد لترى المقصورة من مكانك.</p>
      </header>
      <main>
        <section className="mapcol" aria-label="خريطة المقاعد">
          <div className="wrap">
            <div className="wing l" style={{ top: wingTop, height: wingHeight }} />
            <div className="wing r" style={{ top: wingTop, height: wingHeight }} />
            <div className="plane">
              <div className="cockpit" />
              {Array.from({ length: ROWS }, (_, i) => i + 1).map((r) => (
                <div key={r} className={'row' + (r === 12 ? ' exit' : '')}>
                  {LET.map((l, i) => (
                    <span key={l} style={{ display: 'contents' }}>
                      {i === 3 && <span className="num">{r}</span>}
                      <button
                        className="seat"
                        aria-label={`المقعد ${r}${l}`}
                        aria-pressed={sel.r === r && sel.l === l}
                        onClick={() => setSel({ r, l })}
                      >
                        {l}
                      </button>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="view">
          <div className="stage" ref={stageRef}>
            <div className="hint">اسحب لتنظر حولك، واضغط على أي شباك لتفتحه أو تغلقه</div>
          </div>
          <div className="info" aria-live="polite">
            <h2><span>مقعد {type}</span> <b>{sel.r}{sel.l}</b></h2>
            <div className="price"><b>${price}</b> <span>{priceNote} · سعر تقريبي للتجربة</span></div>
            <ul>{notes.map((t) => <li key={t}>{t}</li>)}</ul>
            {isWindow(sel.l) && (
              <button className="btn" onClick={() => cabin.current.toggleWindow(sel.r, sel.l)}>
                فتح / إغلاق الشباك
              </button>
            )}
            <div className="tm">
              <label htmlFor="tm">وقت الرحلة</label>
              <input id="tm" type="time" value={time} onChange={(e) => setTime(e.target.value || '10:00')} />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
