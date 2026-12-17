'use strict';

(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.data = Keij.data || {};

  const items = [
    { name: 'Java', icon: 'java', group: 'development', type: 'Language', fallback: 'Ja' },
    { name: 'HTML', icon: 'html', group: 'development', type: 'Markup', fallback: '</>' },
    { name: 'CSS', icon: 'css', group: 'development', type: 'Styling', fallback: '#' },
    { name: 'JavaScript', icon: 'javascript', group: 'development', type: 'Language', fallback: 'JS' },
    { name: 'TypeScript', icon: 'typescript', group: 'development', type: 'Language', fallback: 'TS' },
    { name: 'React', icon: 'react', group: 'development', type: 'UI library', fallback: 'Re' },
    { name: 'PHP', icon: 'php', group: 'development', type: 'Language', fallback: 'php' },
    { name: 'Laravel', icon: 'laravel', group: 'development', type: 'PHP framework', fallback: 'Lv' },
    { name: 'Bootstrap', icon: 'bootstrap', group: 'development', type: 'CSS framework', fallback: 'B' },
    { name: 'Tailwind', icon: 'tailwind', group: 'development', type: 'CSS framework', fallback: 'Tw' },
    { name: 'Vite', icon: 'vite', group: 'development', type: 'Build tool', fallback: 'Vi' },
    { name: 'MySQL', icon: 'mysql', group: 'development', type: 'Database', fallback: 'SQL' },
    { name: 'C++', icon: 'cpp', group: 'development', type: 'Language', fallback: 'C++' },
    { name: 'Kotlin', icon: 'kotlin', group: 'development', type: 'Language', fallback: 'Kt' },
    { name: 'Flutter', icon: 'flutter', group: 'development', type: 'UI toolkit', fallback: 'Fl' },
    { name: 'C#', icon: 'csharp', group: 'development', type: 'Language', fallback: 'C#' },
    { name: 'Git', icon: 'git', group: 'development', type: 'Version control', fallback: 'Git' },
    { name: 'GitHub', icon: 'github', group: 'development', type: 'Code hosting', fallback: 'GH' },
    { name: 'VS Code', icon: 'vscode', group: 'development', type: 'Code editor', fallback: 'VS' },
    { name: 'Eclipse', icon: 'eclipse', group: 'development', type: 'Java IDE', fallback: 'Ec' },
    { name: 'Vercel', icon: 'vercel', group: 'development', type: 'Deployment', fallback: 'Vc' },
    { name: 'Replit', icon: 'replit', group: 'development', type: 'Cloud IDE', fallback: 'Re' },
    { name: 'Docker', icon: 'docker', group: 'development', type: 'Containers', fallback: 'Do' },
    { name: 'Roblox Studio', icon: 'robloxstudio', group: 'development', type: 'Game creation', fallback: 'RS' },
    { name: 'AWS', icon: 'aws', group: 'development', type: 'Cloud services', fallback: 'AWS' },
    { name: 'Figma', icon: 'figma', group: 'creative', type: 'Interface design', fallback: 'Fi' },
    { name: 'CapCut', icon: 'capcut', group: 'creative', type: 'Video editing', fallback: 'Cc' },
    { name: 'Canva', icon: 'canva', group: 'creative', type: 'Visual design', fallback: 'Ca' },
    { name: 'Aseprite', icon: 'aseprite', group: 'creative', type: 'Pixel art', fallback: 'As' },
    { name: 'Notion', icon: 'notion', group: 'creative', type: 'Workspace & notes', fallback: 'No' },
    { name: 'Claude', icon: 'claude', group: 'ai', type: 'AI assistant', fallback: 'Cl' },
    { name: 'ChatGPT', icon: 'chatgpt', group: 'ai', type: 'AI assistant', fallback: 'AI' },
    { name: 'OpenCode', icon: 'opencode', group: 'ai', type: 'AI coding', fallback: 'OC' },
    { name: 'Gemini', icon: 'gemini', group: 'ai', type: 'AI assistant', fallback: 'Ge' },
    { name: 'Codex', icon: 'chatgpt', group: 'ai', type: 'AI coding', fallback: 'Cx' },
    { name: 'Claude Code', icon: 'claude', group: 'ai', type: 'AI coding', fallback: 'CC' },
    { name: 'Antigravity', icon: 'antigravity', group: 'ai', type: 'AI coding', fallback: 'Ag' },
  ];

  const monochromeIcons = new Set([
    'capcut',
    'aseprite',
    'claude',
    'chatgpt',
    'opencode',
    'notion',
    'vercel',
    'robloxstudio',
    'github',
  ]);

  Keij.data.tools = {
    items,
    monochromeIcons,
  };
})();
