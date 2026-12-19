// Render professional profile sections using the same data as the portfolio API.
module.exports = function renderProfileSections(data, replaceBlock, escape) {
  const timeline = items => `      <div class="timeline">
${items.map(item => `        <article class="timeline-item">
          <div class="timeline-dot"></div>
          <div class="timeline-content">
            <div class="timeline-year">${escape(item.period || item.year)}</div>
            <h3 class="timeline-title">${escape(item.title || item.degree)}</h3>
            <p class="timeline-institution">${escape(item.organization || item.institution)}</p>
            ${item.location ? `<p class="timeline-details">${escape(item.location)}</p>` : ''}
            ${item.description ? `<p class="timeline-details">${escape(item.description)}</p>` : ''}
            ${item.board ? `<p class="timeline-details">${escape(item.board)}</p>` : ''}
            ${item.highlights?.length ? `<ul class="timeline-list">${item.highlights.map(point => `<li>${escape(point)}</li>`).join('')}</ul>` : ''}
          </div>
        </article>`).join('\n')}
      </div>`;

  const skillGroup = (title, skills) => `        <div class="skills-category">
          <h3><span class="cat-dot"></span> ${escape(title)}</h3>
          <div class="profile-skill-list">${skills.map(skill => `<span class="profile-skill">${escape(skill.name)}</span>`).join('')}</div>
        </div>`;
  replaceBlock('profile-skills', `      <div class="skills-grid">
${skillGroup('Technical skills', data.skills.technical)}
${skillGroup('Interpersonal skills', data.skills.soft)}
      </div>`);
  replaceBlock('profile-experience', timeline(data.experience));
  replaceBlock('profile-education', timeline(data.education));
  replaceBlock('profile-certifications', `      <div class="cert-grid">
${data.certifications.map(cert => `        <article class="cert-card">
          <div class="cert-icon" aria-hidden="true">✦</div>
          <h3 class="cert-title">${escape(cert.title)}</h3>
          <p class="cert-issuer">${escape(cert.issuer)}</p>
          <p class="cert-date">${escape(cert.date)}</p>
          ${cert.highlight ? `<span class="cert-highlight">${escape(cert.highlight)}</span>` : ''}
        </article>`).join('\n')}
      </div>`);
};
