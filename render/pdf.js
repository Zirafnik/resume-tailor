import { chromium } from 'playwright';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const htmlPath = join(__dirname, '../resumes/generated/resume.html');
const outPath = join(__dirname, '../resumes/generated/resume.pdf');

const browser = await chromium.launch();
const page = await browser.newPage();

await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });

await page.pdf({
	path: outPath,
	format: 'Letter',
	printBackground: true,
	margin: {
		top: '0.39in',
		bottom: '0.39in',
		left: '0.5in',
		right: '0.5in',
	},
});

await browser.close();
console.log(`Written → ${outPath}`);
