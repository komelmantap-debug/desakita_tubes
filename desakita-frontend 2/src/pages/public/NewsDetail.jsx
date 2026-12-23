import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock, Share2, UserRound } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useToast } from '../../context/ToastContext'
import { dateLong } from '../../lib/format'

export default function NewsDetail() {
  const { slug } = useParams()
  const { db } = useData()
  const { toast } = useToast()

  const article = db.news.find((item) => item.slug === slug && item.status === 'Terbit')

  if (!article) {
    return (
      <div className="page">
        <div className="container empty-state section">
          <h2>Berita tidak ditemukan</h2>
          <p>Konten mungkin sudah dihapus atau tautan yang Anda buka tidak sesuai.</p>
          <Link to="/berita" className="btn btn-primary">
            <ArrowLeft size={16} /> Kembali ke berita
          </Link>
        </div>
      </div>
    )
  }

  const related = db.news
    .filter(
      (item) =>
        item.status === 'Terbit' &&
        item.id !== article.id &&
        item.category === article.category,
    )
    .slice(0, 3)
  const fallbackRelated = db.news
    .filter((item) => item.status === 'Terbit' && item.id !== article.id)
    .slice(0, 3)
  const suggestions = related.length ? related : fallbackRelated

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast('Tautan berita disalin ke papan klip.')
    } catch {
      toast('Gagal menyalin tautan. Salin langsung dari bilah alamat.', 'error')
    }
  }

  return (
    <div className="page article-page">
      <div className="container article-breadcrumb">
        <Link to="/berita">
          <ArrowLeft size={15} /> Berita & Pengumuman
        </Link>
        <span>/</span>
        <span>{article.category}</span>
      </div>

      <article className="container article">
        <header className="article-head">
          <span className="pill pill-teal">{article.category}</span>
          <h1>{article.title}</h1>
          <p className="article-deck">{article.excerpt}</p>
          <div className="article-meta">
            <span>
              <UserRound size={15} /> {article.author}
            </span>
            <span>
              <CalendarDays size={15} /> {dateLong(article.date)}
            </span>
            <span>
              <Clock size={15} /> {article.readTime} baca
            </span>
            <button type="button" className="text-link" onClick={share}>
              <Share2 size={15} /> Bagikan
            </button>
          </div>
        </header>

        <figure className="article-cover">
          <img src={article.image} alt="" />
          <figcaption>
            Dokumentasi kegiatan Desa Tanjung Beringin. Foto: arsip desa.
          </figcaption>
        </figure>

        <div className="article-layout">
          <div className="article-body">
            {article.content.split('\n\n').map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          <aside className="article-aside">
            <div className="aside-card">
              <h3>Berita lainnya</h3>
              {suggestions.map((item) => (
                <Link to={`/berita/${item.slug}`} className="aside-news" key={item.id}>
                  <img src={item.image} alt="" loading="lazy" />
                  <div>
                    <span className="meta-line">{item.category}</span>
                    <strong>{item.title}</strong>
                  </div>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </article>
    </div>
  )
}
