import { getGalleryItemById } from '@/lib/contentful';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import styles from '../gallery.module.css';

export const revalidate = 60;

export async function generateMetadata({ params }) {
    const p = await params;
    const item = await getGalleryItemById(p.id);
    if (!item) {
        return {
            title: '사진을 찾을 수 없습니다 - 예인교회',
        };
    }
    return {
        title: `${item.title} - 예인교회 갤러리`,
        description: item.description || '예인교회의 다양한 활동 사진을 만나보세요.',
        robots: {
            index: false,
            follow: false,
            googleBot: {
                index: false,
                follow: false,
                noimageindex: true,
            },
        },
    };
}

export default async function GalleryDetailPage({ params }) {
    const p = await params;
    const item = await getGalleryItemById(p.id);

    if (!item) {
        notFound();
    }

    return (
        <>
            <div className="page-header">
                <div className="container">
                    <h1>교회 갤러리</h1>
                    <p>하나님의 은혜가 머무는 예인교회의 소중한 순간들입니다</p>
                </div>
            </div>

            <section className="section">
                <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
                    <div style={{ background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                        <header style={{ textAlign: 'center', marginBottom: '30px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
                            <h1 style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '12px', wordBreak: 'keep-all' }}>{item.title}</h1>
                            <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                <span>
                                    📅 {item.date && new Date(item.date).toLocaleDateString('ko-KR', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </span>
                            </div>
                        </header>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                            <div className={styles.imageFeed}>
                                {item.images && item.images.length > 0 ? (
                                    item.images.map((img, idx) => (
                                        <div key={idx} className={styles.feedImageBox}>
                                            {img.startsWith('https://images.ctfassets.net') ? (
                                                <Image
                                                    src={img}
                                                    alt={`${item.title} - ${idx + 1}`}
                                                    width={900}
                                                    height={600}
                                                    sizes="(max-width: 768px) 100vw, 900px"
                                                    className={styles.fullImage}
                                                    priority={idx === 0}
                                                />
                                            ) : (
                                                <img
                                                    src={img}
                                                    alt={`${item.title} - ${idx + 1}`}
                                                    className={styles.fullImage}
                                                />
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <div className={styles.feedImageBox}>
                                        {item.thumbnail?.startsWith('https://images.ctfassets.net') ? (
                                            <Image
                                                src={item.thumbnail}
                                                alt={item.title}
                                                width={900}
                                                height={600}
                                                sizes="(max-width: 768px) 100vw, 900px"
                                                className={styles.fullImage}
                                                priority
                                            />
                                        ) : (
                                            <img
                                                src={item.thumbnail}
                                                alt={item.title}
                                                className={styles.fullImage}
                                            />
                                        )}
                                    </div>
                                )}
                            </div>

                            <div className={styles.contentArea}>
                                <p className={styles.fullDescription} style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#444' }}>
                                    {item.description}
                                </p>
                            </div>
                        </div>

                        {/* 이전/다음 네비게이션 */}
                        <nav className={styles.navFooter}>
                            <div className={styles.navRow}>
                                {item.prevItem ? (
                                    <Link href={`/gallery/${item.prevItem.id}`} className={styles.navLink}>
                                        <span className={styles.navLabel}>← 이전 갤러리</span>
                                        <span className={styles.navTitle}>{item.prevItem.title}</span>
                                    </Link>
                                ) : (
                                    <div />
                                )}
                                {item.nextItem ? (
                                    <Link href={`/gallery/${item.nextItem.id}`} className={`${styles.navLink} ${styles.navLinkRight}`}>
                                        <span className={styles.navLabel}>다음 갤러리 →</span>
                                        <span className={styles.navTitle}>{item.nextItem.title}</span>
                                    </Link>
                                ) : (
                                    <div />
                                )}
                            </div>
                        </nav>

                        <footer style={{ marginTop: '20px', paddingTop: '20px', textAlign: 'center' }}>
                            <Link href="/gallery">
                                <button className={styles.backBtn}>목록으로</button>
                            </Link>
                        </footer>
                    </div>
                </div>
            </section>
        </>
    );
}
