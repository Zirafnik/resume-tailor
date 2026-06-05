import Handlebars from 'handlebars';
import { readFileSync, readdirSync, writeFileSync } from 'fs';
import { join, dirname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const templatesDir = join(__dirname, 'templates');

// ── Helpers ───────────────────────────────────────────────────────────────────

const MONTHS = [
	'Jan',
	'Feb',
	'Mar',
	'Apr',
	'May',
	'Jun',
	'Jul',
	'Aug',
	'Sep',
	'Oct',
	'Nov',
	'Dec',
];

function fmtDate(dateStr) {
	if (!dateStr) return 'Present';
	const expSuffix = dateStr.includes('(Exp.)') ? ' (Exp.)' : '';
	const match = dateStr.match(/^(\d{4})-(\d{2})/);
	if (!match) return dateStr;
	return `${MONTHS[parseInt(match[2]) - 1]} ${match[1]}${expSuffix}`;
}

function registerHelpers(hbs) {
	hbs.registerHelper('formatDate', fmtDate);
	hbs.registerHelper('dateRange', (start, end, concurrent) => {
		const range = `${fmtDate(start)} – ${fmtDate(end)}`;
		return concurrent === true ? `(${range})` : range;
	});
	hbs.registerHelper('joinKeywords', (keywords) => keywords.join(', '));
}

// ── Template loader (cached per template name) ────────────────────────────────

const templateCache = new Map();

function loadTemplate(name) {
	if (templateCache.has(name)) return templateCache.get(name);

	const dir = join(templatesDir, name);
	const hbs = Handlebars.create();
	registerHelpers(hbs);

	for (const file of readdirSync(join(dir, 'partials'))) {
		if (!file.endsWith('.hbs')) continue;
		hbs.registerPartial(
			basename(file, '.hbs'),
			readFileSync(join(dir, 'partials', file), 'utf8'),
		);
	}

	const fontsDir = join(dir, 'fonts');
	const css = readFileSync(join(dir, 'style.css'), 'utf8').replace(
		/url\('fonts\//g,
		`url('${fontsDir}/`,
	);

	const compiled = hbs.compile(
		readFileSync(join(dir, 'resume.hbs'), 'utf8'),
	);
	const config = JSON.parse(
		readFileSync(join(dir, 'config.json'), 'utf8'),
	);

	const entry = { compiled, css, config };
	templateCache.set(name, entry);
	return entry;
}

export function getTemplateConfig(template = 'original') {
	return loadTemplate(template).config;
}

// ── Data prep ─────────────────────────────────────────────────────────────────

function groupWork(work) {
	const groups = [];
	for (const job of work) {
		const last = groups[groups.length - 1];
		if (last && last.name === job.name) {
			last.roles.push(job);
		} else {
			groups.push({
				name: job.name,
				url: job.url,
				concurrent: job.concurrent ?? false,
				roles: [job],
			});
		}
	}
	for (const g of groups) {
		g.startDate = g.roles[g.roles.length - 1].startDate;
		g.endDate = g.roles[0].endDate;
	}
	return groups;
}

// ── Public API ────────────────────────────────────────────────────────────────

export function render(data, outputPath, template = 'original') {
	const { compiled, css } = loadTemplate(template);
	const html = compiled({
		...data,
		workGroups: groupWork(data.work),
		css,
	});
	writeFileSync(outputPath, html, 'utf8');
	console.log(`Written → ${outputPath}`);
}

// Standalone: node render/render.js [template]
if (import.meta.url === new URL(process.argv[1], 'file://').href) {
	const template = process.argv[2] ?? 'original';
	const data = JSON.parse(
		readFileSync(
			join(
				__dirname,
				'../resumes/masters/resume.master.json',
			),
			'utf8',
		),
	);
	render(
		data,
		join(__dirname, '../resumes/generated/resume.html'),
		template,
	);
}
