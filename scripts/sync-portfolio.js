// Render portfolio data into the static page so it also works on static hosting.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const pagePath = path.join(root, 'public', 'index.html');
const data = JSON.parse(fs.readFileSync(path.join(root, 'server', 'data', 'portfolio.json'), 'utf8'));
let page = fs.readFileSync(pagePath, 'utf8');
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function replaceBlock(name, content) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const from = page.indexOf(start);
  const to = page.indexOf(end, from);
  if (from < 0 || to < 0) throw new Error(`Missing block: ${name}`);
  page = page.slice(0, from + start.length) + '\n' + content.replace(/^[ \t]+$/gm, '') + '\n' + page.slice(to);
}

const codeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 8-4 4 4 4m8-8 4 4-4 4m-3-12-2 16"/></svg>';
const categoryPaths = {
  'Healthcare web app': '<path d="M20.8 8.6c0 4.4-8.8 10.9-8.8 10.9S3.2 13 3.2 8.6a4.6 4.6 0 0 1 8.8-1.9 4.6 4.6 0 0 1 8.8 1.9Z"/>',
  'Education SaaS': '<path d="m2 9 10-5 10 5-10 5-10-5Zm4 2v5c4 3 8 3 12 0v-5m4-2v7"/>',
  'Business application': '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>'
};
function projectIcon(category) {
  if (!categoryPaths[category]) return codeIcon;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${categoryPaths[category]}</svg>`;
}
const arrowIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
const categories = [...new Set(data.projects.map(project => project.category))];
replaceBlock('project-filters', [
  '      <div class="project-filters" role="group" aria-label="Filter projects">',
  '        <button type="button" class="project-filter" data-filter="all" aria-pressed="true">All projects</button>',
  ...categories.map(category => `        <button type="button" class="project-filter" data-filter="${escape(category)}" aria-pressed="false">${escape(category)}</button>`),
  '      </div>'
].join('\n'));

replaceBlock('project-cards', data.projects.map((project, index) => {
  const links = [
    `<a href="${escape(project.github)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(project.title)} source code">Source code ${arrowIcon}</a>`,
    ...(project.demo ? [`<a href="${escape(project.demo)}" target="_blank" rel="noopener noreferrer" aria-label="${escape(project.title)} live demo">Live demo ${arrowIcon}</a>`] : [])
  ];
  return `        <article class="project-card" data-category="${escape(project.category)}">
          <div class="project-card-top">
            <div class="project-icon">${projectIcon(project.category)}</div>
            <span class="project-number">${String(index + 1).padStart(2, '0')}</span>
          </div>
          <p class="project-category">${escape(project.category)}</p>
          <h3 class="project-title">${escape(project.title)}</h3>
          ${project.period ? `<p class="project-period">${escape(project.period)}</p>` : ''}
          <p class="project-desc">${escape(project.description)}</p>
          <div class="project-tags">${project.tags.map(tag => `<span class="project-tag">${escape(tag)}</span>`).join('')}</div>
          <div class="project-actions">${links.join('')}</div>
        </article>`;
}).join('\n'));

replaceBlock('profile-bio', `          <p class="about-desc">${escape(data.personal.bio)}</p>`);
require('./render-profile-sections')(data, replaceBlock, escape);
for (const [label, count] of Object.entries({
  Projects: data.projects.length,
  Skills: data.skills.technical.length + data.skills.soft.length,
  Certifications: data.certifications.length
})) {
  const pattern = new RegExp(`data-count="\\d+"(?=[^>]*>0</div>\\s*<div class="stat-label">${label}</div>)`);
  page = page.replace(pattern, `data-count="${count}"`);
}
page = page.replace(/data-taglines="[^"]*"/, `data-taglines="${escape(JSON.stringify(data.personal.taglines))}"`);
fs.writeFileSync(pagePath, page);
