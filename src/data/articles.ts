import { panchangArticles } from './articles-panchang';
import { todayArticles } from './articles-today';
import { graphyCalculatorArticles } from './articles-graphy-calculator';
import { citizenCalculatorArticles } from './articles-citizen-calculator';
import { sindhiTipnoArticles } from './articles-sindhi-tipno';

export interface Article {
	slug: string;
	appId: string; // Links to app.id in apps.ts
	title: string;
	excerpt: string;
	coverImage: string;
	publishDate: string;
	/** Set when the text of the article changes. */
	updatedDate?: string;
	category: string;
	content: string;
	seoTitle?: string;
	seoDescription?: string;
}

export const articles: Article[] = [
	...panchangArticles,
	...todayArticles,
	...graphyCalculatorArticles,
	...citizenCalculatorArticles,
	...sindhiTipnoArticles,
];
