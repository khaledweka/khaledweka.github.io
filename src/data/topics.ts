export const topics = {
    architecture: { en: 'Architecture', ar: 'المعمارية' },
    databases: { en: 'Databases', ar: 'قواعد البيانات' },
    laravel: { en: 'Laravel', ar: 'Laravel' },
    reliability: { en: 'Reliability', ar: 'الاعتمادية' },
    security: { en: 'Security', ar: 'الأمان' },
    teams: { en: 'Teams', ar: 'فرق العمل' },
} as const;

export type TopicId = keyof typeof topics;
export const topicIds = Object.keys(topics) as [TopicId, ...TopicId[]];
