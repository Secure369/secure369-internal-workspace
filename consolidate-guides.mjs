
import fs from 'node:fs';
import { policies } from './src/data.js';

const groups = [
  {
    id: 'company-profile',
    title: 'Company Profile, Mission & Vision',
    category: 'company',
    ids: ['handbook', 'official-profile', 'mission-vision', 'locations-model', 'how-secure369-operates']
  },
  {
    id: 'leadership-contacts',
    title: 'Leadership, Organisation & Contacts',
    category: 'company',
    ids: ['founding-team', 'role-contact-directory']
  },
  {
    id: 'new-employee',
    title: 'New Employee Onboarding',
    category: 'company',
    ids: ['start-here', 'employee-faq', 'policy-reading']
  },
  {
    id: 'employment',
    title: 'Employment, Leave & Attendance',
    category: 'hr',
    ids: ['employment', 'leave', 'expenses-travel-requests', 'exit-handover']
  },
  {
    id: 'internship',
    title: 'Internship Programme',
    category: 'interns',
    ids: ['internship', 'community-mentor369']
  },
  {
    id: 'daily-work',
    title: 'Daily Work, Learning & Performance',
    category: 'hr',
    ids: ['employee-day-to-day', 'employee-learning-feedback']
  },
  {
    id: 'communication',
    title: 'Communication, Meetings & Escalation',
    category: 'workplace',
    ids: ['meetings', 'communication-escalation']
  },
  {
    id: 'team-responsibilities',
    title: 'Team Responsibilities & Collaboration',
    category: 'workplace',
    ids: ['team-work-guide']
  },
  {
    id: 'conduct',
    title: 'Code of Conduct & Grievances',
    category: 'conduct',
    ids: ['conduct', 'anti-harassment']
  },
  {
    id: 'cybersecurity',
    title: 'IT Assets & Cybersecurity',
    category: 'security',
    ids: ['acceptable-use', 'incident', 'assets']
  },
  {
    id: 'privacy',
    title: 'Privacy, Confidentiality & NDA',
    category: 'privacy',
    ids: ['privacy', 'nda', 'privacy-public-summary', 'client-engagement']
  },
  {
    id: 'project-delivery',
    title: 'Project Delivery, Tools & Documentation',
    category: 'delivery',
    ids: ['projects', 'tools-guide', 'records-document-control']
  },
  {
    id: 'technical-learning',
    title: 'Secure369 Services & Technical Learning',
    category: 'delivery',
    ids: [
      'glossary',
      'service-capabilities',
      'cloud-security-workflow',
      'soc-workflow',
      'appsec-vapt-workflow',
      'grc-workflow',
      'ai-security-workflow'
    ]
  }
];

const allIds = groups.flatMap(group => group.ids);
const duplicates = allIds.filter((id, index) => allIds.indexOf(id) !== index);
const missing = allIds.filter(id => !policies.some(p => p.id === id));
const unused = policies.filter(p => !allIds.includes(p.id));

if (duplicates.length || missing.length || unused.length) {
  throw new Error(
    `Validation failed.\nDuplicates: ${duplicates.join(', ')}\nMissing: ${missing.join(', ')}\nUnused: ${unused.map(p => p.id).join(', ')}`
  );
}

const consolidated = groups.map(group => {
  const sourceGuides = group.ids.map(id => policies.find(p => p.id === id));

  const sections = sourceGuides.flatMap(guide => [
    [
      `Source guide: ${guide.title}`,
      [
        guide.summary,
        `Document type: ${guide.type || 'Not specified'}`,
        `Owner: ${guide.owner || 'Not specified'}`,
        `Review status: ${guide.updated || 'Not specified'}`,
        guide.status ? `Status: ${guide.status}` : '',
        guide.sourceUrl ? `Official source: ${guide.sourceUrl}` : ''
      ].filter(Boolean).join('\n')
    ],
    ...guide.sections.map(([heading, content]) => [
      `${guide.title} — ${heading}`,
      content
    ])
  ]);

  return {
    id: group.id,
    title: group.title,
    category: group.category,
    type: 'Consolidated employee guide',
    updated: 'Management review required',
    owner: [...new Set(sourceGuides.map(p => p.owner).filter(Boolean))].join(', '),
    summary: sourceGuides.map(p => p.summary).join(' '),
    sections,
    sourceGuides: group.ids
  };
});

const output = `export const categories = ${JSON.stringify(
  (await import('./src/data.js')).categories,
  null,
  2
)};

export const policies = ${JSON.stringify(consolidated, null, 2)};
`;

fs.writeFileSync('./src/data-consolidated.js', output, 'utf8');

console.log('Success! Created 13 consolidated guides.');
console.log('Original source guides preserved in your backup.');
console.log('Output: src/data-consolidated.js');
