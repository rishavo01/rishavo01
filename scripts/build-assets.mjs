import { mkdir, readFile, writeFile } from 'node:fs/promises';
import * as brands from 'simple-icons';
import { svg, text, panel, palette as p, esc } from './svg.mjs';
const profile = JSON.parse(await readFile(new URL('../profile.json', import.meta.url), 'utf8'));
const output = new URL('../assets/', import.meta.url);
for (const folder of ['icons', 'social', 'projects', 'generated']) await mkdir(new URL(`${folder}/`, output), { recursive: true });
const save = (path, data) => writeFile(new URL(path, output), data);

for (const name of new Set(profile.stack.flatMap(row => row.icons))) {
  const icon = brands[`si${name}`];
  if (!icon) throw Error(`Missing technology icon: ${name}`);
  const onDark = { Express:'e6edf3', Prisma:'c9d3e0', Numpy:'4dabcf', Pandas:'b4a8ea', Ethereum:'a4aff0', Postgresql:'6b9cca', Mysql:'65b6d3' };
  await save(`icons/${name.toLowerCase()}.svg`, svg(64, 64, icon.title,
    `<rect x="1" y="1" width="62" height="62" rx="15" fill="#161b22" stroke="#30363d"/><g transform="translate(16 16) scale(1.3333)" fill="#${onDark[name] || (icon.hex === '000000' ? 'e6edf3' : icon.hex)}"><path d="${icon.path}"/></g>`));
}
const socialPaths = {
  github: `<path d="${brands.siGithub.path}"/>`,
  instagram: `<path d="${brands.siInstagram.path}"/>`,
  x: `<path d="${brands.siX.path}"/>`,
  linkedin: '<rect x="1" y="1" width="22" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="6.5" cy="7" r="1.3"/><path d="M5 10h3v9H5zm6 0h2.7v1.3c1-2.2 6.3-2.3 6.3 2.5V19h-3v-4.5c0-2.5-3-2.4-3 0V19h-3z"/>',
  email: '<path d="M2 5h20v14H2zM2 5l10 8L22 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  portfolio: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><ellipse cx="12" cy="12" rx="4" ry="10" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M2 12h20M4 6h16M4 18h16" fill="none" stroke="currentColor" stroke-width="1.2"/>',
};
for (const social of profile.socials) await save(`social/${social.id}.svg`, svg(136, 52, social.label,
  `<rect x=".5" y=".5" width="135" height="51" rx="11" fill="#151a21" stroke="#30363d"/><g transform="translate(13 14)" color="#e6edf3" fill="#e6edf3">${socialPaths[social.id]}</g>${text(47, 31, social.label, 14, p.text, 'font-weight="600"')}`));

await save('divider.svg', svg(900, 36, 'Section divider', `<path d="M0 18h385m130 0h385" stroke="#2a313a"/><path d="M444 18l6-6 6 6-6 6z" fill="none" stroke="#7f8a97"/>`));

// Original vector illustration: quiet workbench, orbiting terminal, animated code.
await save('developer.svg', svg(320, 350, 'Animated developer at a midnight workstation', `
<defs><radialGradient id="halo"><stop stop-color="#293440" stop-opacity=".8"/><stop offset="1" stop-color="#0d1117" stop-opacity="0"/></radialGradient></defs>
<circle cx="155" cy="164" r="145" fill="url(#halo)"/><g fill="none" stroke="#293440"><circle cx="160" cy="158" r="115" stroke-dasharray="2 9"/><path d="M32 268h257M73 301h173"/></g>
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -5;0 0" dur="5s" repeatCount="indefinite"/>
<rect x="35" y="54" width="100" height="59" rx="8" fill="#151d26" stroke="#516171"/><circle cx="47" cy="65" r="2" fill="#b7c3ce"/><path d="M50 83l-7 6 7 6m48-12 7 6-7 6m-29-17-8 28" fill="none" stroke="#b7c3ce" stroke-width="2"/>
<rect x="233" y="112" width="45" height="45" rx="10" fill="#151d26" stroke="#3c4b5b"/>${text(241, 140, '{ }', 22, '#d2dbe4')}
</g>
<path d="M96 255c3-66 25-90 64-90 45 0 68 34 73 90" fill="#1c2732" stroke="#617183" stroke-width="2"/>
<path d="M120 171c8-14 18-20 40-20s35 6 43 22l-17 27h-51z" fill="#101820" stroke="#526273" stroke-width="2"/>
<path d="M130 126c0-45 62-45 62 0v15c0 49-62 49-62 0z" fill="#d4dce3"/>
<path d="M129 128c-6-30 6-48 33-48 25 0 39 19 33 49l-15-24c-11 13-30 15-51 23" fill="#293440" stroke="#7e8d9d" stroke-width="2"/>
<path d="M145 135h5m22 0h5" stroke="#293440" stroke-width="3" stroke-linecap="round"><animate attributeName="stroke-width" values="3;3;1;3;3" keyTimes="0;.45;.47;.49;1" dur="6s" repeatCount="indefinite"/></path>
<path d="M153 152q8 5 15 0" fill="none" stroke="#7e8d9d" stroke-width="2"/>
<rect x="84" y="214" width="154" height="76" rx="8" fill="#131b24" stroke="#8494a5" stroke-width="2"/><path d="M72 292h178l-9 9H83z" fill="#8595a6"/>
<circle cx="161" cy="252" r="10" fill="none" stroke="#aebac6"/><path d="M161 246v12m-6-6h12" stroke="#aebac6"/>
<rect x="244" y="263" width="21" height="28" rx="3" fill="#242f3a" stroke="#8b9aab"/><path d="M266 269h7v10h-7" fill="none" stroke="#8b9aab"/>
<path d="M251 249q-5-8 0-15m7 15q-5-8 0-15" fill="none" stroke="#7b8b9b" opacity=".6"><animate attributeName="opacity" values=".2;.8;.2" dur="3s" repeatCount="indefinite"/></path>
${text(160, 331, 'TURNING IDEAS INTO SYSTEMS', 10, '#8694a3', 'text-anchor="middle" letter-spacing="1.6"')}`));

await save('orbit.svg', svg(300, 245, 'Engineering, aviation and technology in orbit', `
<defs><radialGradient id="orb"><stop stop-color="#202b36"/><stop offset="1" stop-color="#0d1117"/></radialGradient></defs><circle cx="150" cy="117" r="98" fill="url(#orb)"/>
<g fill="none" stroke="#5a6a7b" stroke-width="1"><circle cx="150" cy="117" r="59"/><ellipse cx="150" cy="117" rx="23" ry="59"/><ellipse cx="150" cy="117" rx="46" ry="59"/><ellipse cx="150" cy="117" rx="59" ry="22"/><path d="M91 117h118"/><ellipse cx="150" cy="117" rx="122" ry="45" transform="rotate(-28 150 117)" stroke="#334353"/></g>
<g><animateTransform attributeName="transform" type="rotate" from="0 150 117" to="360 150 117" dur="30s" repeatCount="indefinite"/><path d="M251 57l-24 5 10 6-2 13 8-8 12 2-6-8z" fill="#d8e0e8"/></g>
${text(150, 227, 'CURIOSITY HAS NO FINISH LINE', 9, '#8c9aaa', 'text-anchor="middle" letter-spacing="1.7"')}`));

for (const project of profile.projects) {
  const icon = project.motif === 'pharmacy' ? '<path d="M329 65h19v21h21v19h-21v21h-19v-21h-21V86h21z" fill="none" stroke="#a9bacb" stroke-width="2"/>'
    : project.motif === 'systems' ? '<g fill="#131b24" stroke="#a9bacb"><rect x="309" y="65" width="26" height="26" rx="5"/><rect x="354" y="95" width="26" height="26" rx="5"/><rect x="309" y="125" width="26" height="26" rx="5"/><path d="M335 78h30v17m-30 43h30v-17" fill="none"/></g>'
    : project.motif === 'orbit' ? '<g fill="none" stroke="#a9bacb"><circle cx="344" cy="106" r="36"/><circle cx="344" cy="106" r="24"/><path d="M344 58v21m0 54v21m-48-48h21m54 0h21"/></g>'
    : '<g fill="none" stroke="#a9bacb"><path d="M309 150V60h62v90m-50 0V73h38v77"/><path d="M300 151h80M319 158h42" stroke="#334454"/></g>';
  const titleSize = project.name.length > 16 ? 27 : 33;
  await save(`projects/${project.id}.svg`, svg(420, 206, `${project.name} — ${project.category}`, panel(420,206) +
    text(25, 37, `${project.number} / SELECTED WORK`, 10, p.muted, 'letter-spacing="2"') +
    `<path d="M25 54h370" stroke="#2a313a"/>${icon}` +
    text(25, 109, project.name, titleSize, p.text, 'font-weight="700"') +
    text(25, 140, project.category, 9, p.muted, 'letter-spacing="1"') +
    text(25, 182, 'EXPLORE THE PROJECT', 10, p.silver, 'letter-spacing="1.5"') +
    '<path d="M365 176h25m-8-7 8 7-8 7" stroke="#c6cdd5" fill="none"/>'
  ));
}

await save('footer.svg', svg(900, 150, 'Stay curious. Keep building.', `
<defs><linearGradient id="horizon"><stop stop-color="#0d1117"/><stop offset=".5" stop-color="#526477"/><stop offset="1" stop-color="#0d1117"/></linearGradient></defs>
<path d="M0 35h900" stroke="url(#horizon)"/><path d="M0 115h900" stroke="#1d2732"/>
${text(450, 75, 'STAY CURIOUS. KEEP BUILDING.', 19, '#d2dae2', 'text-anchor="middle" letter-spacing="6"')}
${text(450, 100, 'KATHMANDU, NEPAL  /  IDEAS → SYSTEMS → IMPACT', 10, '#7e8c9c', 'text-anchor="middle" letter-spacing="2"')}
<circle cy="35" r="2" fill="#e1e9f0"><animate attributeName="cx" values="0;900" dur="12s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="12s" repeatCount="indefinite"/></circle>`));
console.log('Generated original SVG illustrations, project cards, local technology tiles and social buttons.');
