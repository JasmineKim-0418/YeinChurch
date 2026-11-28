import { createClient } from 'contentful';

const client = createClient({
    space: process.env.CONTENTFUL_SPACE_ID,
    accessToken: process.env.CONTENTFUL_ACCESS_TOKEN,
    // Next.js fetch 캐시를 우회하여 항상 최신 데이터를 가져오도록 설정
    fetch: (url, options) => fetch(url, { ...options, next: { revalidate: 0 } }),
});

// 설교 목록 가져오기
export async function getSermons() {
    try {
        const response = await client.getEntries({
            content_type: 'sermon',
            order: ['-fields.date'],
        });
        return response.items.map((item) => ({
            id: item.sys.id,
            title: item.fields.title,
            youtubeUrl: item.fields.youtubeUrl,
            preacher: item.fields.preacher,
            date: item.fields.date,
        }));
    } catch (error) {
        console.error('Error fetching sermons:', error);
        return [];
    }
}

// 칼럼 목록 가져오기 (페이징 지원)
export async function getColumns(page = 1, limit = 15) {
    try {
        const response = await client.getEntries({
            content_type: 'column',
            order: ['-fields.date'],
            limit: limit,
            skip: (page - 1) * limit,
        });
        return {
            items: response.items.map((item) => ({
                id: item.sys.id,
                title: item.fields.title,
                content: item.fields.content,
                author: item.fields.author,
                date: item.fields.date,
            })),
            total: response.total,
        };
    } catch (error) {
        console.error('Error fetching columns:', error);
        return { items: [], total: 0 };
    }
}

// 개별 칼럼 가져오기
export async function getColumnById(id) {
    try {
        const entry = await client.getEntry(id);
        return {
            id: entry.sys.id,
            title: entry.fields.title,
            content: entry.fields.content,
            author: entry.fields.author,
            date: entry.fields.date,
        };
    } catch (error) {
        console.error(`Error fetching column ${id}:`, error);
        return null;
    }
}

// 새벽묵상 목록 가져오기 (페이징 지원)
export async function getMeditations(page = 1, limit = 9) {
    try {
        const response = await client.getEntries({
            content_type: 'qt',
            order: ['-fields.date'],
            limit: limit,
            skip: (page - 1) * limit,
        });
        return {
            items: response.items.map((item) => ({
                id: String(item.sys.id),
                title: String(item.fields.title || '제목 없음'),
                content: item.fields.content,
                author: typeof item.fields.author === 'string' ? item.fields.author : (item.fields.author?.fields?.name || item.fields.author2 || '예인교회'),
                date: String(item.fields.date || ''),
            })),
            total: response.total,
        };
    } catch (error) {
        console.error('Error fetching meditations:', error);
        return { items: [], total: 0 };
    }
}

// 개별 새벽묵상 가져오기
export async function getMeditationById(id) {
    try {
        const entry = await client.getEntry(id);
        return {
            id: String(entry.sys.id),
            title: String(entry.fields.title || '제목 없음'),
            content: entry.fields.content,
            author: typeof entry.fields.author === 'string' ? entry.fields.author : (entry.fields.author?.fields?.name || entry.fields.author2 || '예인교회'),
            date: String(entry.fields.date || ''),
        };
    } catch (error) {
        console.error(`Error fetching meditation ${id}:`, error);
        return null;
    }
}

// 주보 목록 가져오기 (페이징 지원)
export async function getBulletins(page = 1, limit = 15) {
    try {
        const response = await client.getEntries({
            content_type: 'bulletin',
            order: ['-fields.date'],
            limit: limit,
            skip: (page - 1) * limit,
        });
        return {
            items: response.items.map((item) => ({
                id: item.sys.id,
                title: item.fields.title,
                date: item.fields.date,
                fileUrl: item.fields.file?.fields?.file?.url ? `https:${item.fields.file.fields.file.url}` : null,
            })),
            total: response.total,
        };
    } catch (error) {
        console.error('Error fetching bulletins:', error);
        return { items: [], total: 0 };
    }
}

// 개별 주보 가져오기
export async function getBulletinById(id) {
    try {
        const entry = await client.getEntry(id);
        return {
            id: entry.sys.id,
            title: entry.fields.title,
            date: entry.fields.date,
            fileUrl: entry.fields.file?.fields?.file?.url ? `https:${entry.fields.file.fields.file.url}` : null,
            fileName: entry.fields.file?.fields?.file?.fileName || 'bulletin',
        };
    } catch (error) {
        console.error(`Error fetching bulletin ${id}:`, error);
        return null;
    }
}

// 갤러리 목록 가져오기 (페이징 지원)
export async function getGalleryItems(page = 1, limit = 12) {
    try {
        const response = await client.getEntries({
            content_type: 'churchGallery',
            order: ['-fields.date', 'fields.title'],
            limit: limit,
            skip: (page - 1) * limit,
        });

        // Mock Data providing fallback
        if (!response.items || response.items.length === 0) {
            const mockItems = [
                {
                    id: '1',
                    title: '2026 부활절 예배',
                    thumbnail: '/main-banner-high-1.png',
                    images: ['/main-banner-high-1.png'],
                    description: '기쁨과 감사의 부활절 예배 현장입니다.',
                    date: '2026-04-12',
                },
                {
                    id: '2',
                    title: '성가대 특별 찬양',
                    thumbnail: '/choir_performance_1770166449704.png',
                    images: ['/choir_performance_1770166449704.png'],
                    description: '은혜로운 성가대의 찬양입니다.',
                    date: '2026-03-20',
                },
                {
                    id: '3',
                    title: '여름 수련회',
                    thumbnail: '/main-banner-2.png',
                    images: ['/main-banner-2.png'],
                    description: '자연 속에서 하나님을 만나는 시간',
                    date: '2025-08-15',
                },
                {
                    id: '4',
                    title: '성탄 발표회',
                    thumbnail: '/church-banner.png',
                    images: ['/church-banner.png'],
                    description: '아기 예수님의 탄생을 축하하며',
                    date: '2025-12-25',
                },
                {
                    id: '5',
                    title: '새가족 환영회',
                    thumbnail: '/main-banner-welcome.png',
                    images: ['/main-banner-welcome.png'],
                    description: '새로운 가족이 되신 여러분 환영합니다',
                    date: '2026-01-10',
                },
                {
                    id: '6',
                    title: '담임목사님 설교',
                    thumbnail: '/pastor-photo.png',
                    images: ['/pastor-photo.png'],
                    description: '매주 선포되는 생명의 말씀',
                    date: '2026-02-01',
                },
            ];
            return {
                items: mockItems,
                total: mockItems.length,
            };
        }

        return {
            items: response.items.map((item) => {
            // contentful에서 이미지가 하나('image')일 수도 있고, 여러 개('images')일 수도 있음
            // 사용자가 'images'라는 알기 쉬운 이름으로 만들었지만 'One file'로 잘못 만들었을 경우도 대비
            let imageUrls = [];

            if (item.fields.images) {
                if (Array.isArray(item.fields.images)) {
                    // 다중 이미지 (Many files) 설정인 경우
                    imageUrls = item.fields.images.map(img =>
                        img.fields?.file?.url ? `https:${img.fields.file.url}` : null
                    ).filter(Boolean);
                } else {
                    // 단일 이미지 (One file) 설정이지만 이름이 images인 경우
                    const url = item.fields.images.fields?.file?.url ? `https:${item.fields.images.fields.file.url}` : null;
                    if (url) imageUrls = [url];
                }
            }

            // 2. 'image' 필드 확인 (images에서 못 찾았거나 추가로 있는 경우)
            if (item.fields.image) {
                if (Array.isArray(item.fields.image)) {
                    // image 필드인데 배열인 경우 (Many files 설정) 
                    // 사용자가 'image'라고 이름 짓고 'List' 타입을 선택한 경우입니다.
                    imageUrls.push(...item.fields.image.map(img =>
                        img.fields?.file?.url ? `https:${img.fields.file.url}` : null
                    ).filter(Boolean));
                } else if (item.fields.image.fields?.file?.url) {
                    // image 필드이고 단일 객체인 경우 (One file 설정)
                    imageUrls.push(`https:${item.fields.image.fields.file.url}`);
                }
            }

            return {
                id: item.sys.id,
                title: item.fields.title,
                thumbnail: imageUrls.length > 0 ? imageUrls[0] : null,
                images: imageUrls,
                description: item.fields.description,
                date: item.fields.date,
            };
        }),
            total: response.total,
        };
    } catch (error) {
        console.error('Error fetching gallery items:', error);
        // Return mock data on error as fallback
        return {
            items: [
                {
                    id: '1',
                    title: '2026 부활절 예배',
                    thumbnail: '/main-banner-high-1.png',
                    images: ['/main-banner-high-1.png'],
                    description: '기쁨과 감사의 부활절 예배 현장입니다.',
                    date: '2026-04-12',
                },
                {
                    id: '2',
                    title: '성가대 특별 찬양',
                    thumbnail: '/choir_performance_1770166449704.png',
                    images: ['/choir_performance_1770166449704.png'],
                    description: '은혜로운 성가대의 찬양입니다.',
                    date: '2026-03-20',
                },
            ],
            total: 2,
        };
    }
}

// 개별 갤러리 항목 가져오기 (이전/다음 항목 포함)
export async function getGalleryItemById(id) {
    try {
        // 현재 항목과 전체 목록을 동시에 가져오기 (이전/다음 계산용)
        const [entry, allResponse] = await Promise.all([
            client.getEntry(id),
            client.getEntries({
                content_type: 'churchGallery',
                order: ['-fields.date', 'fields.title'],
                select: ['sys.id', 'fields.title'],
            }),
        ]);
        
        let imageUrls = [];

        if (entry.fields.images) {
            if (Array.isArray(entry.fields.images)) {
                imageUrls = entry.fields.images.map(img =>
                    img.fields?.file?.url ? `https:${img.fields.file.url}` : null
                ).filter(Boolean);
            } else {
                const url = entry.fields.images.fields?.file?.url ? `https:${entry.fields.images.fields.file.url}` : null;
                if (url) imageUrls = [url];
            }
        }

        if (entry.fields.image) {
            if (Array.isArray(entry.fields.image)) {
                imageUrls.push(...entry.fields.image.map(img =>
                    img.fields?.file?.url ? `https:${img.fields.file.url}` : null
                ).filter(Boolean));
            } else if (entry.fields.image.fields?.file?.url) {
                imageUrls.push(`https:${entry.fields.image.fields.file.url}`);
            }
        }

        // 이전/다음 항목 계산
        const allIds = allResponse.items.map(i => i.sys.id);
        const currentIndex = allIds.indexOf(id);
        const prevItem = currentIndex > 0
            ? { id: allIds[currentIndex - 1], title: allResponse.items[currentIndex - 1].fields.title }
            : null;
        const nextItem = currentIndex < allIds.length - 1
            ? { id: allIds[currentIndex + 1], title: allResponse.items[currentIndex + 1].fields.title }
            : null;

        return {
            id: entry.sys.id,
            title: entry.fields.title,
            thumbnail: imageUrls.length > 0 ? imageUrls[0] : null,
            images: imageUrls,
            description: entry.fields.description,
            date: entry.fields.date,
            prevItem,
            nextItem,
        };
    } catch (error) {
        console.error(`Error fetching gallery item ${id}:`, error);
        
        // Mock fallback
        const mockItems = [
            {
                id: '1',
                title: '2026 부활절 예배',
                thumbnail: '/main-banner-high-1.png',
                images: ['/main-banner-high-1.png'],
                description: '기쁨과 감사의 부활절 예배 현장입니다.',
                date: '2026-04-12',
            },
            {
                id: '2',
                title: '성가대 특별 찬양',
                thumbnail: '/choir_performance_1770166449704.png',
                images: ['/choir_performance_1770166449704.png'],
                description: '은혜로운 성가대의 찬양입니다.',
                date: '2026-03-20',
            },
            {
                id: '3',
                title: '여름 수련회',
                thumbnail: '/main-banner-2.png',
                images: ['/main-banner-2.png'],
                description: '자연 속에서 하나님을 만나는 시간',
                date: '2025-08-15',
            },
            {
                id: '4',
                title: '성탄 발표회',
                thumbnail: '/church-banner.png',
                images: ['/church-banner.png'],
                description: '아기 예수님의 탄생을 축하하며',
                date: '2025-12-25',
            },
            {
                id: '5',
                title: '새가족 환영회',
                thumbnail: '/main-banner-welcome.png',
                images: ['/main-banner-welcome.png'],
                description: '새로운 가족이 되신 여러분 환영합니다',
                date: '2026-01-10',
            },
            {
                id: '6',
                title: '담임목사님 설교',
                thumbnail: '/pastor-photo.png',
                images: ['/pastor-photo.png'],
                description: '매주 선포되는 생명의 말씀',
                date: '2026-02-01',
            },
        ];
        return mockItems.find(item => item.id === id) || null;
    }
}

// 활성화된 모든 팝업 가져오기
export async function getActivePopups() {
    try {
        const response = await client.getEntries({
            content_type: 'popup',
            'fields.isActive': true,
            order: ['sys.createdAt'], // 작성된 순서대로 (오래된 게 먼저 = 왼쪽)
            // limit을 제거하여 활성화된 모든 팝업을 가져옵니다.
        });

        if (response.items.length === 0) return [];
        
        return response.items.map(item => ({
            id: item.sys.id,
            title: item.fields.title,
            image: item.fields.image?.fields?.file?.url ? `https:${item.fields.image.fields.file.url}` : null,
            link: item.fields.link || null,
        }));
    } catch (error) {
        console.error('Error fetching popups:', error);
        return [];
    }
}

// 성가대 찬양 가져오기
export async function getChoirPraises() {
    try {
        const response = await client.getEntries({
            content_type: 'choir',
            order: ['-fields.date'],
        });
        return response.items.map((item) => ({
            id: item.sys.id,
            title: item.fields.title,
            youtubeUrl: item.fields.youtubeUrl,
            date: item.fields.date,
        }));
    } catch (error) {
        console.error('Error fetching choir praises:', error);
        return [];
    }
}

// 찬양팀 영상 가져오기
export async function getPraisePraises() {
    try {
        const response = await client.getEntries({
            content_type: 'praise',
            order: ['-fields.date'],
        });
        return response.items.map((item) => ({
            id: item.sys.id,
            title: item.fields.title,
            youtubeUrl: item.fields.youtubeUrl,
            date: item.fields.date,
        }));
    } catch (error) {
        console.error('Error fetching praise praises:', error);
        return [];
    }
}

// 이미지 URL 추출 헬퍼 함수 (단일/다중 파일 및 다양한 필드명 지원)
export function extractImageUrls(fields) {
    if (!fields) return [];
    
    const possibleFieldNames = [
        'image', 'images', 'file', 'files', 'photo', 'photos', 
        'picture', 'pictures', 'attachment', 'attachments', 
        'media', 'thumbnail', 'cover'
    ];
    
    const urls = [];

    const processAsset = (asset) => {
        if (!asset) return;
        if (typeof asset === 'string') {
            const cleanUrl = asset.startsWith('//') ? `https:${asset}` : asset;
            if (!urls.includes(cleanUrl)) urls.push(cleanUrl);
            return;
        }
        if (Array.isArray(asset)) {
            asset.forEach(processAsset);
            return;
        }
        const fileUrl = asset.fields?.file?.url || asset.fields?.url || asset.file?.url || asset.url;
        if (fileUrl && typeof fileUrl === 'string') {
            const cleanUrl = fileUrl.startsWith('//') ? `https:${fileUrl}` : fileUrl;
            if (!urls.includes(cleanUrl)) urls.push(cleanUrl);
        }
    };

    for (const fieldName of possibleFieldNames) {
        if (fields[fieldName]) {
            processAsset(fields[fieldName]);
        }
    }

    return urls;
}

// 공지사항 목록 가져오기 (페이징 지원)
export async function getNotices(page = 1, limit = 15) {
    try {
        const response = await client.getEntries({
            content_type: 'notice',
            order: ['-fields.date'],
            limit: limit,
            skip: (page - 1) * limit,
        });

        // Mock data if no entries found
        if (response.items.length === 0) {
            return {
                items: [
                    {
                        id: 'mock-1',
                        title: '구리 예인교회 홈페이지 새 단장 안내',
                        content: '성도 여러분의 신앙생활에 도움을 드리고자 홈페이지를 새롭게 단장하였습니다. 많은 이용 바랍니다.',
                        author: '관리자',
                        date: '2026-03-01',
                    },
                    {
                        id: 'mock-2',
                        title: '금주 예배 안내',
                        content: '이번 주 주일 예배는 평소와 동일하게 진행됩니다. 기도로 준비해 주시기 바랍니다.',
                        author: '예인교회',
                        date: '2026-04-05',
                    }
                ],
                total: 2,
            }
        }

        return {
            items: response.items.map((item) => {
                const imageUrls = extractImageUrls(item.fields);
                return {
                    id: item.sys.id,
                    title: item.fields.title || '제목 없음',
                    content: item.fields.content || item.fields.body || item.fields.description || '',
                    image: imageUrls.length > 0 ? imageUrls[0] : null,
                    images: imageUrls,
                    author: typeof item.fields.author === 'string'
                        ? item.fields.author
                        : (item.fields.author?.fields?.name || item.fields.author2 || '예인교회'),
                    date: item.fields.date || '',
                };
            }),
            total: response.total,
        };
    } catch (error) {
        console.error('Error fetching notices:', error);
        return { 
            items: [
                {
                    id: 'mock-1',
                    title: '구리 예인교회 홈페이지 새 단장 안내',
                    content: '성도 여러분의 신앙생활에 도움을 드리고자 홈페이지를 새롭게 단장하였습니다. 많은 이용 바랍니다.',
                    author: '관리자',
                    date: '2026-03-01',
                }
            ], 
            total: 1 
        };
    }
}

// 개별 공지사항 가져오기
export async function getNoticeById(id) {
    try {
        // Handle mock IDs
        if (id.startsWith('mock-')) {
            const mockNotices = [
                {
                    id: 'mock-1',
                    title: '구리 예인교회 홈페이지 새 단장 안내',
                    content: '성도 여러분의 신앙생활에 도움을 드리고자 홈페이지를 새롭게 단장하였습니다. 많은 이용 바랍니다.',
                    author: '관리자',
                    date: '2026-03-01',
                },
                {
                    id: 'mock-2',
                    title: '금주 예배 안내',
                    content: '이번 주 주일 예배는 평소와 동일하게 진행됩니다. 기도로 준비해 주시기 바랍니다.',
                    author: '예인교회',
                    date: '2026-04-05',
                }
            ];
            return mockNotices.find(n => n.id === id) || null;
        }

        const entry = await client.getEntry(id);
        const imageUrls = extractImageUrls(entry.fields);

        return {
            id: entry.sys.id,
            title: entry.fields.title || '제목 없음',
            content: entry.fields.content || entry.fields.body || entry.fields.description || '',
            image: imageUrls.length > 0 ? imageUrls[0] : null,
            images: imageUrls,
            author: typeof entry.fields.author === 'string' 
                ? entry.fields.author 
                : (entry.fields.author?.fields?.name || entry.fields.author2 || '예인교회'),
            date: entry.fields.date || '',
        };
    } catch (error) {
        console.error(`Error fetching notice ${id}:`, error);
        return null;
    }
}

export default client;
