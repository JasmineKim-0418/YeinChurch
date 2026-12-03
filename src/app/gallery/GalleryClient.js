'use client';

import Link from 'next/link';
import Image from 'next/image';
import styles from './gallery.module.css';

export default function GalleryClient({ items, currentPage, totalPages }) {
    return (
        <div className={styles.galleryWrapper}>
            {items.length === 0 ? (
                <div className={styles.empty}>
                    <p>등록된 사진이 없습니다.</p>
                </div>
            ) : (
                <>
                    <div className={styles.galleryGrid}>
                        {items.map((item, idx) => (
                            <Link href={`/gallery/${item.id}`} key={item.id} style={{ textDecoration: 'none' }}>
                                <article className={styles.card}>
                                    <div className={styles.imageWrapper}>
                                        {item.thumbnail && (
                                            item.thumbnail.startsWith('https://images.ctfassets.net') ? (
                                                <Image
                                                    src={item.thumbnail}
                                                    alt={item.title}
                                                    fill
                                                    sizes="(max-width: 500px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                    className={styles.thumbnail}
                                                    priority={idx < 3}
                                                    unoptimized
                                                    onContextMenu={(e) => e.preventDefault()}
                                                />
                                            ) : (
                                                <img
                                                    src={item.thumbnail}
                                                    alt={item.title}
                                                    className={styles.thumbnail}
                                                    onContextMenu={(e) => e.preventDefault()}
                                                />
                                            )
                                        )}
                                        <div className={styles.overlay}>
                                            <span>상세보기</span>
                                        </div>
                                    </div>
                                    <div className={styles.cardInfo}>
                                        <h2 className={styles.cardTitle}>{item.title}</h2>
                                        <span className={styles.cardDate}>
                                            {item.date && new Date(item.date).toLocaleDateString('ko-KR')}
                                        </span>
                                    </div>
                                </article>
                            </Link>
                        ))}
                    </div>

                    {/* 페이지네이션 */}
                    {totalPages > 1 && (
                        <div className={styles.paginationWrapper}>
                            {currentPage > 1 && (
                                <Link
                                    href={`/gallery?page=${currentPage - 1}`}
                                    className={styles.pageBtn}
                                >
                                    ← 이전
                                </Link>
                            )}
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                                <Link
                                    key={pageNum}
                                    href={`/gallery?page=${pageNum}`}
                                    className={`${styles.pageBtn} ${pageNum === currentPage ? styles.pageBtnActive : ''}`}
                                >
                                    {pageNum}
                                </Link>
                            ))}
                            {currentPage < totalPages && (
                                <Link
                                    href={`/gallery?page=${currentPage + 1}`}
                                    className={styles.pageBtn}
                                >
                                    다음 →
                                </Link>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
