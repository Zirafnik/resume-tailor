import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { render, getTemplateConfig } from './render.js';
import { generatePdf } from './pdf.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const mastersDir = join(__dirname, '../resumes/masters');
const generatedDir = join(__dirname, '../resumes/generated');

function mergeDeep(base, override) {
	const result = { ...base };
	for (const key of Object.keys(override)) {
		const val = override[key];
		if (val && typeof val === 'object' && !Array.isArray(val)) {
			result[key] = mergeDeep(base[key] ?? {}, val);
		} else {
			result[key] = val;
		}
	}
	return result;
}

function loadVariant(variant) {
	try {
		return JSON.parse(
			readFileSync(
				join(mastersDir, `variants.${variant}.json`),
				'utf8',
			),
		);
	} catch {
		return {};
	}
}

export async function buildResume(data, variant = 'us', template = 'original') {
	const merged = mergeDeep(data, loadVariant(variant));
	const htmlPath = join(generatedDir, `resume-${variant}.html`);
	const pdfPath = join(generatedDir, `resume-${variant}.pdf`);
	render(merged, htmlPath, template);
	await generatePdf(htmlPath, pdfPath, getTemplateConfig(template).margins);
}

// Standalone: node render/orchestrator.js [us|eu] [template]
if (import.meta.url === new URL(process.argv[1], 'file://').href) {
	const variant  = process.argv[2] ?? 'us';
	const template = process.argv[3] ?? 'original';
	const master = JSON.parse(
		readFileSync(join(mastersDir, 'resume.master.json'), 'utf8'),
	);
	await buildResume(master, variant, template);
}
