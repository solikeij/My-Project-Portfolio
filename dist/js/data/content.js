'use strict';

/**
 * Editable portfolio content. Paths are relative to dist/index.html.
 * - videos: first entry powers the featured video showcase.
 * - projects: category should be "Website", "Application", or "Design".
 * - certificates: credential cards & full-resolution lightbox preview.
 */
(() => {
  const Keij = (window.Keij = window.Keij || {});
  Keij.data = Keij.data || {};

  const content = {
    videos: [
      {
        id: 'video-01',
        title: 'My Video Editing Portfolio',
        category: 'VIDEO EDITING / SHOWCASE',
        description:
          'A collection of my video edits and cinematic visuals. A little rhythm, a little color, and my way of telling a story.',
        src: 'assets/video/My Video Editing Portfolio.mp4',
        poster: '',
        placeholder: false,
      },
    ],

    projects: [
      {
        id: 'project-01',
        title: 'Spotify-inspired Sign-Up',
        category: 'Application',
        status: 'Finished',
        summary: 'A Spotify-inspired sign-up screen built with Flutter and Dart.',
        description:
          'A sign-up screen app inspired by Spotify, made with Flutter and Dart. The interface combines account creation fields with a dark visual style and green accents.',
        role: 'Flutter UI development',
        stack: ['Flutter', 'Dart'],
        image: 'assets/Spoti-app_Prjct1/ss1.PNG',
        screenshots: [
          'assets/Spoti-app_Prjct1/ss1.PNG',
          'assets/Spoti-app_Prjct1/ss2.PNG',
        ],
        liveUrl: 'https://spotify-signup-page-itp-107-midterm.vercel.app/',
        repoUrl: '',
        placeholder: false,
      },
      {
        id: 'project-02',
        title: 'Instagram-inspired Screens',
        category: 'Application',
        status: 'Finished',
        summary: 'Sign-up, sign-in, and home screens built with Flutter and Dart.',
        description:
          'An Instagram-inspired app interface made with Flutter and Dart, featuring sign-up, sign-in, and home screens in a dark theme.',
        role: 'Flutter UI development',
        stack: ['Flutter', 'Dart'],
        image: 'assets/insta-app-Prjct2/ss1.PNG',
        screenshots: [
          'assets/insta-app-Prjct2/ss1.PNG',
          'assets/insta-app-Prjct2/ss2.PNG',
          'assets/insta-app-Prjct2/ss3.PNG',
          'assets/insta-app-Prjct2/ss4.PNG',
        ],
        liveUrl: 'https://instagram-dark-lab.vercel.app/',
        repoUrl: '',
        placeholder: false,
      },
      {
        id: 'project-03',
        title: 'PennyLedger',
        category: 'Website',
        status: 'Finished',
        summary:
          'A completed personal budget and expense tracker for wallets, category budgets, savings goals, and printable reports.',
        description:
          'PennyLedger is a personal budget and expense tracker built to keep cash, digital wallets like GCash and Maya, and bank cards in one workspace. It includes searchable transaction history with archiving, category budget tracking with over-limit alerts, savings goals with contribution progress, printable budget performance reports, CSV export, and light/dark mode.',
        role: 'Full-stack web development',
        stack: ['React', 'Vite', 'JavaScript', 'CSS', 'SQL'],
        image: 'assets/Pennyledger-web_Prjct3/ss1.PNG',
        screenshots: [
          'assets/Pennyledger-web_Prjct3/ss1.PNG',
          'assets/Pennyledger-web_Prjct3/ss2.PNG',
          'assets/Pennyledger-web_Prjct3/ss3.PNG',
          'assets/Pennyledger-web_Prjct3/ss4.PNG',
          'assets/Pennyledger-web_Prjct3/ss5.PNG',
          'assets/Pennyledger-web_Prjct3/ss6.PNG',
          'assets/Pennyledger-web_Prjct3/ss7.PNG',
          'assets/Pennyledger-web_Prjct3/ss8.PNG',
          'assets/Pennyledger-web_Prjct3/ss9.PNG',
          'assets/Pennyledger-web_Prjct3/ss10.PNG',
          'assets/Pennyledger-web_Prjct3/ss11.PNG',
          'assets/Pennyledger-web_Prjct3/ss12.PNG',
          'assets/Pennyledger-web_Prjct3/ss13.PNG',
          'assets/Pennyledger-web_Prjct3/ss14.PNG',
        ],
        liveUrl: '',
        repoUrl: 'https://github.com/solikeij/PennyLedger',
        placeholder: false,
      },
      {
        id: 'project-04',
        title: 'Where Did I Put It?',
        category: 'Application',
        status: 'Finished',
        summary:
          'A Kotlin mobile item-logging and zone tracker app for recording belongings with photos, tags, and found status.',
        description:
          'Where Did I Put It? is a Kotlin Android item-logging and zone tracker built to log belongings in seconds without barcodes or clutter. Users can capture item photos, organize entries by custom zones and tags, inspect a zone map view, filter collections by zone or spot, and switch items between logged and found status.',
        role: 'Kotlin & Android development',
        stack: ['Kotlin', 'Android', 'Material 3'],
        image: 'assets/WhereDidIPutIt-app-Prjct4/ss1.jfif',
        screenshots: [
          'assets/WhereDidIPutIt-app-Prjct4/ss1.jfif',
          'assets/WhereDidIPutIt-app-Prjct4/ss2.jfif',
          'assets/WhereDidIPutIt-app-Prjct4/ss3.jfif',
          'assets/WhereDidIPutIt-app-Prjct4/ss4.jfif',
          'assets/WhereDidIPutIt-app-Prjct4/ss5.jfif',
          'assets/WhereDidIPutIt-app-Prjct4/ss6.jfif',
          'assets/WhereDidIPutIt-app-Prjct4/ss7.jfif',
          'assets/WhereDidIPutIt-app-Prjct4/ss8.jfif',
        ],
        liveUrl: '',
        repoUrl: '',
        placeholder: false,
      },
      {
        id: 'project-05',
        title: 'Campus Library',
        category: 'Application',
        status: 'Finished',
        summary:
          'A Kotlin mobile school library catalog app with title, author, and ISBN search, category filters, and copy availability tracking.',
        description:
          'Campus Library is a dark-themed Kotlin Android catalog app for managing school library books. It features search by title, author, or ISBN-13, horizontal category filter chips, on-shelf copy availability badges, borrow and return controls with borrower tracking, and forms for adding or editing catalog entries.',
        role: 'Kotlin & Android development',
        stack: ['Kotlin', 'Android', 'Material 3', 'CRUD'],
        image: 'assets/smallcampuslibrarylist-app-prjct5/ss1.jfif',
        screenshots: [
          'assets/smallcampuslibrarylist-app-prjct5/ss1.jfif',
          'assets/smallcampuslibrarylist-app-prjct5/ss2.jfif',
          'assets/smallcampuslibrarylist-app-prjct5/ss3.jfif',
        ],
        liveUrl: '',
        repoUrl: '',
        placeholder: false,
      },
      {
        id: 'project-06',
        title: 'TaskNote',
        category: 'Application',
        status: 'Finished',
        summary:
          'A Kotlin mobile task and notes app with cloud sync status, offline access, to-do counters, and quick task management.',
        description:
          'TaskNote is a focused Kotlin Android task and notes application built for daily checklists. It displays to-do and completed counters alongside a cloud sync indicator, saves tasks to the server for offline access on the device, and supports quick task creation with optional notes and one-tap deletion.',
        role: 'Kotlin & Android development',
        stack: ['Kotlin', 'Android', 'Cloud Sync', 'Offline Storage'],
        image: 'assets/smallTaskNote-app-prjct5/ss1.jfif',
        screenshots: [
          'assets/smallTaskNote-app-prjct5/ss1.jfif',
          'assets/smallTaskNote-app-prjct5/ss2.jfif',
        ],
        liveUrl: '',
        repoUrl: '',
        placeholder: false,
      },
      {
        id: 'project-07',
        title: 'MiniMart',
        category: 'Application',
        status: 'Finished',
        summary:
          'A Kotlin mobile grocery and mini-mart shopping list app with product search, quantity steppers, and a live checkout bar.',
        description:
          'MiniMart is a clean Kotlin Android grocery and mini-mart ordering interface. Users can search available products, adjust quantities with tactile plus and minus steppers, and track item counts and live Philippine Peso order totals in a persistent checkout bar.',
        role: 'Kotlin & Android development',
        stack: ['Kotlin', 'Android', 'Material 3'],
        image: 'assets/smallMinimartlist-app-prjct6/ss1.jfif',
        screenshots: ['assets/smallMinimartlist-app-prjct6/ss1.jfif'],
        liveUrl: '',
        repoUrl: '',
        placeholder: false,
      },
      {
        id: 'project-08',
        title: 'Student Records CRUD',
        category: 'Website',
        status: 'Finished',
        summary:
          'An academic database management portal for registering, searching, updating, and analyzing student enrollment records.',
        description:
          'Student Records CRUD is an academic database management portal powered by PHP 8.3 and MySQL 8. It provides a live enrollment overview, student registration and edit workflows, a searchable directory with course filter badges, and real-time course mix and year-level spread analytics.',
        role: 'Full-stack web development',
        stack: ['PHP 8.3', 'MySQL 8', 'HTML', 'CSS', 'JavaScript'],
        image: 'assets/studentrecordscrud-prjct7/ss1.PNG',
        screenshots: [
          'assets/studentrecordscrud-prjct7/ss1.PNG',
          'assets/studentrecordscrud-prjct7/ss2.PNG',
          'assets/studentrecordscrud-prjct7/ss3.PNG',
        ],
        liveUrl: '',
        repoUrl: 'https://github.com/solikeij/student-records-crud',
        placeholder: false,
      },
    ],

    certificates: [
      {
        id: 'cert-01',
        title: 'Introduction to Amazon EC2',
        issuer: 'AWS Training & Certification',
        credentialType: 'Completion Certificate',
        date: 'September 26, 2026',
        recipient: 'King James De Matta',
        description:
          'Completion certificate awarded by AWS Training & Certification for completing Introduction to Amazon EC2.',
        image: 'assets/Certifications/AWS/Introduction to EC2/cert1.webp',
      },
      {
        id: 'cert-02',
        title: 'Skill Builder: Genesis',
        issuer:
          'University of Cabuyao (Pamantasan ng Cabuyao) / AWS Student Builder Group – UC',
        credentialType: 'Certificate of Participation',
        date: 'September 26, 2026',
        recipient: 'King James De Matta',
        description:
          'Certificate of Participation for completing the foundational guided lab during Skill Builder: Genesis at the University of Cabuyao.',
        image: 'assets/Certifications/AWS/Introduction to EC2/cert2.jfif',
      },
    ],
  };

  Keij.data.content = content;
  window.keijContent = content;
})();
