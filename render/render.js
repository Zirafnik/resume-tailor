import Handlebars from 'handlebars';
import { readFileSync, readdirSync, writeFileSync } from 'fs';
import { join, dirname, basename } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Register partials from partials/
const partialsDir = join(__dirname, 'partials');
for (const file of readdirSync(partialsDir)) {
	if (!file.endsWith('.hbs')) continue;
	const name = basename(file, '.hbs');
	Handlebars.registerPartial(
		name,
		readFileSync(join(partialsDir, file), 'utf8'),
	);
}

// Helpers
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

Handlebars.registerHelper('formatDate', fmtDate);

Handlebars.registerHelper('dateRange', (start, end, concurrent) => {
	const range = `${fmtDate(start)} – ${fmtDate(end)}`;
	return concurrent === true ? `(${range})` : range;
});

Handlebars.registerHelper('joinKeywords', (keywords) => keywords.join(', '));

// Group consecutive same-company work entries so they render under one header
function groupWork(work) {
	const groups = [];
	for (const job of work) {
		const last = groups[groups.length - 1];
		if (last && last.name === job.name) {
			last.roles.push(job);
		} else {
			groups.push({ name: job.name, url: job.url, concurrent: job.concurrent ?? false, roles: [job] });
		}
	}
	for (const g of groups) {
		g.startDate = g.roles[g.roles.length - 1].startDate; // earliest
		g.endDate = g.roles[0].endDate; // latest
	}
	return groups;
}

const dataPath = join(__dirname, '../resumes/masters/resume.master.json');
const data = JSON.parse(readFileSync(dataPath, 'utf8'));
const fontsDir = join(__dirname, 'fonts');
const css = readFileSync(join(__dirname, 'style.css'), 'utf8')
	.replace(/url\('fonts\//g, `url('${fontsDir}/`);

const context = {
	...data,
	workGroups: groupWork(data.work),
	css,
};

const template = Handlebars.compile(
	readFileSync(join(__dirname, 'resume.hbs'), 'utf8'),
);
const html = template(context);

const outPath = join(__dirname, '../resumes/generated/resume.html');
writeFileSync(outPath, html, 'utf8');
console.log(`Written → ${outPath}`);
