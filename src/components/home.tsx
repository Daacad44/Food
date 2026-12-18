'use client';
import Link from 'next/link';
import { ArrowRight, Clock, MapPin, Phone, Smartphone } from 'lucide-react';
import { useData, useStore } from './store';
import { Wordmark, landing } from './shared';

type Hour = { dayOfWeek: number; opensAt: string; closesAt: string; isClosed: boolean };
type Restaurant = {
  name: string;
  phone: string | null;
  address: string | null;
  timezone: string;
  isAcceptingOrders: boolean;
  hours: Hour[];
};

// Sunday first, matching OpeningHour.dayOfWeek (0 = Sunday).
const DAYS = ['Axad', 'Isniin', 'Talaado', 'Arbaco', 'Khamiis', 'Jimco', 'Sabti'];

/** Day of week (0 = Sunday) and "HH:MM" in the restaurant's time zone. */
function localNow(timezone: string) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, time: get('hour') + ':' + get('minute') };
}

/** Whether the restaurant is open right now, from its hours and the accepting-orders switch. */
export function openNow(r: Pick<Restaurant, 'timezone' | 'isAcceptingOrders' | 'hours'>) {
  if (!r.isAcceptingOrders) return false;
  let now: { day: number; time: string };
  try {
    now = localNow(r.timezone);
  } catch {
    return false;
  }
  const today = r.hours.find((h) => h.dayOfWeek === now.day);
  if (!today || today.isClosed) return false;
  // Hours that run past midnight (e.g. 18:00–02:00) wrap around.
  if (today.closesAt <= today.opensAt)
    return now.time >= today.opensAt || now.time < today.closesAt;
  return now.time >= today.opensAt && now.time < today.closesAt;
}

// Public landing page. Information only: orders are taken by staff over the phone.
export function HomePage() {
  const { user, ready } = useStore();
  const { data: r } = useData<Restaurant>('restaurant');
  const staff = ready && user?.kind === 'staff';
  const name = r?.name || 'Botan Restaurant';
  const phone = r?.phone || '';
  const open = r ? openNow(r) : null;
  const hours = r ? [...r.hours].sort((a, b) => a.dayOfWeek - b.dayOfWeek) : [];
  return (
    <div className="home">
      <header className="home-bar">
        <Link href="/" aria-label={name}>
          <Wordmark />
        </Link>
        {staff ? (
          <Link className="home-staff" href={landing(user.role)}>
            Fur shaqadayda <ArrowRight size={16} />
          </Link>
        ) : (
          <Link className="home-staff" href="/login">
            Shaqaalaha · Gal <ArrowRight size={16} />
          </Link>
        )}
      </header>

      <main>
        <section className="home-hero">
          <p className="mono-label">{name} · Delivery</p>
          <h1>
            Cunto kulul,
            <br />
            <em>albaabkaaga.</em>
          </h1>
          <p className="home-lead">
            Wac, sheeg waxaad rabto iyo meesha aad joogto. Kooxdayadu way kuu diyaarinaysaa, darawal
            ayaana kuu keenaya.
          </p>
          <div className="home-actions">
            {phone && (
              <a className="home-call" href={'tel:' + phone.replace(/[^\d+]/g, '')}>
                <Phone size={18} /> Wac {phone}
              </a>
            )}
            {open !== null && (
              <span className={'home-status ' + (open ? 'is-open' : 'is-closed')} role="status">
                <span aria-hidden="true" />
                {open ? 'Hadda waa furan nahay' : 'Hadda waa xiran nahay'}
              </span>
            )}
          </div>
        </section>

        <section className="home-steps" aria-label="Sida loo dalbado">
          <div>
            <b>01</b>
            <h3>Wac</h3>
            <p>Sheeg cuntada aad rabto iyo xaafadda aad joogto.</p>
          </div>
          <div>
            <b>02</b>
            <h3>Bixi</h3>
            <p>EVC Plus, ZAAD ama SAHAL, telefoonkaaga.</p>
          </div>
          <div>
            <b>03</b>
            <h3>Hel</h3>
            <p>Darawalkeennu wuxuu kuu keenayaa albaabka.</p>
          </div>
        </section>

        <section className="home-info">
          <article>
            <h2>
              <Clock size={20} /> Saacadaha
            </h2>
            {hours.length ? (
              <table>
                <tbody>
                  {hours.map((h) => (
                    <tr key={h.dayOfWeek}>
                      <th scope="row">{DAYS[h.dayOfWeek]}</th>
                      <td>{h.isClosed ? 'Xiran' : h.opensAt + ' – ' + h.closesAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="home-muted">{r ? 'Saacadaha lama dhigin.' : 'Sug…'}</p>
            )}
          </article>
          <article>
            <h2>
              <MapPin size={20} /> Halkee ayaan joognaa
            </h2>
            <p>{r?.address || (r ? '—' : 'Sug…')}</p>
            <h2>
              <Smartphone size={20} /> Lacag bixinta
            </h2>
            <p>EVC Plus · ZAAD · SAHAL</p>
          </article>
        </section>
      </main>

      <footer className="home-foot">
        <span>
          © {new Date().getFullYear()} {name}
        </span>
        <Link href="/login">Shaqaalaha</Link>
      </footer>
    </div>
  );
}
