import { chromium } from 'playwright';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export async function generatePdf(htmlPath, pdfPath) {
	const browser = await chromium.launch();
	const page = await browser.newPage();

	await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });

	await page.pdf({
		path: pdfPath,
		format: 'Letter',
		printBackground: true,
		margin: {
			top: '0.34in',
			bottom: '0.34in',
			left: '0.5in',
			right: '0.5in',
		},
	});

	await browser.close();
	console.log(`Written → ${pdfPath}`);
}

// Standalone: node render/pdf.js
if (import.meta.url === new URL(process.argv[1], 'file://').href) {
	const htmlPath = join(__dirname, '../resumes/generated/resume.html');
	const pdfPath = join(__dirname, '../resumes/generated/resume.pdf');
	await generatePdf(htmlPath, pdfPath);
}
