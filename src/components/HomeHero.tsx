import Link from 'next/link';

const WA =
  'https://wa.me/6281250001234?text=Halo,%20saya%20ingin%20menanyakan%20sewa%20mobil';

const stats = [
  { num: '50+', label: 'Unit Armada' },
  { num: '1200+', label: 'Pelanggan' },
  { num: '5', label: 'Kota Layanan' },
  { num: '8', label: 'Tahun Pengalaman' },
];

export function HomeHero() {
  return (
    <section className="hero-section hero-section--split">
      <div className="container position-relative" style={{ zIndex: 2 }}>
        <div className="row">
          <div className="col-lg-7">
            <span
              className="badge bg-warning text-dark mb-3 px-3 py-2"
              style={{ fontSize: 12, letterSpacing: '.5px' }}
            >
              <i className="fas fa-star" /> RATING 4.9/5 DARI 1200+ PELANGGAN
            </span>
            <h1 className="hero-title">Sewa Mobil Mudah, Cepat, &amp; Terpercaya</h1>
            <p className="hero-subtitle">
              Armada lengkap, harga kompetitif, pelayanan 24 jam. Booking sekarang dan nikmati
              perjalanan Anda!
            </p>
            <div className="d-flex gap-2 flex-wrap">
              <Link href="/cars" className="btn btn-warning btn-lg px-4" style={{ fontWeight: 700 }}>
                <i className="fas fa-car-side" /> Lihat Armada
              </Link>
              <a
                href={WA}
                target="_blank"
                rel="noreferrer"
                className="btn btn-light btn-lg px-4"
                style={{ fontWeight: 700 }}
              >
                <i className="fab fa-whatsapp text-success" /> Chat Admin
              </a>
            </div>

            <div className="hero-stats">
              {stats.map((stat) => (
                <div className="hero-stat" key={stat.label}>
                  <div className="hero-stat-num">{stat.num}</div>
                  <div className="hero-stat-label">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
