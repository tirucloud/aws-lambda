import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Node.js 22 / Lambda: process.cwd() is the deployment root
const htmlTemplate = readFileSync(
  join(process.cwd(), 'index.html'),
  'utf8'
);

export const handler = async (event) => {
  const modifiedHTML = renderFormResults(
    htmlTemplate,
    event?.queryStringParameters
  );

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
    body: modifiedHTML,
  };
};

function renderFormResults(html, queryParams) {
  // No query params → clear placeholder
  if (!queryParams || Object.keys(queryParams).length === 0) {
    return html.replace('{formResults}', '');
  }

  const resultHtml = `
    <div class="card">
      <h3>Form Submission</h3>
      <ul>
        ${Object.entries(queryParams)
          .map(
            ([key, value]) =>
              `<li><b>${escapeHtml(key)}</b>: ${escapeHtml(value)}</li>`
          )
          .join('')}
      </ul>
    </div>
  `;

  return html.replace('{formResults}', resultHtml);
}

// XSS-safe HTML escaping
function escapeHtml(value = '') {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
